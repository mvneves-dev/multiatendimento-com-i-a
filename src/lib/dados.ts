import { useCallback, useEffect, useState } from "react";
import { db } from "../nucleo";
import { EXEMPLOS } from "./exemplos";
import type { Ajuste, Autor, Conversa, Mensagem } from "./tipos";

const colConv = db.colecao<Conversa>("conversas");
const colMsg = db.colecao<Mensagem>("mensagens");
const colAj = db.colecao<Ajuste>("ajustes");

let semeando: Promise<void> | null = null;
function semear(): Promise<void> {
  if (!semeando) {
    semeando = (async () => {
      for (const s of EXEMPLOS) {
        const t0 = Date.now() - s.min * 60000;
        const ultima = s.msgs.filter((m) => m[0] !== "nota").slice(-1)[0];
        const c = await colConv.criar({
          ...s.conv,
          ultima_msg: ultima ? ultima[1] : "",
          ultima_em: new Date(t0).toISOString(),
          exemplo: true,
        } as never);
        for (let i = 0; i < s.msgs.length; i++) {
          await colMsg.criar({
            conversa_id: c.id,
            autor: s.msgs[i][0],
            texto: s.msgs[i][1],
            em: new Date(t0 - (s.msgs.length - i) * 60000).toISOString(),
            exemplo: true,
          } as never);
        }
      }
    })();
  }
  return semeando;
}

export function useDados() {
  const [conversas, setConversas] = useState<Conversa[]>([]);
  const [mensagens, setMensagens] = useState<Mensagem[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");
  const [falha, setFalha] = useState("");

  const recarregar = useCallback(async () => {
    try {
      let c = await colConv.listar();
      let m = await colMsg.listar();
      if (c.length === 0 && (await colAj.listar()).length === 0) {
        await semear();
        c = await colConv.listar();
        m = await colMsg.listar();
      }
      setConversas(c);
      setMensagens(m);
      setErro("");
    } catch {
      setErro("Não consegui carregar as conversas. Verifique a conexão e tente de novo.");
    } finally {
      setCarregando(false);
    }
  }, []);

  useEffect(() => {
    recarregar();
  }, [recarregar]);

  useEffect(() => db.observar(() => { void recarregar(); }), [recarregar]);

  const rodar = async (fn: () => Promise<unknown>) => {
    try {
      await fn();
      setFalha("");
      await recarregar();
      return true;
    } catch {
      setFalha("Não deu certo salvar. Tente de novo.");
      return false;
    }
  };

  const enviar = (id: string, autor: Autor, texto: string, envio: "rascunho" | "confirmado" = "rascunho") =>
    rodar(async () => {
      const agora = new Date().toISOString();
      await colMsg.criar({ conversa_id: id, autor, texto, em: agora, ...(autor === "agente" ? { envio } : {}) } as never);
      await colConv.atualizar(id, { exemplo: false,
        ...(autor !== "nota" ? { ultima_msg: texto, ultima_em: agora, nao_lida: autor === "cliente" } : {}),
      });
    });

  const atualizar = (id: string, patch: Partial<Conversa>) => rodar(() => colConv.atualizar(id, { ...patch, exemplo: false }));

  const criar = (dados: { nome: string; telefone?: string; canal: Conversa["canal"]; texto: string }) =>
    rodar(async () => {
      const agora = new Date().toISOString();
      const c = await colConv.criar({
        nome: dados.nome, telefone: dados.telefone, canal: dados.canal, status: "aberta",
        responsavel: "camila", perfil: "indefinido", etiquetas: [], nao_lida: true,
        ultima_msg: dados.texto, ultima_em: agora,
      } as never);
      try {
        await colMsg.criar({ conversa_id: c.id, autor: "cliente", texto: dados.texto, em: agora } as never);
      } catch (erro) {
        // Sem mensagem inicial, a conversa incompleta não pode bloquear uma nova tentativa.
        await colConv.remover(c.id);
        throw erro;
      }
    });

  const remover = (id: string) =>
    rodar(async () => {
      for (const m of mensagens.filter((x) => x.conversa_id === id)) await colMsg.remover(m.id);
      await colConv.remover(id);
    });

  const apagarExemplos = () =>
    rodar(async () => {
      const [atuais, historico] = await Promise.all([colConv.listar(), colMsg.listar()]);
      const manter = new Set([...atuais.filter(c => !c.exemplo).map(c => c.id), ...historico.filter(m => !m.exemplo).map(m => m.conversa_id)]);
      for (const m of historico.filter(x => x.exemplo && !manter.has(x.conversa_id))) await colMsg.remover(m.id);
      for (const c of atuais.filter(x => x.exemplo)) {
        if (manter.has(c.id)) await colConv.atualizar(c.id, { exemplo: false });
        else await colConv.remover(c.id);
      }
      await colAj.criar({ chave: "exemplos_apagados" } as never);
    });

  return {
    conversas, mensagens, carregando, erro, falha, setFalha, recarregar,
    enviar, atualizar, criar, remover, apagarExemplos,
    temExemplos: conversas.some((c) => c.exemplo),
  };
}

export type Dados = ReturnType<typeof useDados>;
