import { Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useLocation } from "react-router-dom";
import { useState } from "react";
import { useLanguage } from "@/i18n/LanguageContext";
import LocalizedLink from "./LocalizedLink";

const MobileHeader = () => {
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const { lang, t, switchLanguage } = useLanguage();

  const navItems = [
    { labelKey: "nav.work", path: "/" },
    { labelKey: "nav.exhibitions", path: "/exhibitions" },
    { labelKey: "nav.about", path: "/about" },
    { labelKey: "nav.contact", path: "/contact" },
  ];

  const handleNavClick = () => {
    setOpen(false);
  };

  // Check if current path matches the nav item
  const isActive = (path: string) => {
    const currentPath = location.pathname.replace(/^\/(en|tw)/, '');
    if (path === '/') {
      return currentPath === '' || currentPath === '/';
    }
    return currentPath.startsWith(path);
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-background/95 backdrop-blur-sm border-b border-border md:hidden">
      <div className="flex items-center justify-between px-4 py-3">
        <LocalizedLink to="/" className="artist-name text-2xl">
          Belinda FC Lo
        </LocalizedLink>

        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" className="h-10 w-10">
              <Menu className="h-6 w-6" />
              <span className="sr-only">Toggle menu</span>
            </Button>
          </SheetTrigger>
          <SheetContent side="right" className="w-72 bg-background p-6">
            <div className="flex flex-col h-full">
              {/* Artist Name */}
              <div className="mb-8">
                <h2 className="artist-name text-4xl leading-tight mb-2">
                  Belinda
                  <br />
                  FC Lo
                </h2>
                <p className="text-muted-foreground text-sm tracking-wide">
                  {lang === 'tw' ? '油畫家羅鳳貞' : 'Oil Painter'}
                </p>
              </div>

              {/* Navigation */}
              <nav className="flex flex-col gap-3 flex-1">
                {navItems.map((item) => (
                  <LocalizedLink
                    key={item.path}
                    to={item.path}
                    onClick={handleNavClick}
                    className={`nav-button inline-block w-fit ${isActive(item.path) ? "active" : ""}`}
                  >
                    {t(item.labelKey)}
                  </LocalizedLink>
                ))}

                {/* Language Switcher */}
                <div className="flex gap-2 mt-4">
                  <button
                    onClick={() => { switchLanguage('en'); handleNavClick(); }}
                    className={`px-3 py-1 text-sm rounded transition-colors ${lang === 'en'
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-secondary hover:bg-muted'
                      }`}
                  >
                    EN
                  </button>
                  <button
                    onClick={() => { switchLanguage('tw'); handleNavClick(); }}
                    className={`px-3 py-1 text-sm rounded transition-colors ${lang === 'tw'
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-secondary hover:bg-muted'
                      }`}
                  >
                    中
                  </button>
                </div>

                {/* Social Icons */}
                <div className="flex gap-3 mt-4">
                  <a
                    href="https://linkedin.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-12 h-12 rounded-full bg-secondary flex items-center justify-center hover:bg-muted transition-colors"
                  >
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
                    </svg>
                  </a>
                  <a
                    href="https://instagram.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-12 h-12 rounded-full bg-secondary flex items-center justify-center hover:bg-muted transition-colors"
                  >
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
                    </svg>
                  </a>
                </div>
              </nav>

              {/* Copyright */}
              <p className="text-muted-foreground text-sm mt-auto pt-6">
                {t('footer.copyright', { year: new Date().getFullYear() })}
              </p>
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
};

export default MobileHeader;
