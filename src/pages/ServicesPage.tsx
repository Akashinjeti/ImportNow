import React from 'react';
import { Link } from 'react-router-dom';
import { Check, Factory, FileText, Search, ShieldCheck, Ship, Truck } from 'lucide-react';
import { SERVICE_STAGES, SHIPPING_COMPARISON, ServiceStage } from '../data/services';
import { CostEstimator } from '../components/CostEstimator';
import { ChinaFlag, IndiaFlag } from '../components/Flags';

function renderStageIcon(icon: ServiceStage['icon']) {
  const cls = 'w-5 h-5';
  switch (icon) {
    case 'search':
      return <Search className={cls} />;
    case 'factory':
      return <Factory className={cls} />;
    case 'shield':
      return <ShieldCheck className={cls} />;
    case 'ship':
      return <Ship className={cls} />;
    case 'file':
      return <FileText className={cls} />;
    case 'truck':
      return <Truck className={cls} />;
  }
}

/**
 * Dedicated /services page featuring a 6-stage deep-dive, shipping mode
 * comparison matrix (LCL Shared, 20ft FCL, 40ft HC, Express Air), and
 * Interactive Landed Cost Estimator.
 */
export const ServicesPage: React.FC = () => {
  return (
    <main className="bg-white">
      {/* Hero Banner */}
      <section className="pt-14 pb-16 bg-[#F8F9FA] border-b border-[#E4E4E7]">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
          <div className="flex items-center gap-2.5 text-[12px] font-bold tracking-[0.14em] uppercase text-[#E02424] mb-4">
            <span className="inline-block w-5 h-[2px] bg-[#E02424]" />
            <span>Services &amp; Landed Cost Estimator</span>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
            <div className="lg:col-span-8">
              <h1 className="text-[40px] sm:text-[54px] font-extrabold leading-[1.06] text-[#111113]">
                Six controlled stages from <span className="text-[#E02424]">Shanghai</span> to your
                Indian warehouse.
              </h1>
              <p className="mt-5 text-[17px] leading-relaxed text-[#52525B] max-w-[680px]">
                Every step — supplier verification, factory floor inspection, pre-shipment quality
                checks, ocean or air freight, Indian customs clearance, and doorstep delivery — is
                executed by one accountable team.
              </p>
            </div>
            <div className="lg:col-span-4 flex lg:justify-end gap-3">
              <a
                href="#cost-estimator"
                className="inline-flex items-center gap-2 rounded-full bg-[#111113] hover:bg-[#27272A] text-white text-[14.5px] font-semibold px-6 py-3.5 transition-colors whitespace-nowrap"
              >
                <span>Jump to Cost Estimator</span>
                <span aria-hidden="true">↓</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Landed Cost Estimator */}
      <section className="py-16 sm:py-20 bg-white">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
          <CostEstimator />
        </div>
      </section>

      {/* Shipping Mode Comparison Table */}
      <section className="py-16 sm:py-24 bg-[#F8F9FA] border-y border-[#E4E4E7]">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
          <div className="max-w-[680px] mb-10">
            <div className="flex items-center gap-2.5 text-[12px] font-bold tracking-[0.14em] uppercase text-[#E02424] mb-3">
              <span className="inline-block w-5 h-[2px] bg-[#E02424]" />
              <span>Freight comparison</span>
            </div>
            <h2 className="text-[32px] sm:text-[42px] font-extrabold leading-[1.1] text-[#111113]">
              LCL Shared, 20ft FCL, 40ft HC, or Express Air?
            </h2>
            <p className="mt-3 text-[15.5px] text-[#52525B]">
              Compare container capacities, transit timelines, and minimum volumes across our four
              China-to-India freight lanes.
            </p>
          </div>

          <div className="overflow-x-auto rounded-2xl bg-white border border-[#E4E4E7] shadow-sm">
            <table className="w-full text-left border-collapse min-w-[780px]">
              <thead>
                <tr className="border-b border-[#E4E4E7] bg-[#F8F9FA] text-[12px] font-bold uppercase tracking-[0.08em] text-[#52525B]">
                  <th className="py-4 px-6">Shipping Mode</th>
                  <th className="py-4 px-6">Best For</th>
                  <th className="py-4 px-6">Capacity</th>
                  <th className="py-4 px-6">Door-to-Door</th>
                  <th className="py-4 px-6">Cost Structure</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E4E4E7] text-[14.5px]">
                {SHIPPING_COMPARISON.map((row) => (
                  <tr key={row.mode} className="hover:bg-[#F8F9FA]/70 transition-colors">
                    <td className="py-5 px-6 align-top">
                      <div className="font-extrabold text-[#111113] text-[16px] whitespace-nowrap">
                        {row.mode}
                      </div>
                      <div className="text-[12px] font-semibold text-[#E02424] mt-0.5">
                        {row.badge}
                      </div>
                    </td>
                    <td className="py-5 px-6 align-top text-[#3F3F46] max-w-[270px]">
                      {row.bestFor}
                    </td>
                    <td className="py-5 px-6 align-top font-medium text-[#111113] tabular-nums">
                      {row.capacity}
                    </td>
                    <td className="py-5 px-6 align-top font-bold text-[#111113] tabular-nums whitespace-nowrap">
                      {row.transitTime}
                    </td>
                    <td className="py-5 px-6 align-top text-[#52525B]">
                      <div>{row.costProfile}</div>
                      <div className="text-[12px] font-semibold text-[#111113] mt-1">
                        MOQ: {row.minOrder}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Deep-Dive of All 6 Service Stages */}
      <section className="py-16 sm:py-24 bg-white">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
          <div className="max-w-[680px] mb-12">
            <div className="flex items-center gap-2.5 text-[12px] font-bold tracking-[0.14em] uppercase text-[#E02424] mb-3">
              <span className="inline-block w-5 h-[2px] bg-[#E02424]" />
              <span>Stage-by-stage breakdown</span>
            </div>
            <h2 className="text-[32px] sm:text-[42px] font-extrabold leading-[1.1] text-[#111113]">
              What happens at every step of your shipment.
            </h2>
          </div>

          <div className="space-y-6">
            {SERVICE_STAGES.map((stage) => (
              <div
                key={stage.id}
                id={stage.id}
                className="rounded-[24px] bg-white border border-[#E4E4E7] p-7 sm:p-9 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
              >
                <div className="lg:col-span-5">
                  <div className="flex items-center gap-3.5 mb-4">
                    <div className="w-12 h-12 rounded-2xl bg-[#111113] text-white flex items-center justify-center shrink-0">
                      {renderStageIcon(stage.icon)}
                    </div>
                    <div>
                      <div className="text-[12px] font-bold tracking-[0.1em] uppercase text-[#E02424] tabular-nums">
                        Stage {stage.number} · {stage.timeline}
                      </div>
                      <h3 className="text-[22px] font-extrabold text-[#111113]">{stage.title}</h3>
                    </div>
                  </div>
                  <p className="text-[15px] leading-relaxed text-[#52525B]">{stage.deepDive}</p>
                </div>

                <div className="lg:col-span-7 bg-[#F8F9FA] rounded-2xl p-6 border border-[#E4E4E7]/80">
                  <div className="text-[12px] font-bold uppercase tracking-[0.1em] text-[#52525B] mb-3.5">
                    Included Deliverables
                  </div>
                  <ul className="space-y-3">
                    {stage.deliverables.map((item) => (
                      <li key={item} className="flex items-start gap-3 text-[14.5px] text-[#111113]">
                        <span className="w-5 h-5 rounded-full bg-[#E02424]/12 text-[#E02424] flex items-center justify-center shrink-0 mt-0.5">
                          <Check className="w-3.5 h-3.5 stroke-[3]" />
                        </span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>

          {/* Bottom Conversion Strip */}
          <div className="mt-14 rounded-[26px] bg-[#0A0A0B] text-white p-8 sm:p-12 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
            <div>
              <div className="inline-flex items-center gap-2 text-[13px] font-semibold text-[#D4D4D8] mb-3">
                <ChinaFlag className="w-4 h-3" />
                <span className="text-[#E02424]">→</span>
                <IndiaFlag className="w-4 h-3" />
                <span>Ready to source directly from factories?</span>
              </div>
              <h3 className="text-[26px] sm:text-[32px] font-extrabold leading-tight">
                Send your product specs and receive factory options within 48 hours.
              </h3>
            </div>
            <Link
              to="/#contact"
              className="inline-flex items-center gap-2 rounded-full bg-[#E02424] hover:bg-[#B91C1C] text-white text-[15px] font-semibold px-7 py-3.5 transition-colors whitespace-nowrap shrink-0"
            >
              <span>Request a free quote</span>
              <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
};
