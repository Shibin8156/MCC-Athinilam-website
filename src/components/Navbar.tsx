import React, { useState, useEffect, useRef } from 'react';
import { ChevronDown, Menu, X } from 'lucide-react';
import { ChurchCrest } from './ChurchCrest';

type DesktopMenuKey = 'about' | 'events' | 'ministries' | 'leadership' | null;

interface NavbarProps {
  churchName: string;
  shortName: string;
  logoUrl?: string;
  initials: string;
  foundedYear: string;
  forceSolid?: boolean;
  onPlanVisit: () => void;
  onOpenAbout: (tab?: 'history' | 'beliefs') => void;
  onOpenEventsSchedule: (filter: 'Sunday Meeting' | 'Weekly Meeting') => void;
  onOpenMinistries: () => void;
  onOpenSermons: () => void;
  onOpenCommittee: () => void;
  onOpenMembers: () => void;
  onNavigateHomeSection?: (hash: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  churchName,
  shortName,
  logoUrl,
  initials,
  foundedYear,
  forceSolid = false,
  onPlanVisit,
  onOpenAbout,
  onOpenEventsSchedule,
  onOpenMinistries,
  onOpenSermons,
  onOpenCommittee,
  onOpenMembers,
  onNavigateHomeSection,
}) => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState<DesktopMenuKey>(null);
  const [mobileExpanded, setMobileExpanded] = useState<DesktopMenuKey>('about');
  const headerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 40);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!openMenu) return;
    const onPointerDown = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenMenu(null);
    };
    document.addEventListener('mousedown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [openMenu]);

  const solidBar = forceSolid || scrolled || mobileOpen;

  const handleAnchorNavigate = (
    e: React.MouseEvent<HTMLAnchorElement>,
    hash: string
  ) => {
    setOpenMenu(null);
    setMobileOpen(false);
    if (onNavigateHomeSection) {
      e.preventDefault();
      onNavigateHomeSection(hash);
    }
  };

  const getTriggerClass = (menuKey: Exclude<DesktopMenuKey, null>) => {
    const isActive = openMenu === menuKey;
    return `nav-link-fx inline-flex items-center gap-1 py-1 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A07850] rounded-sm ${
      isActive
        ? solidBar
          ? 'text-[#85613E] !opacity-100'
          : 'text-[#E5C9A8] !opacity-100'
        : `group-hover/nav:opacity-75 hover:!opacity-100 ${
            solidBar ? 'hover:text-[#231F1D]' : 'hover:text-white'
          }`
    }`;
  };

  const dropdownItemClass =
    'nav-dropdown-item w-full text-left block pl-3.5 pr-3 py-1.5 rounded-lg text-sm font-medium text-[#231F1D] whitespace-nowrap hover:bg-[#F7F5F1] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A07850]';

  const dropdownPanelClass =
    'nav-dropdown-panel absolute top-full mt-2.5 min-w-44 w-max bg-white/98 backdrop-blur-md border border-[#E5DFD6] rounded-xl shadow-lg p-1.5 text-[#231F1D]';

  return (
    <header
      ref={headerRef}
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
          onClick={(e) => handleAnchorNavigate(e, '#top')}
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

        {/* Zone 2: 4 concise top topics (About, Events, Ministries, Leadership) */}
        <nav
          aria-label="Primary Navigation"
          className={`group/nav nav-bar-animate hidden md:flex items-center gap-6 lg:gap-8 text-sm font-medium ${
            solidBar ? 'nav-theme-dark text-[#4A433E]' : 'nav-theme-light text-white/90'
          }`}
        >
          {/* Topic 1: About (Our History, What We Believe) */}
          <div className="relative">
            <button
              type="button"
              aria-haspopup="menu"
              aria-expanded={openMenu === 'about'}
              onClick={() => setOpenMenu((prev) => (prev === 'about' ? null : 'about'))}
              className={getTriggerClass('about')}
            >
              <span>About</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform duration-200 ease-out ${
                  openMenu === 'about' ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              />
            </button>

            {openMenu === 'about' && (
              <div
                role="menu"
                aria-label="About menu"
                className={`${dropdownPanelClass} left-0`}
              >
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setOpenMenu(null);
                    onOpenAbout('history');
                  }}
                  className={dropdownItemClass}
                >
                  Our History
                </button>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setOpenMenu(null);
                    onOpenAbout('beliefs');
                  }}
                  className={dropdownItemClass}
                >
                  What We Believe
                </button>
              </div>
            )}
          </div>

          {/* Topic 2: Events (Sunday Meeting, Weekly Meeting) */}
          <div className="relative">
            <button
              type="button"
              aria-haspopup="menu"
              aria-expanded={openMenu === 'events'}
              onClick={() => setOpenMenu((prev) => (prev === 'events' ? null : 'events'))}
              className={getTriggerClass('events')}
            >
              <span>Events</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform duration-200 ease-out ${
                  openMenu === 'events' ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              />
            </button>

            {openMenu === 'events' && (
              <div
                role="menu"
                aria-label="Events menu"
                className={`${dropdownPanelClass} left-0`}
              >
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setOpenMenu(null);
                    onOpenEventsSchedule('Sunday Meeting');
                  }}
                  className={dropdownItemClass}
                >
                  Sunday Meeting
                </button>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setOpenMenu(null);
                    onOpenEventsSchedule('Weekly Meeting');
                  }}
                  className={dropdownItemClass}
                >
                  Weekly Meeting
                </button>
              </div>
            )}
          </div>

          {/* Topic 3: Ministries (Prayer Fellowship Details, Watch Sermon Links) */}
          <div className="relative">
            <button
              type="button"
              aria-haspopup="menu"
              aria-expanded={openMenu === 'ministries'}
              onClick={() =>
                setOpenMenu((prev) => (prev === 'ministries' ? null : 'ministries'))
              }
              className={getTriggerClass('ministries')}
            >
              <span>Ministries</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform duration-200 ease-out ${
                  openMenu === 'ministries' ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              />
            </button>

            {openMenu === 'ministries' && (
              <div
                role="menu"
                aria-label="Ministries menu"
                className={`${dropdownPanelClass} left-0`}
              >
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setOpenMenu(null);
                    onOpenMinistries();
                  }}
                  className={dropdownItemClass}
                >
                  Prayer Fellowship Details
                </button>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setOpenMenu(null);
                    onOpenSermons();
                  }}
                  className={dropdownItemClass}
                >
                  Watch Sermon Links
                </button>
              </div>
            )}
          </div>

          {/* Topic 4: Leadership (Pastor, Committee, Members Details) */}
          <div className="relative">
            <button
              type="button"
              aria-haspopup="menu"
              aria-expanded={openMenu === 'leadership'}
              onClick={() =>
                setOpenMenu((prev) => (prev === 'leadership' ? null : 'leadership'))
              }
              className={getTriggerClass('leadership')}
            >
              <span>Leadership</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform duration-200 ease-out ${
                  openMenu === 'leadership' ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              />
            </button>

            {openMenu === 'leadership' && (
              <div
                role="menu"
                aria-label="Leadership menu"
                className={`${dropdownPanelClass} right-0`}
              >
                <a
                  href="#pastor"
                  role="menuitem"
                  onClick={(e) => handleAnchorNavigate(e, '#pastor')}
                  className={dropdownItemClass}
                >
                  Pastor
                </a>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setOpenMenu(null);
                    onOpenCommittee();
                  }}
                  className={dropdownItemClass}
                >
                  Committee
                </button>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setOpenMenu(null);
                    onOpenMembers();
                  }}
                  className={dropdownItemClass}
                >
                  Members Details
                </button>
              </div>
            )}
          </div>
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
        <div className="md:hidden bg-[#FAF8F4]/98 backdrop-blur-md border-t border-[#E5DFD6] rounded-b-3xl shadow-lg px-6 py-5 space-y-3 max-h-[82vh] overflow-y-auto">
          <nav aria-label="Mobile Navigation" className="flex flex-col">
            {/* About */}
            <div className="border-b border-[#EAE3D7]">
              <button
                type="button"
                aria-expanded={mobileExpanded === 'about'}
                onClick={() =>
                  setMobileExpanded((prev) => (prev === 'about' ? null : 'about'))
                }
                className="w-full py-3 flex items-center justify-between text-base font-medium text-[#231F1D] cursor-pointer"
              >
                <span>About</span>
                <ChevronDown
                  className={`w-4 h-4 text-[#85613E] transition-transform ${
                    mobileExpanded === 'about' ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>
              {mobileExpanded === 'about' && (
                <div className="pb-3 pl-3 flex flex-col gap-1">
                  <button
                    type="button"
                    onClick={() => {
                      setMobileOpen(false);
                      onOpenAbout('history');
                    }}
                    className="text-left py-2 px-3 rounded-xl text-sm text-[#4A433E] hover:bg-white hover:text-[#231F1D] cursor-pointer"
                  >
                    Our History
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileOpen(false);
                      onOpenAbout('beliefs');
                    }}
                    className="text-left py-2 px-3 rounded-xl text-sm text-[#4A433E] hover:bg-white hover:text-[#231F1D] cursor-pointer"
                  >
                    What We Believe
                  </button>
                </div>
              )}
            </div>

            {/* Events */}
            <div className="border-b border-[#EAE3D7]">
              <button
                type="button"
                aria-expanded={mobileExpanded === 'events'}
                onClick={() =>
                  setMobileExpanded((prev) => (prev === 'events' ? null : 'events'))
                }
                className="w-full py-3 flex items-center justify-between text-base font-medium text-[#231F1D] cursor-pointer"
              >
                <span>Events</span>
                <ChevronDown
                  className={`w-4 h-4 text-[#85613E] transition-transform ${
                    mobileExpanded === 'events' ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>
              {mobileExpanded === 'events' && (
                <div className="pb-3 pl-3 flex flex-col gap-1">
                  <button
                    type="button"
                    onClick={() => {
                      setMobileOpen(false);
                      onOpenEventsSchedule('Sunday Meeting');
                    }}
                    className="text-left py-2 px-3 rounded-xl text-sm text-[#4A433E] hover:bg-white hover:text-[#231F1D] cursor-pointer"
                  >
                    Sunday Meeting
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileOpen(false);
                      onOpenEventsSchedule('Weekly Meeting');
                    }}
                    className="text-left py-2 px-3 rounded-xl text-sm text-[#4A433E] hover:bg-white hover:text-[#231F1D] cursor-pointer"
                  >
                    Weekly Meeting
                  </button>
                </div>
              )}
            </div>

            {/* Ministries */}
            <div className="border-b border-[#EAE3D7]">
              <button
                type="button"
                aria-expanded={mobileExpanded === 'ministries'}
                onClick={() =>
                  setMobileExpanded((prev) =>
                    prev === 'ministries' ? null : 'ministries'
                  )
                }
                className="w-full py-3 flex items-center justify-between text-base font-medium text-[#231F1D] cursor-pointer"
              >
                <span>Ministries</span>
                <ChevronDown
                  className={`w-4 h-4 text-[#85613E] transition-transform ${
                    mobileExpanded === 'ministries' ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>
              {mobileExpanded === 'ministries' && (
                <div className="pb-3 pl-3 flex flex-col gap-1">
                  <button
                    type="button"
                    onClick={() => {
                      setMobileOpen(false);
                      onOpenMinistries();
                    }}
                    className="text-left py-2 px-3 rounded-xl text-sm text-[#4A433E] hover:bg-white hover:text-[#231F1D] cursor-pointer"
                  >
                    Prayer Fellowship Details
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileOpen(false);
                      onOpenSermons();
                    }}
                    className="text-left py-2 px-3 rounded-xl text-sm text-[#4A433E] hover:bg-white hover:text-[#231F1D] cursor-pointer"
                  >
                    Watch Sermon Links
                  </button>
                </div>
              )}
            </div>

            {/* Leadership */}
            <div className="border-b border-[#EAE3D7]">
              <button
                type="button"
                aria-expanded={mobileExpanded === 'leadership'}
                onClick={() =>
                  setMobileExpanded((prev) =>
                    prev === 'leadership' ? null : 'leadership'
                  )
                }
                className="w-full py-3 flex items-center justify-between text-base font-medium text-[#231F1D] cursor-pointer"
              >
                <span>Leadership</span>
                <ChevronDown
                  className={`w-4 h-4 text-[#85613E] transition-transform ${
                    mobileExpanded === 'leadership' ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>
              {mobileExpanded === 'leadership' && (
                <div className="pb-3 pl-3 flex flex-col gap-1">
                  <a
                    href="#pastor"
                    onClick={(e) => handleAnchorNavigate(e, '#pastor')}
                    className="py-2 px-3 rounded-xl text-sm text-[#4A433E] hover:bg-white hover:text-[#231F1D]"
                  >
                    Pastor
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileOpen(false);
                      onOpenCommittee();
                    }}
                    className="text-left py-2 px-3 rounded-xl text-sm text-[#4A433E] hover:bg-white hover:text-[#231F1D] cursor-pointer"
                  >
                    Committee
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileOpen(false);
                      onOpenMembers();
                    }}
                    className="text-left py-2 px-3 rounded-xl text-sm text-[#4A433E] hover:bg-white hover:text-[#231F1D] cursor-pointer"
                  >
                    Members Details
                  </button>
                </div>
              )}
            </div>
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
