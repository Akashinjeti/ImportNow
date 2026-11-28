import React, { useMemo, useState } from 'react';
import { Calculator, Clock, ExternalLink, Info, ShieldCheck } from 'lucide-react';
import {
  CATEGORY_PROFILES,
  ProductCategoryId,
  SHIPPING_MODES,
  ShippingModeId,
  calculateLandedCost,
  formatInr,
} from '../utils/costEstimator';
import { buildEstimatorQuoteUrl } from '../utils/whatsapp';
import { ChinaFlag, IndiaFlag } from './Flags';

/**
 * Interactive China-to-India Landed Cost Estimator for the /services page.
 * Calculates real-time freight, BCD + SWS + IGST, clearance, transit time,
 * and generates a one-click WhatsApp quote lock-in link.
 */
export const CostEstimator: React.FC = () => {
  const [category, setCategory] = useState<ProductCategoryId>('furniture');
  const [goodsValueInr, setGoodsValueInr] = useState<number>(600000);
  const [volumeCbm, setVolumeCbm] = useState<number>(10);
  const [mode, setMode] = useState<ShippingModeId>('lcl');

  const estimate = useMemo(
    () =>
      calculateLandedCost({
        category,
        goodsValueInr,
        volumeCbm,
        mode,
      }),
    [category, goodsValueInr, volumeCbm, mode],
  );

  const activeCategory = CATEGORY_PROFILES[category];
  const activeMode = SHIPPING_MODES[mode];

  const whatsappLockUrl = useMemo(
    () =>
      buildEstimatorQuoteUrl({
        categoryLabel: activeCategory.label,
        goodsValueFormatted: formatInr(estimate.goodsValueInr),
        volumeCbm,
        modeLabel: activeMode.label,
        estimatedTotalFormatted: formatInr(estimate.totalLandedCostInr),
        transitDays: estimate.transitDays,
      }),
    [activeCategory.label, activeMode.label, estimate, volumeCbm],
  );

  return (
    <div
      id="cost-estimator"
      data-testid="cost-estimator"
      className="scroll-mt-24 rounded-[28px] bg-white border border-[#E4E4E7] shadow-[0_18px_50px_rgba(17,17,19,0.06)] overflow-hidden"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Left Controls Panel */}
        <div className="lg:col-span-7 p-7 sm:p-10 space-y-6">
          <div>
            <div className="flex items-center gap-2 text-[12px] font-bold tracking-[0.14em] uppercase text-[#E02424] mb-2">
              <Calculator className="w-4 h-4" />
              <span>Interactive Landed Cost Estimator</span>
            </div>
            <h2 className="text-[28px] sm:text-[34px] font-extrabold text-[#111113] leading-tight">
              Estimate your door-to-door landed cost in INR.
            </h2>
            <p className="mt-2 text-[15px] text-[#52525B]">
              Adjust product category, FOB factory value, shipment volume (CBM), and freight mode
              for an instant duty, GST, and shipping breakdown.
            </p>
          </div>

          {/* Product Category */}
          <div>
            <label htmlFor="est-category" className="block text-[13px] font-semibold text-[#111113] mb-2">
              Product category
            </label>
            <select
              id="est-category"
              value={category}
              onChange={(e) => setCategory(e.target.value as ProductCategoryId)}
              className="w-full h-12 rounded-xl border border-[#D4D4D8] bg-white px-4 text-[15px] font-medium text-[#111113] focus:outline-none focus:border-[#111113] focus:ring-2 focus:ring-[#111113]/10"
            >
              {Object.values(CATEGORY_PROFILES).map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.label} ({cat.hub})
                </option>
              ))}
            </select>
            <div className="mt-1.5 text-[12px] text-[#71717A] flex items-center gap-2">
              <span>{activeCategory.hsHint}</span>
              <span aria-hidden="true">·</span>
              <span>BCD {(activeCategory.bcdRate * 100).toFixed(1)}% + IGST {(activeCategory.igstRate * 100).toFixed(0)}%</span>
            </div>
          </div>

          {/* Goods Value & Volume Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label htmlFor="est-value" className="block text-[13px] font-semibold text-[#111113] mb-2">
                Factory goods value (INR)
              </label>
              <input
                id="est-value"
                type="number"
                min={10000}
                step={25000}
                value={goodsValueInr}
                onChange={(e) => setGoodsValueInr(Math.max(10000, Number(e.target.value) || 0))}
                className="w-full h-12 rounded-xl border border-[#D4D4D8] px-4 text-[15px] font-semibold text-[#111113] tabular-nums focus:outline-none focus:border-[#111113] focus:ring-2 focus:ring-[#111113]/10"
              />
              <div className="mt-2 flex flex-wrap gap-1.5">
                {[150000, 500000, 1200000, 2500000].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setGoodsValueInr(preset)}
                    className={`px-2.5 py-1 rounded-lg text-[12px] font-medium cursor-pointer transition-colors ${
                      goodsValueInr === preset
                        ? 'bg-[#111113] text-white'
                        : 'bg-[#F4F4F5] text-[#52525B] hover:bg-[#E4E4E7]'
                    }`}
                  >
                    {preset >= 100000 ? `₹${preset / 100000}L` : formatInr(preset)}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label htmlFor="est-cbm" className="block text-[13px] font-semibold text-[#111113] mb-2">
                Shipment volume (CBM)
              </label>
              <input
                id="est-cbm"
                type="number"
                min={0.2}
                max={200}
                step={0.5}
                value={volumeCbm}
                onChange={(e) => setVolumeCbm(Math.max(0.2, Number(e.target.value) || 0.2))}
                className="w-full h-12 rounded-xl border border-[#D4D4D8] px-4 text-[15px] font-semibold text-[#111113] tabular-nums focus:outline-none focus:border-[#111113] focus:ring-2 focus:ring-[#111113]/10"
              />
              <div className="mt-2 flex flex-wrap gap-1.5">
                {[2, 8, 22, 58].map((presetCbm) => (
                  <button
                    key={presetCbm}
                    type="button"
                    onClick={() => setVolumeCbm(presetCbm)}
                    className={`px-2.5 py-1 rounded-lg text-[12px] font-medium cursor-pointer transition-colors ${
                      volumeCbm === presetCbm
                        ? 'bg-[#111113] text-white'
                        : 'bg-[#F4F4F5] text-[#52525B] hover:bg-[#E4E4E7]'
                    }`}
                  >
                    {presetCbm} CBM
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Shipping Mode Selector */}
          <div>
            <span className="block text-[13px] font-semibold text-[#111113] mb-2">
              Shipping mode
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5" role="radiogroup" aria-label="Shipping mode">
              {Object.values(SHIPPING_MODES).map((m) => {
                const selected = mode === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => setMode(m.id)}
                    className={`rounded-xl border px-3 py-3 text-left transition-all cursor-pointer ${
                      selected
                        ? 'border-[#E02424] bg-[#FEF2F2]/70 text-[#111113] shadow-sm'
                        : 'border-[#E4E4E7] bg-white text-[#52525B] hover:border-[#A1A1AA]'
                    }`}
                  >
                    <div className="text-[13.5px] font-bold text-[#111113] whitespace-nowrap">
                      {m.shortLabel}
                    </div>
                    <div className="text-[11.5px] text-[#71717A] mt-0.5">{m.transitDays}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {estimate.recommendedModeNote && (
            <div className="rounded-xl bg-[#FFFBEB] border border-[#FDE68A] px-4 py-3 text-[13px] text-[#92400E] flex items-start gap-2.5">
              <Info className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{estimate.recommendedModeNote}</span>
            </div>
          )}
        </div>

        {/* Right Live Output Panel (Obsidian Dark Contrast) */}
        <div className="lg:col-span-5 bg-[#0A0A0B] text-white p-7 sm:p-10 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2 pb-5 border-b border-white/10">
              <div className="flex items-center gap-2 text-[13px] font-medium text-[#D4D4D8]">
                <ChinaFlag className="w-4 h-3" />
                <span>{activeCategory.hub}</span>
                <span className="text-[#E02424]">→</span>
                <IndiaFlag className="w-4 h-3" />
                <span>India Door</span>
              </div>
              <div className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#E4E4E7]">
                <Clock className="w-3.5 h-3.5 text-[#E02424]" />
                <span>{estimate.transitDays}</span>
              </div>
            </div>

            <div className="mt-6">
              <div className="text-[12px] uppercase tracking-[0.12em] text-[#A1A1AA] font-semibold">
                Estimated Total Landed Cost
              </div>
              <div
                data-testid="estimator-total"
                className="mt-1.5 text-[38px] sm:text-[44px] font-extrabold tracking-tight text-white tabular-nums leading-none"
              >
                {formatInr(estimate.totalLandedCostInr)}
              </div>
              <div className="mt-2 text-[13px] text-[#A1A1AA] tabular-nums">
                Effective landing factor: <span className="text-white font-semibold">{estimate.effectiveMultiplier}×</span> of factory value
              </div>
            </div>

            {/* Itemized Breakdown */}
            <dl className="mt-7 space-y-3 text-[14px] border-t border-white/10 pt-5">
              <div className="flex justify-between gap-4">
                <dt className="text-[#A1A1AA]">Factory goods value (FOB)</dt>
                <dd className="font-semibold text-white tabular-nums">{formatInr(estimate.goodsValueInr)}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[#A1A1AA]">International freight ({activeMode.shortLabel})</dt>
                <dd className="font-semibold text-white tabular-nums">{formatInr(estimate.freightInr)}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[#A1A1AA]">Marine insurance (1.125%)</dt>
                <dd className="font-semibold text-white tabular-nums">{formatInr(estimate.insuranceInr)}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[#A1A1AA]">Customs duty (BCD + SWS) + IGST</dt>
                <dd data-testid="estimator-duty" className="font-semibold text-[#FCA5A5] tabular-nums">
                  {formatInr(estimate.totalDutyAndIgstInr)}
                </dd>
              </div>
              <div className="flex justify-between gap-4 text-[12.5px] text-[#71717A] pl-3">
                <dt>Includes claimable IGST credit</dt>
                <dd className="tabular-nums">{formatInr(estimate.igstInr)}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[#A1A1AA]">Port clearance &amp; Indian transport</dt>
                <dd className="font-semibold text-white tabular-nums">
                  {formatInr(estimate.clearanceAndDeliveryInr)}
                </dd>
              </div>
            </dl>
          </div>

          <div className="mt-8 pt-6 border-t border-white/10 space-y-3">
            <a
              href={whatsappLockUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full h-12 rounded-full bg-[#E02424] hover:bg-[#B91C1C] text-white text-[15px] font-semibold flex items-center justify-center gap-2 transition-colors"
            >
              <span>Lock Exact Quote on WhatsApp →</span>
              <ExternalLink className="w-4 h-4" />
            </a>
            <div className="flex items-center justify-center gap-1.5 text-[12px] text-[#A1A1AA]">
              <ShieldCheck className="w-3.5 h-3.5 text-[#22C55E]" />
              <span>Indicative estimate · Exact HS-code duty sheet provided free</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
