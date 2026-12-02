import { site } from "@/lib/content";
import Logo from "./Logo";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="shell">
        <span className="footer-brand wordmark">
          <Logo size={24} />
          GLUON FORCE
        </span>
        <span>AI workflows · Talent from Sri Lanka</span>
        <span>© 2026 Gluon Force. {site.legal}</span>
      </div>
    </footer>
  );
}
