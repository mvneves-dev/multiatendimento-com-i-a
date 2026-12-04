import { Globe, Instagram, Mail, MessageCircle } from "lucide-react";
import type { Canal } from "../lib/tipos";

export function CanalIcone({ canal, className = "h-4 w-4" }: { canal: Canal; className?: string }) {
  if (canal === "instagram") return <Instagram className={className} />;
  if (canal === "site") return <Globe className={className} />;
  if (canal === "email") return <Mail className={className} />;
  return <MessageCircle className={className} />;
}
