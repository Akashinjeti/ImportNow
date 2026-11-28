import React, { useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  ExternalLink,
  Factory,
  FileText,
  Hotel,
  Languages,
  MapPin,
  Utensils,
} from 'lucide-react';
import { SEVEN_DAY_ITINERARY, TRIP_CITIES, TRIP_INCLUSIONS, TripInclusion } from '../data/trips';
import { ChinaFlag, IndiaFlag } from '../components/Flags';
import { buildTripReservationUrl } from '../utils/whatsapp';

function renderInclusionIcon(icon: TripInclusion['icon']) {
  const cls = 'w-5 h-5 text-[#E02424]';
  switch (icon) {
    case 'visa':
      return <FileText className={cls} />;
    case 'hotel':
      return <Hotel className={cls} />;
    case 'food':
      return <Utensils className={cls} />;
    case 'translate':
      return <Languages className={cls} />;
    case 'factory':
      return <Factory className={cls} />;
    case 'sightseeing':
      return <MapPin className={cls} />;
  }
}

/**
 * Dedicated /china-trips page featuring the 7-Day Canton Fair & Wholesale
 * Market Itinerary, Spring/Autumn departure details, and a WhatsApp-wired
 * trip seat reservation form.
 */
export const ChinaTripsPage: React.FC = () => {
  const [name, setName] = useState('');
  const [city, setCity] = useState('');
  const [phone, setPhone] = useState('');
  const [season, setSeason] = useState('Spring Batch (April–May)');
  const [industry, setIndustry] = useState('Furniture & Interiors (Foshan + Canton Fair)');
  const [travelers, setTravelers] = useState('1 person');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [whatsappUrl, setWhatsappUrl] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !city.trim() || !phone.trim()) {
      setError('Please fill in your name, city, and WhatsApp phone number to reserve your seat.');
      setWhatsappUrl(null);
      return;
    }

    setError(null);
    const url = buildTripReservationUrl({
      name,
      city,
      phone,
      season,
      industry,
      travelers,
      notes,
    });
    setWhatsappUrl(url);
  };

  return (
    <main className="bg-white">
      {/* Dark Hero Banner */}
      <section className="relative bg-[#0A0A0B] text-white py-16 sm:py-24 overflow-hidden">
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 80% 18%, rgba(224,36,36,0.34), rgba(10,10,11,0.96) 62%)',
          }}
          aria-hidden="true"
        />
        <div className="relative z-10 max-w-[1280px] mx-auto px-5 sm:px-8">
          <div className="inline-flex items-center gap-2 text-[12px] font-bold tracking-[0.14em] uppercase text-[#E02424] mb-4">
            <span className="inline-block w-5 h-[2px] bg-[#E02424]" />
            <span>Guided China Business Trips</span>
          </div>
          <h1 className="text-[40px] sm:text-[56px] font-extrabold leading-[1.06] max-w-[820px]">
            Canton Fair &amp; factory floor visits —{' '}
            <span className="text-[#E02424]">without the language barrier.</span>
          </h1>
          <p className="mt-5 text-[17px] leading-relaxed text-[#D4D4D8] max-w-[660px]">
            Travel with Indian founders and our Mandarin-speaking Shanghai team. Visa invitation
            letters, hotels close to the Pazhou Complex, daily Indian veg &amp; non-veg meals,
            private factory vans, and evening sightseeing — all organised end to end.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-2.5">
            {TRIP_CITIES.map((c) => (
              <span
                key={c}
                className="rounded-full bg-white/10 border border-white/15 px-4 py-1.5 text-[13px] font-semibold text-white"
              >
                {c}
              </span>
            ))}
          </div>

          {/* Departures Row */}
          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-[640px]">
            <div className="rounded-2xl bg-white/6 border border-white/12 p-5">
              <div className="flex items-center gap-2 text-[12px] font-bold uppercase tracking-wider text-[#FCA5A5]">
                <Calendar className="w-4 h-4" />
                <span>Spring Departure</span>
              </div>
              <div className="text-[22px] font-extrabold text-white mt-1">April – May</div>
              <div className="text-[13.5px] text-[#A1A1AA] mt-0.5">
                Canton Fair Phases 1, 2 &amp; 3 · Foshan &amp; Shenzhen
              </div>
            </div>
            <div className="rounded-2xl bg-white/6 border border-white/12 p-5">
              <div className="flex items-center gap-2 text-[12px] font-bold uppercase tracking-wider text-[#FCA5A5]">
                <Calendar className="w-4 h-4" />
                <span>Autumn Departure</span>
              </div>
              <div className="text-[22px] font-extrabold text-white mt-1">October – November</div>
              <div className="text-[13.5px] text-[#A1A1AA] mt-0.5">
                Canton Fair Phases 1, 2 &amp; 3 · Yiwu &amp; Guangzhou
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* What's Included Grid */}
      <section className="py-16 sm:py-20 bg-[#F8F9FA] border-b border-[#E4E4E7]">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
          <h2 className="text-[30px] sm:text-[38px] font-extrabold text-[#111113] mb-10">
            Everything handled before you board the flight.
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {TRIP_INCLUSIONS.map((item) => (
              <div
                key={item.title}
                className="rounded-2xl bg-white border border-[#E4E4E7] p-6 space-y-3"
              >
                <div className="w-11 h-11 rounded-xl bg-[#FEF2F2] flex items-center justify-center">
                  {renderInclusionIcon(item.icon)}
                </div>
                <h3 className="text-[17px] font-extrabold text-[#111113]">{item.title}</h3>
                <p className="text-[14px] leading-relaxed text-[#52525B]">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7-Day Guided Itinerary */}
      <section className="py-16 sm:py-24 bg-white">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
          <div className="max-w-[680px] mb-12">
            <div className="flex items-center gap-2.5 text-[12px] font-bold tracking-[0.14em] uppercase text-[#E02424] mb-3">
              <span className="inline-block w-5 h-[2px] bg-[#E02424]" />
              <span>7-Day Guided Itinerary</span>
            </div>
            <h2 className="text-[34px] sm:text-[44px] font-extrabold leading-[1.08] text-[#111113]">
              Day 1 to Day 7: Trade fair, factory hubs &amp; sightseeing.
            </h2>
          </div>

          <div className="space-y-4">
            {SEVEN_DAY_ITINERARY.map((day) => (
              <div
                key={day.day}
                className="rounded-2xl bg-white border border-[#E4E4E7] p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start hover:border-[#D4D4D8] transition-colors"
              >
                <div className="lg:col-span-3">
                  <span className="inline-block rounded-full bg-[#111113] text-white text-[12px] font-bold px-3.5 py-1">
                    {day.day}
                  </span>
                  <div className="mt-2.5 text-[14px] font-bold text-[#E02424]">{day.city}</div>
                </div>
                <div className="lg:col-span-5">
                  <h3 className="text-[20px] font-extrabold text-[#111113] mb-2">{day.title}</h3>
                  <p className="text-[14.5px] leading-relaxed text-[#52525B]">{day.summary}</p>
                </div>
                <div className="lg:col-span-4 bg-[#F8F9FA] rounded-xl p-4 border border-[#E4E4E7]/80">
                  <ul className="space-y-2 text-[13.5px] text-[#3F3F46]">
                    {day.highlights.map((h) => (
                      <li key={h} className="flex items-start gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#E02424] mt-1.5 shrink-0" />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Seat Reservation Form */}
      <section id="reserve-seat" className="py-16 sm:py-24 bg-[#F8F9FA] border-t border-[#E4E4E7]">
        <div className="max-w-[920px] mx-auto px-5 sm:px-8">
          <div className="text-center mb-10">
            <div className="inline-flex items-center gap-2 text-[13px] font-semibold text-[#52525B] mb-3">
              <IndiaFlag className="w-4 h-3" />
              <span className="text-[#E02424]">→</span>
              <ChinaFlag className="w-4 h-3" />
              <span>Limited 15–20 founders per batch</span>
            </div>
            <h2 className="text-[32px] sm:text-[42px] font-extrabold text-[#111113]">
              Reserve your China business trip seat.
            </h2>
            <p className="mt-2.5 text-[15.5px] text-[#52525B]">
              Share your target products and preferred season — our team will send the visa
              checklist and batch fee sheet on WhatsApp.
            </p>
          </div>

          <form
            onSubmit={handleSubmit}
            noValidate
            className="rounded-[24px] bg-white border border-[#E4E4E7] p-7 sm:p-10 shadow-sm space-y-5"
          >
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label htmlFor="trip-name" className="block text-[13px] font-semibold text-[#111113] mb-1.5">
                  Your name
                </label>
                <input
                  id="trip-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Full name"
                  className="w-full h-11 rounded-xl border border-[#D4D4D8] px-3.5 text-[14.5px] text-[#111113] focus:outline-none focus:border-[#111113]"
                />
              </div>
              <div>
                <label htmlFor="trip-city" className="block text-[13px] font-semibold text-[#111113] mb-1.5">
                  City in India
                </label>
                <input
                  id="trip-city"
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="e.g. Hyderabad"
                  className="w-full h-11 rounded-xl border border-[#D4D4D8] px-3.5 text-[14.5px] text-[#111113] focus:outline-none focus:border-[#111113]"
                />
              </div>
              <div>
                <label htmlFor="trip-phone" className="block text-[13px] font-semibold text-[#111113] mb-1.5">
                  WhatsApp number
                </label>
                <input
                  id="trip-phone"
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98XXX XXXXX"
                  className="w-full h-11 rounded-xl border border-[#D4D4D8] px-3.5 text-[14.5px] text-[#111113] focus:outline-none focus:border-[#111113]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label htmlFor="trip-season" className="block text-[13px] font-semibold text-[#111113] mb-1.5">
                  Departure batch
                </label>
                <select
                  id="trip-season"
                  value={season}
                  onChange={(e) => setSeason(e.target.value)}
                  className="w-full h-11 rounded-xl border border-[#D4D4D8] bg-white px-3.5 text-[14.5px] text-[#111113]"
                >
                  <option value="Spring Batch (April–May)">Spring Batch (April–May)</option>
                  <option value="Autumn Batch (October–November)">Autumn Batch (October–November)</option>
                  <option value="Custom Private Factory Trip">Custom Private Factory Trip</option>
                </select>
              </div>
              <div>
                <label htmlFor="trip-industry" className="block text-[13px] font-semibold text-[#111113] mb-1.5">
                  Target industry
                </label>
                <select
                  id="trip-industry"
                  value={industry}
                  onChange={(e) => setIndustry(e.target.value)}
                  className="w-full h-11 rounded-xl border border-[#D4D4D8] bg-white px-3.5 text-[14.5px] text-[#111113]"
                >
                  <option value="Furniture & Interiors (Foshan + Canton Fair)">Furniture &amp; Interiors</option>
                  <option value="Electronics & Smart Kiosks (Shenzhen)">Electronics &amp; Tech</option>
                  <option value="EV Scooters & Auto Parts (Guangzhou)">EV &amp; Automotive</option>
                  <option value="Lighting & Fixtures (Guzhen)">Lighting</option>
                  <option value="Supermarket & Retail (Yiwu)">Supermarket &amp; Yiwu</option>
                  <option value="Machinery & Packaging">Machinery &amp; Automation</option>
                </select>
              </div>
              <div>
                <label htmlFor="trip-travelers" className="block text-[13px] font-semibold text-[#111113] mb-1.5">
                  Travelers
                </label>
                <select
                  id="trip-travelers"
                  value={travelers}
                  onChange={(e) => setTravelers(e.target.value)}
                  className="w-full h-11 rounded-xl border border-[#D4D4D8] bg-white px-3.5 text-[14.5px] text-[#111113]"
                >
                  <option value="1 person">1 person</option>
                  <option value="2 people">2 people</option>
                  <option value="3–4 people">3–4 people</option>
                  <option value="5+ team group">5+ team group</option>
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="trip-notes" className="block text-[13px] font-semibold text-[#111113] mb-1.5">
                Factories or products you want to explore (optional)
              </label>
              <textarea
                id="trip-notes"
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g. Villa sofas in Foshan, LED lights in Guzhen, or Canton Fair Phase 2..."
                className="w-full rounded-xl border border-[#D4D4D8] p-3.5 text-[14.5px] text-[#111113] focus:outline-none focus:border-[#111113]"
              />
            </div>

            {error && (
              <p role="alert" className="text-[13px] font-medium text-[#E02424] bg-[#FEF2F2] border border-[#FECACA] rounded-xl px-4 py-2.5">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="w-full h-12 rounded-full bg-[#111113] hover:bg-[#27272A] text-white text-[15px] font-semibold transition-colors cursor-pointer"
            >
              Request Seat &amp; Visa Invitation on WhatsApp →
            </button>

            {whatsappUrl && (
              <div
                data-testid="trip-whatsapp-ready"
                className="rounded-2xl bg-[#F0FDF4] border border-[#BBF7D0] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="flex items-center gap-2 text-[14px] font-bold text-[#166534]">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>Trip seat inquiry ready for WhatsApp!</span>
                </div>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-[#16A34A] hover:bg-[#15803D] text-white text-[13.5px] font-semibold px-4 py-2 transition-colors self-start sm:self-auto"
                >
                  <span>Open WhatsApp</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            )}
          </form>
        </div>
      </section>
    </main>
  );
};
