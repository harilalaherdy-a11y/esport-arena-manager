import { siteConfig } from "@/config/site";
import { Phone, Globe } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-border bg-[hsl(220,20%,5%)] py-10 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="text-center md:text-left">
            <div className="orbitron font-black text-lg mb-1">
              <span className="neon-text">ESPORT</span>
              <span className="text-foreground"> MADAGASCAR PRO</span>
            </div>
            <p className="text-muted-foreground text-xs tracking-wide">{siteConfig.domain}</p>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-6">
            <a
              href={`tel:${siteConfig.phone}`}
              className="flex items-center gap-2 text-muted-foreground hover:neon-text transition-colors"
              data-testid="link-footer-phone"
            >
              <Phone className="h-4 w-4 neon-text flex-shrink-0" />
              <span className="orbitron text-sm font-medium">{siteConfig.phone}</span>
            </a>
            <div className="hidden sm:block w-px h-4 bg-border" />
            <div className="flex items-center gap-2 text-muted-foreground">
              <Globe className="h-4 w-4 flex-shrink-0" />
              <span className="text-xs">{siteConfig.domain}</span>
            </div>
          </div>
        </div>

        <div className="border-t border-border mt-6 pt-6 text-center">
          <p className="text-muted-foreground text-xs">
            &copy; {siteConfig.year} {siteConfig.copyright}
          </p>
        </div>
      </div>
    </footer>
  );
}
