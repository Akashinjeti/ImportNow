import React from 'react';
import { Link } from 'react-router-dom';
import { Instagram, MessageCircle, Phone } from 'lucide-react';
import { Logo } from './Logo';
import { BLOG_ARTICLES } from '../data/blog';
import {
  IMPORTNOW_INSTAGRAM,
  IMPORTNOW_PHONE_DISPLAY,
  IMPORTNOW_WHATSAPP_NUMBER,
} from '../utils/whatsapp';

/**
 * 5-column dark obsidian (#0A0A0B) footer replicating ImportNow reference layout.
 */
export const Footer: React.FC = () => {
  return (
    <footer className="bg-[#0A0A0B] text-[#A1A1AA] border-t border-white/10">
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8 pt-16 pb-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10 pb-14">
          {/* Column 1: Brand + Tagline + Social Icons */}
          <div className="lg:col-span-3 space-y-5">
            <Link to="/" aria-label="ImportNow Home">
              <Logo variant="light" />
            </Link>
            <p className="text-[14px] leading-relaxed text-[#A1A1AA] max-w-[260px]">
              End-to-end imports from China to India: sourcing, factory inspection, shipping and
              customs. Save time. Reduce costs.
            </p>
            <div className="flex items-center gap-2.5 pt-1">
              <a
                href="https://instagram.com/importnow.in"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="ImportNow on Instagram"
                className="w-10 h-10 rounded-xl bg-white/8 hover:bg-white/15 text-white flex items-center justify-center transition-colors"
              >
                <Instagram className="w-[18px] h-[18px]" />
              </a>
              <a
                href={`https://wa.me/${IMPORTNOW_WHATSAPP_NUMBER}`}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Message ImportNow on WhatsApp"
                className="w-10 h-10 rounded-xl bg-white/8 hover:bg-white/15 text-white flex items-center justify-center transition-colors"
              >
                <MessageCircle className="w-[18px] h-[18px]" />
              </a>
              <a
                href={`tel:+${IMPORTNOW_WHATSAPP_NUMBER}`}
                aria-label="Call ImportNow"
                className="w-10 h-10 rounded-xl bg-white/8 hover:bg-white/15 text-white flex items-center justify-center transition-colors"
              >
                <Phone className="w-[18px] h-[18px]" />
              </a>
            </div>
          </div>

          {/* Column 2: Our services */}
          <div className="lg:col-span-2">
            <h3 className="text-[14px] font-bold text-white mb-4">Our services</h3>
            <ul className="space-y-2.5 text-[14px]">
              <li>
                <Link to="/services#product-sourcing" className="hover:text-white transition-colors">
                  Product sourcing
                </Link>
              </li>
              <li>
                <Link to="/services#factory-inspection" className="hover:text-white transition-colors">
                  Factory inspection
                </Link>
              </li>
              <li>
                <Link to="/services#quality-control" className="hover:text-white transition-colors">
                  Quality control
                </Link>
              </li>
              <li>
                <Link to="/services#shipping-logistics" className="hover:text-white transition-colors">
                  Shipping &amp; logistics
                </Link>
              </li>
              <li>
                <Link to="/services#customs-clearance" className="hover:text-white transition-colors">
                  Customs clearance
                </Link>
              </li>
              <li>
                <Link to="/services#doorstep-delivery" className="hover:text-white transition-colors">
                  Doorstep delivery
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: What we import */}
          <div className="lg:col-span-2">
            <h3 className="text-[14px] font-bold text-white mb-4">What we import</h3>
            <ul className="space-y-2.5 text-[14px]">
              <li>
                <Link to="/#what-we-import" className="hover:text-white transition-colors">
                  Furniture &amp; interiors
                </Link>
              </li>
              <li>
                <Link to="/#what-we-import" className="hover:text-white transition-colors">
                  Electronics &amp; tech
                </Link>
              </li>
              <li>
                <Link to="/#what-we-import" className="hover:text-white transition-colors">
                  EV &amp; automotive
                </Link>
              </li>
              <li>
                <Link to="/#what-we-import" className="hover:text-white transition-colors">
                  Lighting
                </Link>
              </li>
              <li>
                <Link to="/#what-we-import" className="hover:text-white transition-colors">
                  Supermarket goods
                </Link>
              </li>
              <li>
                <Link to="/china-trips" className="hover:text-white transition-colors">
                  Canton Fair trips
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Import guides */}
          <div className="lg:col-span-3">
            <h3 className="text-[14px] font-bold text-white mb-4">Import guides</h3>
            <ul className="space-y-3 text-[13.5px] leading-snug">
              {BLOG_ARTICLES.map((article) => (
                <li key={article.slug}>
                  <Link
                    to={`/blog/${article.slug}`}
                    className="hover:text-white transition-colors block"
                  >
                    {article.title}
                  </Link>
                </li>
              ))}
              <li className="pt-1">
                <Link
                  to="/blog"
                  className="text-[#EF4444] hover:text-[#F87171] font-semibold inline-flex items-center gap-1 transition-colors"
                >
                  <span>All articles</span>
                  <span aria-hidden="true">→</span>
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 5: Get in touch */}
          <div className="lg:col-span-2">
            <h3 className="text-[14px] font-bold text-white mb-4">Get in touch</h3>
            <div className="space-y-3.5 text-[13.5px]">
              <div>
                <div className="text-white font-semibold">Call / WhatsApp</div>
                <a
                  href={`https://wa.me/${IMPORTNOW_WHATSAPP_NUMBER}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition-colors"
                >
                  {IMPORTNOW_PHONE_DISPLAY}
                </a>
              </div>
              <div>
                <div className="text-white font-semibold">India</div>
                <div>Hyderabad, Telangana</div>
              </div>
              <div>
                <div className="text-white font-semibold">China</div>
                <div className="leading-snug">
                  Shanghai Shengqiao Chain Trading Co., Ltd., Shanghai
                </div>
              </div>
              <div>
                <div className="text-white font-semibold">Instagram</div>
                <a
                  href="https://instagram.com/importnow.in"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition-colors"
                >
                  {IMPORTNOW_INSTAGRAM}
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Copyright Row */}
        <div className="pt-8 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-[13px] text-[#71717A]">
          <div className="flex flex-col sm:flex-row items-center gap-1.5 sm:gap-3">
            <span>© 2026 ImportNow.in · All rights reserved.</span>
            <span className="hidden sm:inline text-white/20" aria-hidden="true">
              ·
            </span>
            <span className="text-[11.5px] text-[#71717A]">Developed by Akash Injeti</span>
          </div>
          <div className="rounded-full border border-white/15 px-4 py-1.5 text-[12px] text-[#D4D4D8]">
            Concept design · preview prepared for ImportNow
          </div>
        </div>
      </div>
    </footer>
  );
};
