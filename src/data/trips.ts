/**
 * Guided China Business Trips & 7-Day Canton Fair Itinerary data.
 */

export interface TripInclusion {
  title: string;
  description: string;
  icon: 'visa' | 'hotel' | 'food' | 'translate' | 'factory' | 'sightseeing';
}

export const TRIP_INCLUSIONS: TripInclusion[] = [
  {
    title: 'Visa guidance & invitation letter',
    description: 'Official Chinese M-Visa invitation issued through Shanghai Shengqiao Chain Trading Co., Ltd.',
    icon: 'visa',
  },
  {
    title: 'Hotels close to the fair',
    description: 'Clean 4-star business hotels with quick access to Pazhou Complex and Indian dining hubs.',
    icon: 'hotel',
  },
  {
    title: 'Indian food daily, veg & non-veg',
    description: 'Freshly prepared Indian breakfast and dinners every day so you stay energised through market walks.',
    icon: 'food',
  },
  {
    title: 'Guides & translators',
    description: 'Dedicated team speaking Telugu, Hindi, English, and Mandarin for stress-free price negotiations.',
    icon: 'translate',
  },
  {
    title: 'Factory visits you choose',
    description: 'Private AC transfers straight to shortlisted manufacturers in Foshan, Shenzhen, Guzhen, or Yiwu.',
    icon: 'factory',
  },
  {
    title: 'Sightseeing between markets',
    description: 'Pearl River night cruise, Canton Tower, Macau day excursion, and Glass Bridge experience.',
    icon: 'sightseeing',
  },
];

export const TRIP_CITIES = [
  'Guangzhou',
  'Shenzhen',
  'Yiwu',
  'Foshan',
  'Macau',
  'Glass bridge',
];

export interface ItineraryDay {
  day: string;
  city: string;
  title: string;
  summary: string;
  highlights: string[];
}

export const SEVEN_DAY_ITINERARY: ItineraryDay[] = [
  {
    day: 'Day 1',
    city: 'Guangzhou Arrival',
    title: 'Touchdown, SIM/Alipay Setup & Welcome Briefing',
    summary:
      'Airport pickup at Guangzhou Baiyun (CAN), hotel check-in, local eSIM + Alipay/WeChat Pay activation, and evening sourcing briefing over Indian dinner.',
    highlights: ['Airport transfer & hotel check-in', 'Canton Fair buyer badge pre-registration', 'Welcome Indian dinner & sourcing game plan'],
  },
  {
    day: 'Day 2',
    city: 'Guangzhou · Pazhou',
    title: 'Canton Fair Day 1 — Pavilion Walk & Supplier Shortlisting',
    summary:
      'Full guided day across your target industry halls at the Pazhou Complex. Our translators log factory WeChats, MOQ tiers, and sample catalogues for you.',
    highlights: ['Direct booth negotiations with Mandarin translator', 'Live factory-vs-trader screening', 'Evening Pearl River skyline cruise'],
  },
  {
    day: 'Day 3',
    city: 'Guangzhou · Pazhou',
    title: 'Canton Fair Day 2 — Deep Negotiations & Wholesale Markets',
    summary:
      'Compare competing booths for pricing leverage, collect physical samples, and explore Guangzhou’s dedicated wholesale hubs (EV parts, electronics, or apparel).',
    highlights: ['Second-round price & OEM branding talks', 'Guangzhou wholesale street walk', 'Daily supplier summary sheet in WhatsApp'],
  },
  {
    day: 'Day 4',
    city: 'Foshan & Guzhen',
    title: 'Factory Floor Visits — Furniture, Interiors & Lighting Capital',
    summary:
      'Travel by private coach to Foshan’s Louvre Furniture Center and Shunde factories, plus Guzhen’s architectural lighting showrooms for project buyers.',
    highlights: ['Inspect raw materials & assembly lines in person', 'Order custom furniture or lighting samples', 'Factory-gate RMB price lock'],
  },
  {
    day: 'Day 5',
    city: 'Shenzhen',
    title: 'Electronics, Smart Tech & Innovation Hub',
    summary:
      'Visit Huaqiangbei electronics plaza and Bao’an smart-kiosk / LED display manufacturers. Discover high-margin tech products not yet saturated in India.',
    highlights: ['Huaqiangbei tech & mobile accessories hub', 'Live demos of vending kiosks & LED signage', 'Evening Shenzhen Bay city promenade'],
  },
  {
    day: 'Day 6',
    city: 'Macau / Glass Bridge',
    title: 'Unwind Day — Sightseeing & Networking',
    summary:
      'Take a break from factory floors with a curated day trip to Macau or Guangdong’s iconic Qingyuan Glass Bridge, connecting with fellow Indian founders.',
    highlights: ['Choice of Macau cultural/casino tour or Glass Bridge', 'Curated Indian lunch & farewell banquet', 'Founder networking with fellow Indian importers'],
  },
  {
    day: 'Day 7',
    city: 'Yiwu Optional / Return',
    title: 'Order Consolidation Wrap-Up & Airport Departure',
    summary:
      'Hand over collected samples to our Shanghai/Guangzhou warehouse for sea/air consolidation, finalise shipping timelines, and depart for India (or extend 2 days to Yiwu).',
    highlights: ['Sample consolidation into our China warehouse', 'Landed cost sheet for shortlisted products', 'Private drop to Guangzhou airport'],
  },
];
