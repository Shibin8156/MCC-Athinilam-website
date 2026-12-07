import React, { useState, useEffect } from 'react';
import { Menu, X } from 'lucide-react';
import { ChurchCrest } from './ChurchCrest';

interface NavbarProps {
  churchName: string;
  shortName: string;
  logoUrl?: string;
  initials: string;
  foundedYear: string;
  onPlanVisit: () => void;
  onOpenAbout: () => void;
}

const NAV_LINKS = [
  { label: 'About', href: '#about' },
  { label: 'Schedule', href: '#services' },
  { label: 'Noticeboard', href: '#noticeboard' },
  { label: 'Gallery', href: '#gallery' },
  { label: 'Committee', href: '#committee' },
  { label: 'Media', href: '#media' },
];

export const Navbar: React.FC<NavbarProps> = ({
  churchName,
  shortName,
  logoUrl,
  initials,
  foundedYear,
  onPlanVisit,
  onOpenAbout,
}) => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 40);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const solidBar = scrolled || mobileOpen;

  return (
    <header
      className={`fixed top-0 inset-x-0 z-40 transition-colors duration-200 ${
        solidBar
          ? 'bg-white/95 backdrop-blur-md border-b border-[#E5DFD6] shadow-xs'
          : 'bg-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 lg:px-10 h-16 md:h-20 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <a
          href="#top"
          className={`flex items-center gap-3 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A07850] rounded-sm py-1 ${
            solidBar
              ? 'text-[#231F1D] hover:text-[#85613E]'
              : 'text-white hover:text-[#E5C9A8]'
          }`}
        >
          <ChurchCrest
            initials={initials}
            foundedYear={foundedYear}
            logoUrl={logoUrl}
            churchName={churchName}
            size="sm"
            className={solidBar ? 'text-[#85613E]' : 'text-[#D8B48A]'}
          />
          <span className="font-serif text-xl md:text-2xl font-medium tracking-tight">
            {shortName || churchName}
          </span>
        </a>

        {/* Zone 2: 5 concise single-line text nav links */}
        <nav
          aria-label="Primary Navigation"
          className={`hidden md:flex items-center gap-4 lg:gap-7 text-sm font-medium ${
            solidBar ? 'text-[#4A433E]' : 'text-white/90'
          }`}
        >
          {NAV_LINKS.map((item) =>
            item.href === '#about' ? (
              <button
                key={item.href}
                type="button"
                onClick={onOpenAbout}
                className={`relative py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer after:absolute after:left-0 after:bottom-0 after:h-[1px] after:w-0 hover:after:w-full after:transition-all after:duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A07850] rounded-sm ${
                  solidBar
                    ? 'hover:text-[#231F1D] after:bg-[#A07850]'
                    : 'hover:text-white after:bg-[#D8B48A]'
                }`}
              >
                {item.label}
              </button>
            ) : (
              <a
                key={item.href}
                href={item.href}
                className={`relative py-1 transition-colors whitespace-nowrap shrink-0 after:absolute after:left-0 after:bottom-0 after:h-[1px] after:w-0 hover:after:w-full after:transition-all after:duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A07850] rounded-sm ${
                  solidBar
                    ? 'hover:text-[#231F1D] after:bg-[#A07850]'
                    : 'hover:text-white after:bg-[#D8B48A]'
                }`}
              >
                {item.label}
              </a>
            )
          )}
        </nav>

        {/* Zone 3: 1 Primary Action + Mobile Menu Trigger */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onPlanVisit}
            className="btn-modern btn-sheen hidden sm:inline-flex items-center justify-center px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-white bg-[#A07850] hover:bg-[#85613E] rounded-full whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A07850]"
          >
            Plan a Visit
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className={`md:hidden inline-flex items-center justify-center w-11 h-11 rounded-xl transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A07850] ${
              solidBar
                ? 'text-[#231F1D] hover:text-[#85613E] hover:bg-[#F7F5F1]'
                : 'text-white hover:text-[#E5C9A8] hover:bg-white/10'
            }`}
          >
            {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden bg-[#FAF8F4]/98 backdrop-blur-md border-t border-[#E5DFD6] rounded-b-3xl shadow-lg px-6 py-5 space-y-3">
          <nav aria-label="Mobile Navigation" className="flex flex-col gap-1">
            {NAV_LINKS.map((item) =>
              item.href === '#about' ? (
                <button
                  key={item.href}
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    onOpenAbout();
                  }}
                  className="text-left py-2.5 text-base font-medium text-[#231F1D] hover:text-[#85613E] border-b border-[#EAE3D7] transition-colors cursor-pointer"
                >
                  {item.label}
                </button>
              ) : (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="py-2.5 text-base font-medium text-[#231F1D] hover:text-[#85613E] border-b border-[#EAE3D7] transition-colors"
                >
                  {item.label}
                </a>
              )
            )}
          </nav>
          <div className="pt-2">
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onPlanVisit();
              }}
              className="btn-modern btn-sheen w-full py-3 px-6 text-xs font-semibold uppercase tracking-[0.14em] text-white bg-[#A07850] hover:bg-[#85613E] rounded-full cursor-pointer"
            >
              Plan a Visit
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
