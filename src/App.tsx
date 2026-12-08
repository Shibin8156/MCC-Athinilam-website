import { useState, useEffect } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { ChurchConfig } from './types/church';
import { DEFAULT_CHURCH_CONFIG } from './data/defaultChurch';
import {
  isAuthorizedAdminEmail,
  mergeChurchConfig,
  RSVP_STORAGE_KEY,
  STORAGE_KEY,
} from './utils/churchLogic';
import { auth } from './firebase';
import {
  savePublicChurchSettings,
  subscribePublicChurchSettings,
} from './services/churchService';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { WelcomeSection } from './components/WelcomeSection';
import { WhatToExpectSection } from './components/WhatToExpectSection';
import { ServiceTimesSection } from './components/ServiceTimesSection';
import { PastorSection } from './components/PastorSection';
import { CommitteeSection } from './components/CommitteeSection';
import { DirectorySection } from './components/DirectorySection';
import { NoticeboardSection } from './components/NoticeboardSection';
import { HeritageGallerySection } from './components/HeritageGallerySection';
import { ResourcesSection } from './components/ResourcesSection';
import { NewsletterFooter } from './components/NewsletterFooter';
import { VisitModal, VisitModalTab } from './components/VisitModal';
import { InfoModalMode, MediaModal } from './components/MediaModal';
import { CustomizeDrawer, CustomizeEditorTab } from './components/CustomizeDrawer';

export default function App() {
  const [church, setChurch] = useState<ChurchConfig>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        return mergeChurchConfig(JSON.parse(saved));
      }
    } catch {
      // Fallback to default config if localStorage is unavailable or corrupt
    }
    return DEFAULT_CHURCH_CONFIG;
  });

  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [rsvpedEventIds, setRsvpedEventIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(RSVP_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        return Array.isArray(parsed) ? parsed : [];
      }
    } catch {
      // Ignore storage read failure
    }
    return [];
  });

  // Modal & Drawer States
  const [visitModalOpen, setVisitModalOpen] = useState(false);
  const [visitModalTab, setVisitModalTab] = useState<VisitModalTab>('visit');
  const [preselectedServiceId, setPreselectedServiceId] = useState<string | undefined>();
  const [visitInitialNote, setVisitInitialNote] = useState<string | undefined>();

  const [activeView, setActiveView] = useState<'home' | 'members' | 'committee'>('home');
  const [scheduleCategory, setScheduleCategory] = useState<string>('All');
  const [infoModalMode, setInfoModalMode] = useState<InfoModalMode>(null);
  const [customizeOpen, setCustomizeOpen] = useState(false);
  const [customizeInitialTab, setCustomizeInitialTab] =
    useState<CustomizeEditorTab>('inbox');

  const openCustomize = (tab: CustomizeEditorTab = 'inbox') => {
    setCustomizeInitialTab(tab);
    setCustomizeOpen(true);
  };

  const openMembersFullView = () => {
    setInfoModalMode(null);
    setActiveView('members');
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const openCommitteeFullView = () => {
    setInfoModalMode(null);
    setActiveView('committee');
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const navigateHomeSection = (hash: string) => {
    if (hash === '#committee') {
      openCommitteeFullView();
      return;
    }
    setInfoModalMode(null);
    const scrollToTarget = () => {
      if (!hash || hash === '#top') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      const el = document.querySelector(hash);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
      }
    };

    if (activeView !== 'home') {
      setActiveView('home');
      window.requestAnimationFrame(() => {
        window.requestAnimationFrame(scrollToTarget);
      });
    } else {
      scrollToTarget();
    }
  };

  const handleOpenEventsSchedule = (filter: 'Sunday Meeting' | 'Weekly Meeting') => {
    setScheduleCategory(filter);
    navigateHomeSection('#services');
  };

  // Listen to Firebase Auth and Cloud Firestore Public Church Settings
  useEffect(() => {
    const unsubAuth = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
    });
    const unsubSettings = subscribePublicChurchSettings((remoteConfig) => {
      setChurch(remoteConfig);
    });
    return () => {
      unsubAuth();
      unsubSettings();
    };
  }, []);

  // Sync page title dynamically with church name
  useEffect(() => {
    document.title = `${church.shortName || church.churchName} | ${church.churchName} (Est. ${church.foundedYear})`;
  }, [church.churchName, church.shortName, church.foundedYear]);

  const isAdminSignedIn =
    Boolean(currentUser?.emailVerified) && isAuthorizedAdminEmail(currentUser?.email);

  const handleSaveChurch = async (
    updated: ChurchConfig
  ): Promise<{ publishedGlobally: boolean }> => {
    if (!isAdminSignedIn || !currentUser?.email) {
      return { publishedGlobally: false };
    }
    setChurch(updated);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    } catch {
      // Ignore storage write failure
    }

    await savePublicChurchSettings(updated, currentUser.email);
    return { publishedGlobally: true };
  };

  const handleResetChurch = () => {
    if (!isAdminSignedIn) return;
    setChurch(DEFAULT_CHURCH_CONFIG);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage remove failure
    }
  };

  const handleToggleRsvp = (eventId: string) => {
    setRsvpedEventIds((prev) => {
      const next = prev.includes(eventId)
        ? prev.filter((id) => id !== eventId)
        : [...prev, eventId];
      try {
        localStorage.setItem(RSVP_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage write failure
      }
      return next;
    });
  };

  const openVisitModal = (
    tab: VisitModalTab = 'visit',
    serviceId?: string,
    note?: string
  ) => {
    setVisitModalTab(tab);
    setPreselectedServiceId(serviceId);
    setVisitInitialNote(note);
    setVisitModalOpen(true);
  };

  const pastorPhones = [
    church.phone,
    ...(church.secondaryPhone ? [church.secondaryPhone] : []),
  ];

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#231F1D]">
      <Navbar
        churchName={church.churchName}
        shortName={church.shortName}
        logoUrl={church.logoUrl}
        initials={church.shortInitials}
        foundedYear={church.foundedYear}
        forceSolid={activeView !== 'home'}
        onPlanVisit={() => openVisitModal('visit')}
        onOpenAbout={(tab) => setInfoModalMode({ kind: 'about', tab })}
        onOpenEventsSchedule={handleOpenEventsSchedule}
        onOpenMinistries={() => setInfoModalMode({ kind: 'ministries' })}
        onOpenSermons={() => setInfoModalMode({ kind: 'sermons' })}
        onOpenCommittee={openCommitteeFullView}
        onOpenMembers={openMembersFullView}
        onNavigateHomeSection={navigateHomeSection}
      />

      <main className="flex-1">
        {activeView === 'members' ? (
          <DirectorySection
            churchName={church.churchName}
            malayalamName={church.malayalamName}
            pastorName={church.clergy[0]?.name || 'Pr. Jose CM'}
            pastorPhones={pastorPhones}
            families={church.families}
            privacyEnabled={church.directoryPrivacyEnabled !== false}
            passcodeHash={church.directoryPasscodeHash}
            isAdminSignedIn={isAdminSignedIn}
            defaultExpanded
            onBackHome={() => navigateHomeSection('#top')}
          />
        ) : activeView === 'committee' ? (
          <CommitteeSection
            committeeMembers={church.committeeMembers}
            churchName={church.churchName}
            onBackHome={() => navigateHomeSection('#top')}
          />
        ) : (
          <>
            <HeroSection
              church={church}
              onPlanVisit={() => openVisitModal('visit')}
              onWatchOnline={() => setInfoModalMode({ kind: 'livestream' })}
            />

            <WelcomeSection
              church={church}
              onAboutUs={() => setInfoModalMode({ kind: 'about' })}
              onConnectUs={() => setInfoModalMode({ kind: 'clergy' })}
            />

            <WhatToExpectSection
              church={church}
              onPlanVisit={() => openVisitModal('visit')}
              onOpenLocation={() => setInfoModalMode({ kind: 'location' })}
            />

            <ServiceTimesSection
              services={church.services}
              groups={church.groups}
              events={church.events}
              churchName={church.churchName}
              rsvpedEventIds={rsvpedEventIds}
              selectedCategory={scheduleCategory}
              onSelectCategory={setScheduleCategory}
              onToggleRsvp={handleToggleRsvp}
              onPlanVisitForService={(serviceId) => openVisitModal('visit', serviceId)}
              onJoinGroup={(groupName) =>
                openVisitModal(
                  'visit',
                  undefined,
                  `Interested in joining: ${groupName}`
                )
              }
              onRequestPrayer={() => openVisitModal('prayer')}
              onAddEventClick={() => openCustomize('events')}
            />

            {church.clergy[0] && (
              <PastorSection
                pastor={church.clergy[0]}
                churchName={church.churchName}
                foundedYear={church.foundedYear}
                phones={pastorPhones}
                onPlanVisit={() => openVisitModal('visit')}
                onRequestPrayer={() => openVisitModal('prayer')}
              />
            )}

            <NoticeboardSection
              church={church}
              onRequestPrayer={() => openVisitModal('prayer')}
              onWatchOnline={() => setInfoModalMode({ kind: 'livestream' })}
            />

            <HeritageGallerySection
              churchName={church.churchName}
              foundedYear={church.foundedYear}
            />

            <ResourcesSection
              resources={church.resources}
              onSelectResource={(resource) =>
                setInfoModalMode({ kind: 'resource', resource })
              }
              onOpenWatchLive={() => setInfoModalMode({ kind: 'livestream' })}
            />
          </>
        )}
      </main>

      <NewsletterFooter
        church={church}
        onOpenCustomize={() => openCustomize('inbox')}
        onOpenGiving={() => openVisitModal('giving')}
        onOpenVisit={() => openVisitModal('visit')}
        onOpenLocation={() => setInfoModalMode({ kind: 'location' })}
        onOpenPrayer={() => openVisitModal('prayer')}
        onOpenAbout={() => setInfoModalMode({ kind: 'about' })}
        onNavigateHomeSection={navigateHomeSection}
      />

      {visitModalOpen && (
        <VisitModal
          isOpen={visitModalOpen}
          initialTab={visitModalTab}
          preselectedServiceId={preselectedServiceId}
          initialNote={visitInitialNote}
          church={church}
          onClose={() => setVisitModalOpen(false)}
        />
      )}

      <MediaModal
        mode={infoModalMode}
        church={church}
        onClose={() => setInfoModalMode(null)}
        onPlanVisit={() => openVisitModal('visit')}
        onRequestPrayer={() => openVisitModal('prayer')}
        onNavigateSection={navigateHomeSection}
      />

      <CustomizeDrawer
        isOpen={customizeOpen}
        initialTab={customizeInitialTab}
        church={church}
        currentUser={currentUser}
        onSave={handleSaveChurch}
        onReset={handleResetChurch}
        onClose={() => setCustomizeOpen(false)}
      />
    </div>
  );
}
