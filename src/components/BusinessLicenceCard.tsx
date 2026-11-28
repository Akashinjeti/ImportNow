import React from 'react';

/**
 * Tilted cream parchment Chinese Business Licence certificate card for
 * Shanghai Shengqiao Chain Trading Co., Ltd.
 */
export const BusinessLicenceCard: React.FC = () => {
  // Deterministic 9x9 QR matrix pattern
  const qrPattern = [
    1, 1, 1, 0, 1, 0, 1, 1, 1,
    1, 0, 1, 0, 0, 1, 1, 0, 1,
    1, 1, 1, 0, 1, 0, 1, 1, 1,
    0, 0, 0, 1, 0, 1, 0, 0, 0,
    1, 0, 1, 1, 1, 0, 1, 1, 0,
    0, 1, 0, 0, 1, 1, 0, 0, 1,
    1, 1, 1, 0, 1, 0, 1, 0, 1,
    1, 0, 1, 1, 0, 1, 0, 1, 0,
    1, 1, 1, 0, 1, 0, 1, 1, 1,
  ];

  return (
    <div className="relative mx-auto w-full max-w-[430px] py-4">
      <div className="licence-card-tilt relative rounded-[16px] bg-[#8E1B1B] p-[7px] shadow-[0_32px_80px_rgba(0,0,0,0.65)] ring-1 ring-[#D4A754]/50">
        {/* Inner Parchment Sheet */}
        <div className="relative rounded-[10px] bg-[#FDFBF2] px-7 sm:px-9 py-9 sm:py-11 border border-[#C59A4B]/55 text-[#3F2E1E]">
          {/* Top Chinese & English Header */}
          <div className="text-center">
            <div className="text-[28px] sm:text-[32px] font-extrabold tracking-[0.28em] text-[#8E1B1B] pl-2">
              营业执照
            </div>
            <div className="mt-1.5 text-[11px] font-bold tracking-[0.24em] uppercase text-[#9A7234]">
              BUSINESS LICENCE
            </div>

            {/* Circular Red & Gold Emblem */}
            <div className="mx-auto mt-5 mb-8 w-14 h-14 rounded-full bg-[#B92424] p-2 flex items-center justify-center shadow-inner ring-2 ring-[#D4A754]/40">
              <div className="w-full h-full rounded-full bg-[#DFB247] border border-[#FFF3C4]/60" />
            </div>
          </div>

          {/* Structured Certificate Fields */}
          <dl className="space-y-4 text-[13.5px]">
            <div className="grid grid-cols-[82px_1fr] gap-3 items-baseline">
              <dt className="text-[10px] font-bold tracking-[0.12em] uppercase text-[#9A7234]">
                Company
              </dt>
              <dd className="font-serif font-semibold text-[#292018] border-b border-dashed border-[#D6C7A9] pb-1.5">
                Shanghai Shengqiao Chain Trading Co., Ltd.
              </dd>
            </div>

            <div className="grid grid-cols-[82px_1fr] gap-3 items-baseline">
              <dt className="text-[10px] font-bold tracking-[0.12em] uppercase text-[#9A7234]">
                Location
              </dt>
              <dd className="font-serif text-[#292018] border-b border-dashed border-[#D6C7A9] pb-1.5">
                Shanghai, People&apos;s Republic of China
              </dd>
            </div>

            <div className="grid grid-cols-[82px_1fr] gap-3 items-baseline">
              <dt className="text-[10px] font-bold tracking-[0.12em] uppercase text-[#9A7234]">
                Scope
              </dt>
              <dd className="font-serif text-[#292018] border-b border-dashed border-[#D6C7A9] pb-1.5">
                Supply chain, sourcing &amp; international trade
              </dd>
            </div>

            <div className="grid grid-cols-[82px_1fr] gap-3 items-baseline">
              <dt className="text-[10px] font-bold tracking-[0.12em] uppercase text-[#9A7234]">
                Serving
              </dt>
              <dd className="font-serif text-[#292018] border-b border-dashed border-[#D6C7A9] pb-1.5">
                Importers across India
              </dd>
            </div>
          </dl>

          {/* Bottom Row: QR Matrix + Rotated Red Official Stamp */}
          <div className="mt-14 pt-4 flex items-end justify-between">
            {/* Procedural SVG Verification Matrix */}
            <div className="p-1.5 border border-[#8E7B60]/50 bg-[#F4EFE1]" aria-hidden="true">
              <svg viewBox="0 0 9 9" className="w-11 h-11 block">
                {qrPattern.map((cell, i) =>
                  cell ? (
                    <rect
                      key={i}
                      x={i % 9}
                      y={Math.floor(i / 9)}
                      width="1"
                      height="1"
                      fill="#5A4D3B"
                    />
                  ) : null,
                )}
              </svg>
            </div>

            {/* Official Red Circular Seal Stamp */}
            <div
              className="w-[104px] h-[104px] rounded-full border-[2.5px] border-[#C9302C]/85 flex flex-col items-center justify-center text-center -rotate-12 select-none px-2"
              aria-label="Official Shanghai Shengqiao Trading seal"
            >
              <svg viewBox="0 0 24 24" className="w-5 h-5 fill-[#C9302C]/85 mb-1" aria-hidden="true">
                <polygon points="12,2 14.9,8.6 22,9.3 16.6,14 18.2,21 12,17.3 5.8,21 7.4,14 2,9.3 9.1,8.6" />
              </svg>
              <div className="text-[8.5px] font-extrabold tracking-[0.1em] leading-[1.2] text-[#C9302C]/85 uppercase">
                Shanghai
                <br />
                Shengqiao
                <br />
                Trading
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
