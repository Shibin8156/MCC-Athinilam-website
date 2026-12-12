import React, { useState, useEffect, useRef } from 'react';
import { ChevronDown, Menu, X } from 'lucide-react';
import { ChurchCrest } from './ChurchCrest';
import AnimatedDropdown, { type DropdownItem } from './ui/animated-dropdown';
import GradientShimmer from './ui/gradient-shimmer';
import { LiquidMetalButton } from './ui/liquid-metal-button';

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
      const top =
        window.scrollY ||
        window.pageYOffset ||
        document.documentElement.scrollTop ||
        0;
      setScrolled(top > 40);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true, capture: true });
    return () => window.removeEventListener('scroll', onScroll, true);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [mobileOpen]);

  const solidBar = forceSolid || scrolled || mobileOpen;

  const handleAnchorNavigate = (
    e: React.MouseEvent<HTMLElement>,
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
    return `nav-link-fx inline-flex items-center gap-1 py-1 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 ${
      solidBar ? 'focus-visible:ring-[#5B70FB]' : 'focus-visible:ring-[#A07850]'
    } rounded-sm ${
      isActive
        ? solidBar
          ? 'text-[#4A5CE2] !opacity-100'
          : 'text-[#E5C9A8] !opacity-100'
        : `group-hover/nav:opacity-75 hover:!opacity-100 ${
            solidBar ? 'hover:text-[#1A1D2E]' : 'hover:text-white'
          }`
    }`;
  };

  const dropdownMenuClass =
    'min-w-44 w-max bg-white border border-neutral-200 rounded-xl shadow-lg p-1.5 text-black';

  const dropdownItemClass =
    'block w-full text-left px-3 py-1.5 rounded-lg border-0 bg-white hover:bg-neutral-100 text-sm font-medium text-black whitespace-nowrap transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black';

  const aboutItems: DropdownItem[] = [
    { name: 'Our History', onClick: () => onOpenAbout('history') },
    { name: 'What We Believe', onClick: () => onOpenAbout('beliefs') },
  ];

  const eventsItems: DropdownItem[] = [
    { name: 'Sunday Meeting', onClick: () => onOpenEventsSchedule('Sunday Meeting') },
    { name: 'Weekly Meeting', onClick: () => onOpenEventsSchedule('Weekly Meeting') },
  ];

  const ministriesItems: DropdownItem[] = [
    { name: 'Prayer Fellowship Details', onClick: () => onOpenMinistries() },
    { name: 'Watch Sermon Links', onClick: () => onOpenSermons() },
  ];

  const leadershipItems: DropdownItem[] = [
    {
      name: 'Pastor',
      link: '#pastor',
      onClick: (e) => handleAnchorNavigate(e, '#pastor'),
    },
    { name: 'Committee', onClick: () => onOpenCommittee() },
    { name: 'Members Details', onClick: () => onOpenMembers() },
  ];

  return (
    <header
      ref={headerRef}
      className={`fixed top-0 inset-x-0 z-40 pt-[env(safe-area-inset-top)] transition-all duration-300 ${
        solidBar
          ? 'bg-gradient-to-r from-[#EEF1FF]/78 via-[#F8F8FF]/76 to-[#F2EDFF]/78 backdrop-blur-xl border-b border-[#A49FF9]/35 shadow-[0_8px_28px_-12px_rgba(91,112,251,0.18)]'
          : 'bg-gradient-to-b from-[#1A130D]/50 via-[#1A130D]/18 to-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-10 h-16 md:h-20 flex items-center justify-between gap-2 sm:gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <a
          href="#top"
          onClick={(e) => handleAnchorNavigate(e, '#top')}
          className={`flex items-center gap-2 sm:gap-3 min-w-0 min-h-[44px] transition-colors whitespace-nowrap shrink focus-visible:outline-none focus-visible:ring-2 ${
            solidBar ? 'focus-visible:ring-[#5B70FB]' : 'focus-visible:ring-[#A07850]'
          } rounded-sm py-1 ${
            solidBar
              ? 'text-[#1A1D2E] hover:text-[#4A5CE2]'
              : 'text-white hover:text-[#E5C9A8]'
          }`}
        >
          <ChurchCrest
            initials={initials}
            foundedYear={foundedYear}
            logoUrl={logoUrl}
            churchName={churchName}
            size="sm"
            className={solidBar ? 'text-[#4A5CE2]' : 'text-[#D8B48A]'}
          />
          <GradientShimmer
            gradient="sunrise"
            easing="gentle"
            duration={3.6}
            spread={3}
            angle={105}
            pauseBetween={1600}
            className="font-serif text-[17px] sm:text-xl md:text-2xl font-medium tracking-tight truncate max-w-[140px] sm:max-w-none"
          >
            {shortName || churchName}
          </GradientShimmer>
        </a>

        {/* Zone 2: 4 concise top topics powered by AnimatedDropdown */}
        <nav
          aria-label="Primary Navigation"
          className={`group/nav nav-bar-animate hidden md:flex items-center gap-6 lg:gap-8 text-sm font-medium ${
            solidBar ? 'nav-theme-indigo text-[#232846]' : 'nav-theme-light text-white/92'
          }`}
        >
          <AnimatedDropdown
            text="About"
            items={aboutItems}
            open={openMenu === 'about'}
            onOpenChange={(next) => setOpenMenu(next ? 'about' : null)}
            align="left"
            triggerVariant="nav"
            triggerSize="none"
            triggerClassName={getTriggerClass('about')}
            chevronClassName="w-3.5 h-3.5"
            menuClassName={dropdownMenuClass}
            itemClassName={dropdownItemClass}
            menuAriaLabel="About menu"
          />

          <AnimatedDropdown
            text="Events"
            items={eventsItems}
            open={openMenu === 'events'}
            onOpenChange={(next) => setOpenMenu(next ? 'events' : null)}
            align="left"
            triggerVariant="nav"
            triggerSize="none"
            triggerClassName={getTriggerClass('events')}
            chevronClassName="w-3.5 h-3.5"
            menuClassName={dropdownMenuClass}
            itemClassName={dropdownItemClass}
            menuAriaLabel="Events menu"
          />

          <AnimatedDropdown
            text="Ministries"
            items={ministriesItems}
            open={openMenu === 'ministries'}
            onOpenChange={(next) => setOpenMenu(next ? 'ministries' : null)}
            align="left"
            triggerVariant="nav"
            triggerSize="none"
            triggerClassName={getTriggerClass('ministries')}
            chevronClassName="w-3.5 h-3.5"
            menuClassName={dropdownMenuClass}
            itemClassName={dropdownItemClass}
            menuAriaLabel="Ministries menu"
          />

          <AnimatedDropdown
            text="Leadership"
            items={leadershipItems}
            open={openMenu === 'leadership'}
            onOpenChange={(next) => setOpenMenu(next ? 'leadership' : null)}
            align="right"
            triggerVariant="nav"
            triggerSize="none"
            triggerClassName={getTriggerClass('leadership')}
            chevronClassName="w-3.5 h-3.5"
            menuClassName={dropdownMenuClass}
            itemClassName={dropdownItemClass}
            menuAriaLabel="Leadership menu"
          />
        </nav>

        {/* Zone 3: 1 Primary Action + Mobile Menu Trigger */}
        <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
          <LiquidMetalButton
            onClick={onPlanVisit}
            size="sm"
            label="Plan a Visit"
            className="inline-flex"
            buttonClassName={
              solidBar
                ? 'max-sm:h-[44px] max-sm:min-h-[44px] max-sm:px-3.5 max-sm:text-[11px] max-sm:min-w-0 text-[#16204E] hover:text-[#0C1336] [&>span]:drop-shadow-none focus-visible:ring-[#5B70FB]'
                : 'max-sm:h-[44px] max-sm:min-h-[44px] max-sm:px-3.5 max-sm:text-[11px] max-sm:min-w-0 text-[#FFFBF4] hover:text-white focus-visible:ring-[#D8B48A]'
            }
            rimClassName={
              solidBar
                ? 'bg-gradient-to-r from-[#8CA6FA] via-[#FFFFFF] to-[#A49FF9]'
                : 'bg-gradient-to-r from-[#8E6C47] via-[#E8CCA7] to-[#7A5938]'
            }
            coreClassName={
              solidBar
                ? 'bg-gradient-to-b from-[#E2EAFF] to-[#C0D3FF]'
                : 'bg-gradient-to-b from-[#6F5236]/95 to-[#3D2B1B]/95 backdrop-blur-md'
            }
          />

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className={`md:hidden inline-flex items-center justify-center w-11 h-11 min-w-[44px] min-h-[44px] rounded-xl transition-colors focus-visible:outline-none focus-visible:ring-2 cursor-pointer ${
              solidBar
                ? 'text-[#1A1D2E] hover:text-[#4A5CE2] hover:bg-[#5B70FB]/10 focus-visible:ring-[#5B70FB]'
                : 'text-white hover:text-[#E5C9A8] hover:bg-white/10 focus-visible:ring-[#A07850]'
            }`}
          >
            {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Backdrop + Sheet */}
      {mobileOpen && (
        <>
          <div
            aria-hidden="true"
            onClick={() => setMobileOpen(false)}
            className="md:hidden fixed inset-0 top-[calc(4rem+env(safe-area-inset-top))] bg-black/30 backdrop-blur-[2px] z-30"
          />
          <div className="md:hidden relative z-40 nav-dropdown-panel bg-[#FAF8F4]/98 backdrop-blur-md border-t border-[#E5DFD6] rounded-b-3xl shadow-xl px-5 pt-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] space-y-3 max-h-[82dvh] overflow-y-auto">
          <nav aria-label="Mobile Navigation" className="flex flex-col">
            {/* About */}
            <div className="border-b border-[#EAE3D7]">
              <button
                type="button"
                aria-expanded={mobileExpanded === 'about'}
                onClick={() =>
                  setMobileExpanded((prev) => (prev === 'about' ? null : 'about'))
                }
                className="w-full min-h-[44px] py-3 flex items-center justify-between text-base font-medium text-[#231F1D] cursor-pointer"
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
                <div className="pb-3 pl-2 flex flex-col gap-1">
                  <button
                    type="button"
                    onClick={() => {
                      setMobileOpen(false);
                      onOpenAbout('history');
                    }}
                    className="w-full min-h-[44px] flex items-center text-left py-2.5 px-3 rounded-xl text-base text-[#4A433E] hover:bg-white active:bg-[#EFEAE1] hover:text-[#231F1D] cursor-pointer"
                  >
                    Our History
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileOpen(false);
                      onOpenAbout('beliefs');
                    }}
                    className="w-full min-h-[44px] flex items-center text-left py-2.5 px-3 rounded-xl text-base text-[#4A433E] hover:bg-white active:bg-[#EFEAE1] hover:text-[#231F1D] cursor-pointer"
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
                className="w-full min-h-[44px] py-3 flex items-center justify-between text-base font-medium text-[#231F1D] cursor-pointer"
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
                <div className="pb-3 pl-2 flex flex-col gap-1">
                  <button
                    type="button"
                    onClick={() => {
                      setMobileOpen(false);
                      onOpenEventsSchedule('Sunday Meeting');
                    }}
                    className="w-full min-h-[44px] flex items-center text-left py-2.5 px-3 rounded-xl text-base text-[#4A433E] hover:bg-white active:bg-[#EFEAE1] hover:text-[#231F1D] cursor-pointer"
                  >
                    Sunday Meeting
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileOpen(false);
                      onOpenEventsSchedule('Weekly Meeting');
                    }}
                    className="w-full min-h-[44px] flex items-center text-left py-2.5 px-3 rounded-xl text-base text-[#4A433E] hover:bg-white active:bg-[#EFEAE1] hover:text-[#231F1D] cursor-pointer"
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
                className="w-full min-h-[44px] py-3 flex items-center justify-between text-base font-medium text-[#231F1D] cursor-pointer"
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
                <div className="pb-3 pl-2 flex flex-col gap-1">
                  <button
                    type="button"
                    onClick={() => {
                      setMobileOpen(false);
                      onOpenMinistries();
                    }}
                    className="w-full min-h-[44px] flex items-center text-left py-2.5 px-3 rounded-xl text-base text-[#4A433E] hover:bg-white active:bg-[#EFEAE1] hover:text-[#231F1D] cursor-pointer"
                  >
                    Prayer Fellowship Details
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileOpen(false);
                      onOpenSermons();
                    }}
                    className="w-full min-h-[44px] flex items-center text-left py-2.5 px-3 rounded-xl text-base text-[#4A433E] hover:bg-white active:bg-[#EFEAE1] hover:text-[#231F1D] cursor-pointer"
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
                className="w-full min-h-[44px] py-3 flex items-center justify-between text-base font-medium text-[#231F1D] cursor-pointer"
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
                <div className="pb-3 pl-2 flex flex-col gap-1">
                  <a
                    href="#pastor"
                    onClick={(e) => handleAnchorNavigate(e, '#pastor')}
                    className="w-full min-h-[44px] flex items-center py-2.5 px-3 rounded-xl text-base text-[#4A433E] hover:bg-white active:bg-[#EFEAE1] hover:text-[#231F1D]"
                  >
                    Pastor
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileOpen(false);
                      onOpenCommittee();
                    }}
                    className="w-full min-h-[44px] flex items-center text-left py-2.5 px-3 rounded-xl text-base text-[#4A433E] hover:bg-white active:bg-[#EFEAE1] hover:text-[#231F1D] cursor-pointer"
                  >
                    Committee
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileOpen(false);
                      onOpenMembers();
                    }}
                    className="w-full min-h-[44px] flex items-center text-left py-2.5 px-3 rounded-xl text-base text-[#4A433E] hover:bg-white active:bg-[#EFEAE1] hover:text-[#231F1D] cursor-pointer"
                  >
                    Members Details
                  </button>
                </div>
              )}
            </div>
          </nav>

          <div className="pt-2">
            <LiquidMetalButton
              onClick={() => {
                setMobileOpen(false);
                onPlanVisit();
              }}
              size="md"
              label="Plan a Visit"
              className="w-full"
            />
          </div>
        </div>
        </>
      )}
    </header>
  );
};
