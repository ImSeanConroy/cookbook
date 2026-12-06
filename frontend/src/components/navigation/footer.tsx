
import { AUTH_ROUTES, PROTECTED_ROUTES } from "@/routes/common/route-paths";
import { Link } from "react-router-dom";

interface FooterProps {
  spaced?: boolean;
}

const Footer = ({ spaced = false }: FooterProps) => {
  const year = new Date().getFullYear();

  return (
    <footer>
      <div
        className={`flex flex-wrap items-center gap-5 pt-2 text-xs text-muted-foreground/60 ${
          spaced ? "justify-between" : ""
        }`}
      >
        {!spaced && <p>© {year} Cookbook</p>}

        <nav className="flex flex-wrap items-center gap-5">
          <Link to={PROTECTED_ROUTES.NOT_IMPLEMENTED} className="hover:text-foreground transition-colors">
            Terms of Use
          </Link>

          <Link to={PROTECTED_ROUTES.NOT_IMPLEMENTED} className="hover:text-foreground transition-colors">
            Privacy Policy
          </Link>

          <Link to={PROTECTED_ROUTES.NOT_IMPLEMENTED} className="hover:text-foreground transition-colors">
            Cookie Policy
          </Link>

          <a
            href="https://github.com/imseanconroy/cookbook"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-foreground transition-colors"
          >
            GitHub ↗
          </a>
        </nav>

        {spaced && <p>© {year} Cookbook</p>}
      </div>
    </footer>
  );
};

export default Footer;
