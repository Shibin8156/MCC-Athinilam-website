import React from 'react';
import { ServiceTime } from '../types/church';
import { CHURCH_IMAGES } from '../data/defaultChurch';

interface ServiceTimesSectionProps {
  services: ServiceTime[];
  onPlanVisitForService: (serviceId: string) => void;
}

export const ServiceTimesSection: React.FC<ServiceTimesSectionProps> = ({
  services,
  onPlanVisitForService,
}) => {
  return (
    <section
      id="services"
      className="relative py-24 lg:py-28 bg-[#161311] text-white overflow-hidden"
    >
      {/* Worship Hall Backdrop */}
      <div className="absolute inset-0">
        <img
          src={CHURCH_IMAGES.serviceSanctuary}
          alt="Warmly lit wooden Pentecostal church worship hall and open Bible"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover object-center opacity-50"
        />
        <div
          className="absolute inset-0 bg-[#14110F]/78"
          aria-hidden="true"
        />
      </div>

      <div className="relative z-10 max-w-6xl mx-auto px-6 lg:px-10">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <p className="text-xs uppercase tracking-[0.18em] text-[#D4B48E] font-medium mb-2">
            Pentecostal Worship & Prayer Schedule
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-[44px] font-normal tracking-tight text-white">
            Sunday & Weekly Meeting Times
          </h2>
          <div
            className="w-16 h-[1px] bg-[#A07850] mx-auto mt-5"
            aria-hidden="true"
          />
        </div>

        <div
          className={`grid grid-cols-1 ${
            services.length === 2
              ? 'md:grid-cols-2 max-w-3xl mx-auto'
              : services.length === 1
              ? 'max-w-md mx-auto'
              : 'md:grid-cols-2 lg:grid-cols-3'
          } border-t border-white/15`}
        >
          {services.map((service) => (
            <div
              key={service.id}
              className="flex flex-col items-center justify-between text-center px-6 py-10 border-b border-white/15 md:border-r md:border-white/15"
            >
              <div>
                <p className="text-xs uppercase tracking-[0.14em] text-[#D4B48E] font-medium">
                  {service.duration}
                </p>
                <h3 className="mt-2 font-serif text-2xl sm:text-[28px] font-normal text-white tabular-nums tracking-tight">
                  {service.time}
                </h3>
                <p className="mt-2 text-base font-medium text-[#F5EFE6]">
                  {service.title}
                </p>
                {service.notes && (
                  <p className="mt-1.5 text-xs tracking-wide text-white/70">
                    {service.notes}
                  </p>
                )}
              </div>

              <button
                type="button"
                onClick={() => onPlanVisitForService(service.id)}
                className="mt-6 px-6 py-2 text-xs font-semibold uppercase tracking-[0.15em] text-white border border-[#A07850] hover:bg-[#A07850] rounded-full transition-colors duration-200 whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4B48E]"
              >
                Plan a Visit
              </button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
