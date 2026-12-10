import React from 'react';
import {
  ArrowRight,
  Compass,
  HeartHandshake,
  MapPin,
  MessageCircle,
  Sparkles,
} from 'lucide-react';
import { ChurchConfig } from '../types/church';
import { buildWhatsAppUrl, resolveChurchMapsUrl } from '../utils/churchLogic';
import { EditorialArchRule } from './ModernOrnaments';
import { LiquidMetalButton } from './ui/liquid-metal-button';
import { MeshDriftBackground } from './ui/mesh-drift-shader';

interface WhatToExpectSectionProps {
  church: ChurchConfig;
  onPlanVisit: () => void;
  onOpenLocation: () => void;
}

export const WhatToExpectSection: React.FC<WhatToExpectSectionProps> = ({
  church,
  onPlanVisit,
  onOpenLocation,
}) => {
  const directMapsUrl = resolveChurchMapsUrl(church.mapsQuery, church.address);
  const whatsappUrl = buildWhatsAppUrl(
    church.phone,
    `Praise the Lord! I am planning to visit ${church.shortName || church.churchName} and would like more information.`
  );

  const cards = [
    {
      id: 'expect-worship',
      eyebrow: 'Sundays · 8:30 AM – 11:30 AM',
      title: 'Spirit-Led Malayalam Worship',
      body: 'Gather with us for Pentecostal praise, congregational hymns in Malayalam, testimonies, and expository preaching centered on Christ crucified.',
      meta: 'Main Church · Warm welcome for guests',
      icon: Sparkles,
    },
    {
      id: 'expect-family',
      eyebrow: 'Sundays · 11:45 AM – 12:30 PM',
      title: 'Children’s Sunday School & Families',
      body: 'Right after Sunday Worship, children and youth join dedicated age-group Bible classes while families enjoy warm Christian fellowship across 35 church families.',
      meta: 'Biblical teaching for children & youth',
      icon: HeartHandshake,
    },
    {
      id: 'expect-directions',
      eyebrow: 'Location & Quick Connect',
      title: 'Easy Directions in Athinilam',
      body: 'Our church is nestled in Athinilam, Wayanad. Open the live map for turn-by-turn directions or message Pr. Jose CM directly on WhatsApp before your visit.',
      meta: church.address,
      icon: Compass,
    },
  ];

  return (
    <section
      id="visit-guide"
      className="relative scroll-mt-20 bg-transparent pt-10 lg:pt-14 pb-16 lg:pb-20 overflow-hidden"
    >
      <div className="max-w-6xl mx-auto px-6 lg:px-10">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <p className="text-xs uppercase tracking-[0.18em] text-[#6B4C2E] font-semibold mb-2">
            First-Time Visitors
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-[42px] font-normal text-[#1A1D2E]">
            New Here? What to Expect
          </h2>
          <p className="mt-3 text-sm sm:text-[15px] text-[#252A3D] leading-relaxed">
            Whether you are visiting Athinilam for a Sunday or searching for a home church family, you are warmly welcome just as you are.
          </p>
          <EditorialArchRule className="mt-5" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {cards.map((card) => {
            const Icon = card.icon;
            return (
              <article
                key={card.id}
                className="relative overflow-hidden rounded-3xl bg-[#F5F6FF] border border-[#D9DCF5] p-7 flex flex-col justify-between card-modern"
              >
                <MeshDriftBackground />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-white/35"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute top-0 inset-x-0 z-10 h-[1.5px] bg-gradient-to-r from-transparent via-[#5B70FB]/45 to-transparent"
                />
                <div className="relative z-10">
                  <div className="w-11 h-11 rounded-2xl bg-white/85 backdrop-blur-xs border border-[#DCE0F8] flex items-center justify-center text-[#3D4EC6] mb-5 shadow-2xs">
                    <Icon className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#3544B3]">
                    {card.eyebrow}
                  </p>
                  <h3 className="mt-2 font-serif text-2xl text-[#1A1D2E] leading-snug">
                    {card.title}
                  </h3>
                  <p className="mt-2.5 text-sm text-[#2A2E42] leading-relaxed">
                    {card.body}
                  </p>
                </div>

                <p className="relative z-10 mt-5 pt-4 border-t border-[#1A1D2E]/10 text-xs font-medium text-[#373C54]">
                  {card.meta}
                </p>
              </article>
            );
          })}
        </div>

        {/* Visitor Quick-Action Strip */}
        <div className="mt-10 flex flex-wrap items-center justify-center gap-3.5">
          <LiquidMetalButton onClick={onPlanVisit}>
            <span>Plan a Visit</span>
            <ArrowRight
              className="w-3.5 h-3.5 transition-transform duration-200 group-hover/lm:translate-x-0.5"
              aria-hidden="true"
            />
          </LiquidMetalButton>

          <LiquidMetalButton
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            <MessageCircle className="w-3.5 h-3.5 text-[#D8B48A]" aria-hidden="true" />
            <span>WhatsApp Pastor</span>
          </LiquidMetalButton>

          <LiquidMetalButton onClick={onOpenLocation}>
            <MapPin className="w-3.5 h-3.5 text-[#D8B48A]" aria-hidden="true" />
            <span>Interactive Map</span>
          </LiquidMetalButton>

          <LiquidMetalButton
            href={directMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            size="sm"
          >
            <span>Google Maps Directions</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </LiquidMetalButton>
        </div>
      </div>
    </section>
  );
};
