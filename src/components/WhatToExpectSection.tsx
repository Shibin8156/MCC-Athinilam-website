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
      title: 'Spirit-Led Bilingual Worship',
      body: 'Gather with us for Pentecostal praise, congregational hymns in Malayalam and English, testimonies, and expository preaching centered on Christ crucified.',
      meta: 'Main Sanctuary · Warm welcome for guests',
      icon: Sparkles,
    },
    {
      id: 'expect-family',
      eyebrow: 'Sundays · 11:45 AM – 12:30 PM',
      title: 'Children’s Sunday School & Families',
      body: 'Right after Sunday Worship, children and youth join dedicated age-group Bible classes while families enjoy warm Christian fellowship across 35 parish households.',
      meta: 'Biblical teaching for children & youth',
      icon: HeartHandshake,
    },
    {
      id: 'expect-directions',
      eyebrow: 'Location & Quick Connect',
      title: 'Easy Directions in Athinilam',
      body: 'Our sanctuary is nestled in Athinilam, Wayanad. Open the live map for turn-by-turn directions or message Pr. Jose CM directly on WhatsApp before your visit.',
      meta: church.address,
      icon: Compass,
    },
  ];

  return (
    <section
      id="visit-guide"
      className="relative scroll-mt-20 bg-[#F7F5F1] pt-14 lg:pt-18 pb-16 lg:pb-20 overflow-hidden"
    >
      <div className="max-w-6xl mx-auto px-6 lg:px-10">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <p className="text-xs uppercase tracking-[0.18em] text-[#85613E] font-medium mb-2">
            First-Time Visitors
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-[42px] font-normal text-[#231F1D]">
            New Here? What to Expect
          </h2>
          <p className="mt-3 text-sm sm:text-[15px] text-[#6D635B] leading-relaxed">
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
                className="relative overflow-hidden rounded-3xl bg-white border border-[#E5DDD0] p-7 flex flex-col justify-between card-modern"
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute top-0 inset-x-0 h-[1.5px] bg-gradient-to-r from-transparent via-[#A07850]/50 to-transparent"
                />
                <div>
                  <div className="w-11 h-11 rounded-2xl bg-[#F7F3EC] border border-[#E5DDD0] flex items-center justify-center text-[#85613E] mb-5">
                    <Icon className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#85613E]">
                    {card.eyebrow}
                  </p>
                  <h3 className="mt-2 font-serif text-2xl text-[#231F1D] leading-snug">
                    {card.title}
                  </h3>
                  <p className="mt-2.5 text-sm text-[#4A433E] leading-relaxed">
                    {card.body}
                  </p>
                </div>

                <p className="mt-5 pt-4 border-t border-[#F0EBE3] text-xs font-medium text-[#6D635B]">
                  {card.meta}
                </p>
              </article>
            );
          })}
        </div>

        {/* Visitor Quick-Action Strip */}
        <div className="mt-10 flex flex-wrap items-center justify-center gap-3.5">
          <button
            type="button"
            onClick={onPlanVisit}
            className="btn-modern btn-sheen group inline-flex items-center gap-2 px-7 py-3 text-xs font-semibold uppercase tracking-[0.15em] text-white bg-[#A07850] hover:bg-[#85613E] rounded-full whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A07850]"
          >
            <span>Plan a Visit</span>
            <ArrowRight
              className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </button>

          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-modern inline-flex items-center gap-2 px-6 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#231F1D] bg-white border border-[#D4C9BA] hover:border-[#A07850] hover:text-[#85613E] rounded-full whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A07850]"
          >
            <MessageCircle className="w-3.5 h-3.5 text-[#85613E]" aria-hidden="true" />
            <span>WhatsApp Pastor</span>
          </a>

          <button
            type="button"
            onClick={onOpenLocation}
            className="btn-modern inline-flex items-center gap-2 px-6 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#231F1D] bg-white border border-[#D4C9BA] hover:border-[#A07850] hover:text-[#85613E] rounded-full whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A07850]"
          >
            <MapPin className="w-3.5 h-3.5 text-[#85613E]" aria-hidden="true" />
            <span>Interactive Map</span>
          </button>

          <a
            href={directMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#85613E] hover:text-[#231F1D] transition-colors whitespace-nowrap"
          >
            <span>Google Maps Directions</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  );
};
