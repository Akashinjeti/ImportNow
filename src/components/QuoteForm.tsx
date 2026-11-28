import React, { useState } from 'react';
import { CheckCircle2, ExternalLink } from 'lucide-react';
import { buildSourcingQuoteUrl } from '../utils/whatsapp';

const CATEGORIES = [
  'Furniture & interiors',
  'Electronics & tech',
  'EV & automotive',
  'Lighting',
  'Supermarket & general goods',
  'Machinery & automation',
  'Other custom product',
];

const BUDGETS = [
  'Under ₹1 lakh',
  '₹1 – ₹5 lakhs',
  '₹5 – ₹15 lakhs',
  '₹15 – ₹50 lakhs',
  '₹50 lakhs+',
];

/**
 * Validated "Get a free sourcing quote" form generating a pre-filled WhatsApp
 * message link to +91 99897 24320.
 */
export const QuoteForm: React.FC = () => {
  const [name, setName] = useState('');
  const [city, setCity] = useState('');
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [quantity, setQuantity] = useState('');
  const [budget, setBudget] = useState(BUDGETS[0]);
  const [details, setDetails] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submittedUrl, setSubmittedUrl] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !city.trim()) {
      setError('Please enter your name and city so our team can estimate delivery accurately.');
      setSubmittedUrl(null);
      return;
    }

    setError(null);
    const url = buildSourcingQuoteUrl({
      name,
      city,
      category,
      quantity,
      budget,
      details,
    });
    setSubmittedUrl(url);
  };

  return (
    <div className="bg-white rounded-[24px] p-7 sm:p-9 shadow-[0_14px_44px_rgba(17,17,19,0.06)] border border-[#E4E4E7]/80">
      <h3 className="text-[22px] font-extrabold text-[#111113] mb-6">Get a free sourcing quote</h3>

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="quote-name" className="block text-[13px] font-semibold text-[#111113] mb-1.5">
              Your name
            </label>
            <input
              id="quote-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Full name"
              className="w-full h-11 rounded-xl border border-[#D4D4D8] px-3.5 text-[14.5px] text-[#111113] placeholder:text-[#A1A1AA] focus:outline-none focus:border-[#111113] focus:ring-2 focus:ring-[#111113]/10 transition"
            />
          </div>

          <div>
            <label htmlFor="quote-city" className="block text-[13px] font-semibold text-[#111113] mb-1.5">
              City
            </label>
            <input
              id="quote-city"
              type="text"
              required
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="e.g. Hyderabad"
              className="w-full h-11 rounded-xl border border-[#D4D4D8] px-3.5 text-[14.5px] text-[#111113] placeholder:text-[#A1A1AA] focus:outline-none focus:border-[#111113] focus:ring-2 focus:ring-[#111113]/10 transition"
            />
          </div>
        </div>

        <div>
          <label htmlFor="quote-category" className="block text-[13px] font-semibold text-[#111113] mb-1.5">
            What do you want to import?
          </label>
          <select
            id="quote-category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full h-11 rounded-xl border border-[#D4D4D8] bg-white px-3.5 text-[14.5px] text-[#111113] focus:outline-none focus:border-[#111113] focus:ring-2 focus:ring-[#111113]/10 transition"
          >
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="quote-qty" className="block text-[13px] font-semibold text-[#111113] mb-1.5">
              Approx. quantity
            </label>
            <input
              id="quote-qty"
              type="text"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              placeholder="e.g. 1 container"
              className="w-full h-11 rounded-xl border border-[#D4D4D8] px-3.5 text-[14.5px] text-[#111113] placeholder:text-[#A1A1AA] focus:outline-none focus:border-[#111113] focus:ring-2 focus:ring-[#111113]/10 transition"
            />
          </div>

          <div>
            <label htmlFor="quote-budget" className="block text-[13px] font-semibold text-[#111113] mb-1.5">
              Budget
            </label>
            <select
              id="quote-budget"
              value={budget}
              onChange={(e) => setBudget(e.target.value)}
              className="w-full h-11 rounded-xl border border-[#D4D4D8] bg-white px-3.5 text-[14.5px] text-[#111113] focus:outline-none focus:border-[#111113] focus:ring-2 focus:ring-[#111113]/10 transition"
            >
              {BUDGETS.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="quote-details" className="block text-[13px] font-semibold text-[#111113] mb-1.5">
            Details
          </label>
          <textarea
            id="quote-details"
            rows={3}
            value={details}
            onChange={(e) => setDetails(e.target.value)}
            placeholder="Product, specs, reference photos or links..."
            className="w-full rounded-xl border border-[#D4D4D8] p-3.5 text-[14.5px] text-[#111113] placeholder:text-[#A1A1AA] focus:outline-none focus:border-[#111113] focus:ring-2 focus:ring-[#111113]/10 transition resize-y"
          />
        </div>

        {error && (
          <p role="alert" className="text-[13px] font-medium text-[#E02424] bg-[#FEF2F2] border border-[#FECACA] rounded-xl px-3.5 py-2.5">
            {error}
          </p>
        )}

        <button
          type="submit"
          className="w-full h-12 rounded-full bg-[#111113] hover:bg-[#27272A] text-white text-[15px] font-semibold transition-colors cursor-pointer flex items-center justify-center gap-2"
        >
          <span>Send on WhatsApp</span>
          <span aria-hidden="true">→</span>
        </button>

        {submittedUrl && (
          <div
            data-testid="quote-whatsapp-ready"
            className="rounded-2xl bg-[#F0FDF4] border border-[#BBF7D0] p-4 space-y-2.5"
          >
            <div className="flex items-center gap-2 text-[14px] font-bold text-[#166534]">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>Your WhatsApp sourcing brief is ready</span>
            </div>
            <p className="text-[13px] text-[#166534]/85">
              Click below to launch WhatsApp with your details pre-filled for +91 99897 24320.
            </p>
            <a
              href={submittedUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-[#16A34A] hover:bg-[#15803D] text-white text-[13.5px] font-semibold px-4 py-2 transition-colors"
            >
              <span>Open WhatsApp Chat</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        )}

        <p className="text-center text-[12.5px] text-[#71717A] pt-1">
          Opens WhatsApp with your details filled in. We usually reply within a few hours.
        </p>
      </form>
    </div>
  );
};
