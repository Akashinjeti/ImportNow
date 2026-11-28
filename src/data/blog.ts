/**
 * ImportNow Blog Directory and Full-Length Import Guides.
 */

export type BlogCategory =
  | 'All'
  | 'Import Guides'
  | 'Wholesale Markets'
  | 'Product Guides'
  | 'EV & Automotive'
  | 'China Trips';

export const BLOG_CATEGORIES: BlogCategory[] = [
  'All',
  'Import Guides',
  'Wholesale Markets',
  'Product Guides',
  'EV & Automotive',
  'China Trips',
];

export interface ArticleSection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
}

export interface BlogArticle {
  slug: string;
  category: Exclude<BlogCategory, 'All'>;
  shortCoverTitle: string;
  title: string;
  date: string;
  readTime: string;
  excerpt: string;
  coverGradient: string;
  coverIcon: 'route' | 'store' | 'sofa' | 'scooter' | 'plane';
  takeaways: string[];
  sections: ArticleSection[];
}

export const BLOG_ARTICLES: BlogArticle[] = [
  {
    slug: 'how-to-import-from-china-to-india-2026',
    category: 'Import Guides',
    shortCoverTitle: 'How to Import from China to India in 2026',
    title: 'How to Import from China to India in 2026: A Step-by-Step Guide',
    date: '18 November 2026',
    readTime: '7 min read',
    excerpt:
      'From getting your IEC to receiving the container at your door, here is the full import process explained in plain language for first-time importers.',
    coverGradient: 'from-[#141418] via-[#27272F] to-[#3B3B45]',
    coverIcon: 'route',
    takeaways: [
      'You only need an active GST registration and a 10-minute online DGFT IEC to import commercially — or ImportNow can clear smaller personal/project orders smoothly.',
      'Always calculate total landed cost (FOB + Sea/Air Freight + BCD + 10% SWS + 18% IGST + Port Clearance) before confirming a supplier.',
      'Never wire 100% advance to an unverified Alibaba trading account; inspect the factory floor and pay through a registered Chinese trading entity.',
      'Pre-filing your Bill of Entry 48 hours before vessel arrival at Chennai or Nhava Sheva avoids costly port demurrage.',
    ],
    sections: [
      {
        heading: '1. Documents required before you place your first order',
        paragraphs: [
          'Importing from China to India is far simpler than most first-time buyers assume. If you are importing for a registered business, you need an Import Export Code (IEC) from the DGFT portal, an active GSTIN, and an AD Code registered at your destination Indian port.',
          'For villa owners or businesses testing a single sample item (like a motorised office desk or designer chandelier), our team handles consolidated LCL shipping and clearance guidance so you never get stuck in paperwork.',
        ],
        bullets: [
          'Import Export Code (IEC) — issued online via DGFT in 1–2 working days',
          'GST Registration — allows you to claim 100% Input Tax Credit on the IGST paid at customs',
          'Verified HS Code — determines your exact Basic Customs Duty (BCD) and BIS applicability',
        ],
      },
      {
        heading: '2. Finding real factories instead of middlemen',
        paragraphs: [
          'Most online B2B directories list trading agents posing as factories. Buying from a trading intermediary not only inflates your landed price by 15–30%, it also means nobody is checking production quality on your behalf.',
          'Because ImportNow operates through Shanghai Shengqiao Chain Trading Co., Ltd., our bilingual sourcing specialists negotiate directly in RMB with factories in Foshan, Yiwu, Shenzhen, Guzhen, and Guangzhou.',
        ],
      },
      {
        heading: '3. Sample approval, pre-shipment QC, and container sealing',
        paragraphs: [
          'Once samples are approved, production typically takes 12 to 25 days depending on customisation. Before the balance payment is released, our ground team visits the factory to verify dimensions, Indian 230V/50Hz plug compatibility, packaging strength, and carton count.',
          'You receive high-resolution photos and walkthrough videos of the actual goods being loaded and sealed inside the container.',
        ],
      },
      {
        heading: '4. Shipping modes, Indian customs, and doorstep delivery',
        paragraphs: [
          'Sea freight from Shanghai or Shenzhen to Chennai or Nhava Sheva takes roughly 16–22 days port-to-port, with end-to-end delivery taking 28–35 days. Urgent electronics and lightweight samples move via Express Air in 7–12 days.',
          'Once customs duties and IGST are settled against your Bill of Entry, our inland fleet transports the cargo directly to your warehouse, shop, or villa anywhere in India.',
        ],
      },
    ],
  },
  {
    slug: 'yiwu-guangzhou-or-foshan-choosing-chinese-market',
    category: 'Wholesale Markets',
    shortCoverTitle: 'Yiwu, Guangzhou or Foshan? Choosing the Right Chinese Market for Your Product',
    title: 'Yiwu, Guangzhou or Foshan? Choosing the Right Chinese Market for Your Product',
    date: '12 November 2026',
    readTime: '6 min read',
    excerpt:
      'China has a different manufacturing hub for almost every industry. Going to the right one can cut your costs and save days of searching.',
    coverGradient: 'from-[#990F0F] via-[#D61E1E] to-[#EE3E3E]',
    coverIcon: 'store',
    takeaways: [
      'Foshan (Shunde & Lecong) is unbeatable for residential, villa, office, and banquet furniture plus ceramic tiles and sanitaryware.',
      'Yiwu International Trade City houses 75,000+ booths ideal for supermarket stock, kitchenware, toys, hardware, and mixed-SKU containers.',
      'Guangzhou & Shenzhen dominate EV automotive parts, commercial electronics, LED displays, and Canton Fair trade sourcing.',
      'Guzhen (Zhongshan) manufactures over 70% of China’s decorative chandeliers and architectural LED lighting.',
    ],
    sections: [
      {
        heading: 'Why China’s city-cluster model matters for Indian buyers',
        paragraphs: [
          'Unlike scattered industrial zones elsewhere, China organizes entire supply chains inside specialized cities. Raw material suppliers, mould makers, finishers, and export packers sit within 20 minutes of one another.',
          'Flying to the wrong city wastes hotel budgets and forces you to buy through resellers. Matching your product category to the exact manufacturing hub is the single fastest way to save 20–40% on landed cost.',
        ],
      },
      {
        heading: 'Foshan: The undisputed furniture & building materials capital',
        paragraphs: [
          'Located 45 minutes from Guangzhou, Foshan’s Louvre International Furniture Exhibition Center and Shunde factory belt cover every budget tier — from ₹45,000 motorised desks to complete Italian-inspired luxury villa interiors.',
        ],
        bullets: [
          'Best for: Luxury villa furniture, hotel & convention hall fit-outs, executive office setups, marble tables',
          'MOQ advantage: Many showrooms accept 1-piece orders that we consolidate into a shared LCL container',
        ],
      },
      {
        heading: 'Yiwu: One-stop supermarket & general merchandise powerhouse',
        paragraphs: [
          'Yiwu International Trade City spans five massive districts. You can curate 150+ different supermarket SKUs — kitchen organisers, stationery, kids toys, giftware, and seasonal decor — and combine them all into one single 20ft or 40ft container.',
          'Even if you cannot fly to China, our team conducts live WhatsApp video-call walks through Yiwu booths so you pick products in real time.',
        ],
      },
      {
        heading: 'Guangzhou, Shenzhen & Guzhen: Tech, EV, and Lighting',
        paragraphs: [
          'Head to Shenzhen’s Huaqiangbei and Bao’an factories for LED video walls, smart kiosks, and mobile accessories. Guangzhou leads automotive LED headlights, EV scooter CKD assembly kits, and apparel, while nearby Guzhen is the global capital of architectural lighting.',
        ],
      },
    ],
  },
  {
    slug: 'importing-furniture-from-china-costs-moq-checklist',
    category: 'Product Guides',
    shortCoverTitle: 'Importing Furniture from China',
    title: 'Importing Furniture from China: Costs, MOQ and What to Check',
    date: '5 November 2026',
    readTime: '6 min read',
    excerpt:
      'Premium designs at a better price. Here is what villa owners, offices and hotels should know before importing furniture from Foshan.',
    coverGradient: 'from-[#5A0E0E] via-[#9C1A1A] to-[#230E10]',
    coverIcon: 'sofa',
    takeaways: [
      'A full 40ft High Cube container of villa or banquet furniture from Foshan typically saves 35–50% compared to equivalent Indian luxury retail showrooms.',
      'Single pieces (like smart height-adjustable office desks or designer dining tables) can be shipped via LCL shared containers starting at MOQ 1.',
      'Always insist on fumigated export wooden crating for marble tops, glass panels, and velvet upholstery.',
      'Verify cushion foam density (≥40D high-resilience), hardware brands, and moisture-resistant plywood grades before balance payment.',
    ],
    sections: [
      {
        heading: 'When does importing furniture make financial sense?',
        paragraphs: [
          'If you are furnishing a 4–6 BHK villa, a convention centre, a boutique hotel, or an executive office floor with a budget above ₹8–10 lakhs, importing directly from Foshan gives you bespoke finishes and contemporary European silhouettes at wholesale factory rates.',
          'Even for single hero pieces — such as our popular motorised height-adjustable L-shaped smart office desks starting around ₹45,000 landed — LCL consolidation makes direct import practical.',
        ],
      },
      {
        heading: 'Understanding CBM (Cubic Meters) & Container Packing',
        paragraphs: [
          'Furniture shipping is priced by volume (CBM), not weight. A standard 20ft container holds ~28 CBM (enough for a spacious 3BHK home), while a 40ft High Cube holds ~68 CBM (enough for an entire luxury villa including outdoor pergolas and lighting).',
        ],
        bullets: [
          '3+2+1 Sofa Set: ~4.5 to 5.5 CBM packed',
          '8-Seater Marble Dining Set + Chairs: ~3.2 CBM packed',
          'King Hydraulic Storage Bed: ~1.8 CBM flat-packed',
        ],
      },
      {
        heading: 'What our Foshan QC team checks before dispatch',
        paragraphs: [
          'Photos from Chinese catalogues can look identical across three factories with vastly different build quality. Our inspectors physically sit-test frames, verify kiln-dried solid wood or E1 MDF, check stitching alignment, and supervise full corner-guard + wooden-frame crating prior to container loading.',
        ],
      },
    ],
  },
  {
    slug: 'starting-ev-scooter-business-ckd-kits-china',
    category: 'EV & Automotive',
    shortCoverTitle: 'Starting an EV Scooter Business with CKD Kits',
    title: 'Starting an EV Scooter Business with CKD Kits from China',
    date: '28 October 2026',
    readTime: '8 min read',
    excerpt:
      'How Indian entrepreneurs source Completely Knocked Down (CKD) electric two-wheeler chassis, controllers, and motors from Guangzhou & Wuxi while assembling locally.',
    coverGradient: 'from-[#0E1726] via-[#1C2C45] to-[#111827]',
    coverIcon: 'scooter',
    takeaways: [
      'Importing EV scooters as CKD (Completely Knocked Down) kits lowers customs duty compared to CBU (Completely Built Units) and lets you fit your own brand badges in India.',
      'Always source lithium battery packs or cells separately to meet Indian AIS-156 safety norms and smooth DG sea freight clearance.',
      'A single 40ft High Cube container fits roughly 90–105 low-speed EV scooter CKD kits depending on body fairing design.',
      'Private-label Car LED headlights and automotive accessories are a lower-capital entry point starting at MOQ 500.',
    ],
    sections: [
      {
        heading: 'Why CKD assembly is winning across Tier-2 & Tier-3 India',
        paragraphs: [
          'Demand for affordable electric scooters in cities like Hyderabad, Vijayawada, Warangal, Nagpur, and Coimbatore has surged. Importing CKD kits from verified Wuxi and Guangzhou EV hubs lets Indian brands control final assembly, local warranty service, and custom colour liveries.',
        ],
      },
      {
        heading: 'Separating mechanical kits from lithium batteries',
        paragraphs: [
          'Shipping built-in lithium batteries inside regular containers triggers hazardous DG surcharges and strict port scrutiny. The smartest Indian assemblers import the chassis, hub motor, controller, wiring harness, forks, and body panels in one CKD container, while procuring AIS-156 compliant battery packs from Indian pack assemblers or dedicated cell channels.',
        ],
        bullets: [
          'Standard CKD kit: Frame, ABS body panels, 250W/1000W hub motor, sine-wave controller, digital cluster, alloy wheels & disc brakes',
          'Custom branding: Embossed seat leather, custom carton artwork, and custom speedometer boot logos available from 1 container',
        ],
      },
      {
        heading: 'Private-label automotive accessories as a parallel line',
        paragraphs: [
          'Many EV dealers also launch high-margin Car LED headlight bulbs, ambient interior lighting strips, and dashcams under their own brand from Guangzhou’s Yongfu Road automotive cluster with MOQs starting at 500 sets.',
        ],
      },
    ],
  },
  {
    slug: 'canton-fair-guide-indian-businesses-dates-visa',
    category: 'China Trips',
    shortCoverTitle: 'Canton Fair Guide for Indian Businesses',
    title: 'Canton Fair Guide for Indian Businesses: Dates, Visa and What to Expect',
    date: '19 October 2026',
    readTime: '7 min read',
    excerpt:
      'Everything you need to plan a productive Canton Fair business trip — Phase 1, 2 & 3 dates, Chinese M-Visa invitation letters, Indian food, and factory visits.',
    coverGradient: 'from-[#1B1214] via-[#4D1519] to-[#B91C1C]',
    coverIcon: 'plane',
    takeaways: [
      'Canton Fair runs twice every year in Guangzhou: Spring Session (April 15 – May 5) and Autumn Session (October 15 – November 4).',
      'Pick the exact Phase matching your industry — Phase 1 for electronics/EV/machinery, Phase 2 for furniture/home/gifts, Phase 3 for textiles/toys/office.',
      'Apply for your Chinese Business (M) Visa 4–5 weeks in advance using an official company invitation letter provided by our Shanghai entity.',
      'Combine 2–3 days at Pazhou Exhibition Complex with guided factory visits in Foshan, Shenzhen, or Yiwu to negotiate real factory prices.',
    ],
    sections: [
      {
        heading: 'Choosing the right Canton Fair Phase for your business',
        paragraphs: [
          'The China Import and Export Fair (Canton Fair) in Guangzhou is the largest trade exhibition in the world, hosting over 28,000 exhibitors across three 5-day phases. Attending the wrong phase means missing your suppliers completely.',
        ],
        bullets: [
          'Phase 1 (Apr 15–19 / Oct 15–19): Electronics, Lighting, EV & Vehicles, Industrial Machinery, Hardware & Tools',
          'Phase 2 (Apr 23–27 / Oct 23–27): Furniture, Building Materials, Kitchenware, Home Decor, Sanitaryware & Gifts',
          'Phase 3 (May 1–5 / Oct 31–Nov 4): Textiles, Apparel, Toys, Stationery, Health & Personal Care',
        ],
      },
      {
        heading: 'Visa, hotels, translators, and Indian food in Guangzhou',
        paragraphs: [
          'Navigating China without WeChat Pay, Alipay, or Mandarin is exhausting. On ImportNow’s guided business trips, we issue official business invitation letters, book comfortable hotels near the fair, arrange fresh Indian veg and non-veg meals daily, and pair your group with Mandarin-speaking Indian guides.',
        ],
      },
      {
        heading: 'Turning fair leads into real container orders',
        paragraphs: [
          'Never place a deposit purely off a booth sample. After walking the fair, we shortlist your top 3–5 factories and take you by private van directly to their factory floors in Foshan, Shenzhen, or Guzhen — plus unwind with evening sightseeing in Guangzhou, Macau, or the Guangdong Glass Bridge.',
        ],
      },
    ],
  },
];

export function getArticleBySlug(slug: string | undefined): BlogArticle | undefined {
  if (!slug) return undefined;
  return BLOG_ARTICLES.find((article) => article.slug === slug);
}
