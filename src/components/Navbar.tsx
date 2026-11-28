import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { Logo } from './Logo';

interface NavLinkItem {
  label: string;
  to: string;
  sectionId?: string;
}

const NAV_ITEMS: NavLinkItem[] = [
  { label: 'Services', to: '/services' },
  { label: 'How it works', to: '/#how-it-works', sectionId: 'how-it-works' },
  { label: 'What we import', to: '/#what-we-import', sectionId: 'what-we-import' },
  { label: 'China trips', to: '/china-trips' },
  { label: 'Blog', to: '/blog' },
  { label: 'Contact', to: '/#contact', sectionId: 'contact' },
];

/**
 * Sticky top navigation bar matching the 3-zone ImportNow layout:
 * Wordmark left, single-line text nav links center, solid black pill CTA right.
 */
export const Navbar: React.FC = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const handleNavClick = (item: NavLinkItem, e: React.MouseEvent<HTMLAnchorElement>) => {
    setMobileOpen(false);
    if (item.sectionId) {
      e.preventDefault();
      if (location.pathname === '/') {
        document.getElementById(item.sectionId)?.scrollIntoView({ behavior: 'smooth' });
      } else {
        navigate(`/#${item.sectionId}`);
      }
    }
  };

  const handleQuoteClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    setMobileOpen(false);
    e.preventDefault();
    if (location.pathname === '/') {
      document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
    } else {
      navigate('/#contact');
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#E4E4E7]/80">
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8 h-[72px] flex items-center justify-between gap-8">
        {/* Zone 1: Brand Wordmark */}
        <Link to="/" aria-label="ImportNow Home" onClick={() => setMobileOpen(false)}>
          <Logo variant="dark" />
        </Link>

        {/* Zone 2: Desktop Navigation Links */}
        <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-7">
          {NAV_ITEMS.map((item) => {
            const isActive = !item.sectionId && location.pathname === item.to;
            return (
              <Link
                key={item.label}
                to={item.to}
                onClick={(e) => handleNavClick(item, e)}
                className={`text-[14px] font-medium whitespace-nowrap shrink-0 transition-colors ${
                  isActive
                    ? 'text-[#111113] font-semibold'
                    : 'text-[#52525B] hover:text-[#111113]'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Zone 3: Primary CTA + Mobile Menu Toggle */}
        <div className="flex items-center gap-3 shrink-0">
          <a
            href="/#contact"
            onClick={handleQuoteClick}
            className="hidden sm:inline-flex items-center justify-center rounded-full bg-[#111113] text-white text-[14px] font-semibold px-6 py-2.5 hover:bg-[#27272A] transition-colors whitespace-nowrap shrink-0"
          >
            Get a free quote
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-full border border-[#E4E4E7] text-[#111113] hover:bg-[#F8F9FA] transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="lg:hidden bg-white border-b border-[#E4E4E7] px-5 pt-2 pb-6 shadow-lg">
          <nav aria-label="Mobile navigation" className="flex flex-col space-y-1">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.label}
                to={item.to}
                onClick={(e) => handleNavClick(item, e)}
                className="py-3 px-3 rounded-xl text-[15px] font-medium text-[#111113] hover:bg-[#F8F9FA] transition-colors"
              >
                {item.label}
              </Link>
            ))}
            <div className="pt-3">
              <a
                href="/#contact"
                onClick={handleQuoteClick}
                className="w-full inline-flex items-center justify-center rounded-full bg-[#111113] text-white text-[15px] font-semibold px-6 py-3 hover:bg-[#27272A] transition-colors"
              >
                Get a free quote
              </a>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
};
