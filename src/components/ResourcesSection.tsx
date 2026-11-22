import React from 'react';
import { Play } from 'lucide-react';
import { MediaResource } from '../types/church';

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
    <section id="media" className="bg-white py-20 lg:py-28">
      <div className="max-w-6xl mx-auto px-6 lg:px-10">
        <div className="text-center max-w-xl mx-auto mb-14">
          <p className="text-xs uppercase tracking-[0.18em] text-[#85613E] font-medium mb-2">
            Teaching & Media
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-[42px] font-normal text-[#231F1D]">
            Popular Resources
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-10">
          {resources.map((item) => (
            <article key={item.id} className="flex flex-col">
              {/* 16:9 Framed Video Preview */}
              <button
                type="button"
                onClick={() => onSelectResource(item)}
                aria-label={`Play ${item.title}`}
                className="group relative aspect-video w-full overflow-hidden bg-[#1B1816] text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A07850]"
              >
                <img
                  src={item.thumbnail}
                  alt={item.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                />
                <div
                  className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-black/15"
                  aria-hidden="true"
                />

                {/* Play Affordance */}
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="w-13 h-13 rounded-full bg-white/95 text-[#231F1D] flex items-center justify-center shadow-md group-hover:bg-[#A07850] group-hover:text-white transition-colors">
                    <Play className="w-5 h-5 fill-current ml-0.5" aria-hidden="true" />
                  </span>
                </div>

                <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-xs text-white/90">
                  <span className="truncate">{item.scriptureRef}</span>
                  <span className="tabular-nums shrink-0 ml-2">{item.duration}</span>
                </div>
              </button>

              <div className="pt-5 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2 text-xs text-[#6D635B] mb-1.5">
                    <span>{item.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{item.speaker}</span>
                  </div>
                  <h3 className="font-serif text-2xl text-[#231F1D] font-normal">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm text-[#4A433E] leading-relaxed">
                    {item.description}
                  </p>
                </div>

                <div className="mt-5">
                  <button
                    type="button"
                    onClick={() => onSelectResource(item)}
                    className="px-5 py-2 text-xs font-semibold uppercase tracking-[0.13em] text-[#231F1D] border border-[#A07850] hover:bg-[#A07850] hover:text-white rounded-full transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A07850]"
                  >
                    {item.playlistLabel}
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>

        <div className="mt-14 text-center">
          <button
            type="button"
            onClick={onOpenWatchLive}
            className="px-8 py-3 text-xs font-semibold uppercase tracking-[0.15em] text-[#231F1D] border border-[#231F1D] hover:bg-[#231F1D] hover:text-white rounded-full transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A07850]"
          >
            Sunday Worship Livestream
          </button>
        </div>
      </div>
    </section>
  );
};
