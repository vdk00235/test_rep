import { MessageCircle, Camera, Smartphone } from "lucide-react";
import { labels } from "../i18n";
export function Contact() {
  return (
    <footer className="row center">
      <a
        href="https://api.whatsapp.com/send?phone=9647855863636"
        target="_blank"
        rel="noreferrer"
      >
        <MessageCircle /> WhatsApp
      </a>
      <a
        href="https://www.instagram.com/u993u/"
        target="_blank"
        rel="noreferrer"
      >
        <Camera /> Instagram
      </a>
      <a href="/ios">
        <Smartphone /> {labels.ios}
      </a>
      <a href="/termsofuse">{labels.termsofuse}</a>
      <small>© 2026 RSHQ</small>
    </footer>
  );
}
