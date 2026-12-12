import React from 'react';
import { ArrowRight, Play } from 'lucide-react';
import { MediaResource } from '../types/church';
import { LiquidMetalButton } from './ui/liquid-metal-button';

interface ResourcesSectionProps {
  resources: MediaResource[];
  onSelectResource: (resource: MediaResource) => void;
  onOpenWatchLive: () => void;
}

export const ResourcesSection: React.FC<ResourcesSectionProps> = ({
  resources,
  onSelectResource,
  onOpenWatchLive,
}) => {
  return (
    <section id="media" className="relative bg-transparent pt-10 lg:pt-14 pb-16 lg:pb-20 overflow-hidden">
      <div className="max-w-6xl mx-auto px-6 lg:px-10">
        <div className="text-center max-w-xl mx-auto mb-14">
          <p className="text-xs uppercase tracking-[0.18em] text-[#85613E] font-medium mb-2">
            Teaching & Media
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-[42px] font-normal text-[#231F1D]">
            Popular Resources
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-7 lg:gap-8">
          {resources.map((item) => (
            <article
              key={item.id}
              className="rounded-3xl bg-white/88 backdrop-blur-sm border border-[#E6DFD4] p-4 sm:p-5 flex flex-col card-modern"
            >
              {/* Nested 16:9 Framed Video Preview */}
              <button
                type="button"
                onClick={() => onSelectResource(item)}
                aria-label={`Play ${item.title}`}
                className="group relative aspect-video w-full overflow-hidden rounded-2xl bg-gradient-to-br from-[#2B231C] to-[#171310] text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A07850]"
              >
                <img
                  src={item.thumbnail}
                  alt={item.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                />
                <div
                  className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-black/15"
                  aria-hidden="true"
                />

                {/* Play Affordance */}
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="w-13 h-13 rounded-full bg-white/95 backdrop-blur-md text-[#231F1D] flex items-center justify-center shadow-lg ring-4 ring-white/25 transition-all duration-200 group-hover:scale-110 group-hover:bg-[#A07850] group-hover:text-white group-hover:ring-[#A07850]/30">
                    <Play className="w-5 h-5 fill-current ml-0.5" aria-hidden="true" />
                  </span>
                </div>

                <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-xs text-white/90">
                  <span className="truncate">{item.scriptureRef}</span>
                  <span className="tabular-nums shrink-0 ml-2">{item.duration}</span>
                </div>
              </button>

              <div className="pt-5 px-1 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2 text-xs text-[#6D635B] mb-1.5">
                    <span className="font-semibold uppercase tracking-[0.11em] text-[#85613E]">
                      {item.category}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{item.speaker}</span>
                  </div>
                  <h3 className="font-serif text-2xl text-[#231F1D] font-normal">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-base md:text-sm text-[#4A433E] leading-relaxed">
                    {item.description}
                  </p>
                </div>

                <div className="mt-5 pt-4 border-t border-[#EFE9DF]">
                  <LiquidMetalButton
                    size="sm"
                    onClick={() => onSelectResource(item)}
                    buttonClassName="text-[#16204E] hover:text-[#0C1336] [&>span]:drop-shadow-none focus-visible:ring-[#5B70FB]"
                    rimClassName="bg-gradient-to-r from-[#8CA6FA] via-[#FFFFFF] to-[#A49FF9]"
                    coreClassName="bg-gradient-to-b from-[#E6EEFF] to-[#C2D4FF]"
                  >
                    <span>{item.playlistLabel}</span>
                    <ArrowRight
                      className="w-3.5 h-3.5 transition-transform duration-200 group-hover/lm:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </LiquidMetalButton>
                </div>
              </div>
            </article>
          ))}
        </div>

        <div className="mt-14 text-center">
          <LiquidMetalButton onClick={onOpenWatchLive}>
            <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
            <span>Sunday Worship Livestream</span>
            <ArrowRight
              className="w-3.5 h-3.5 transition-transform duration-200 group-hover/lm:translate-x-0.5"
              aria-hidden="true"
            />
          </LiquidMetalButton>
        </div>
      </div>
    </section>
  );
};

