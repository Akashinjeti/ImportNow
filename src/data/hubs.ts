/**
 * Chinese manufacturing hubs and active China-to-India trade routes.
 */

export interface ManufacturingHub {
  id: string;
  hubLabel: string;
  title: string;
  bullets: [string, string, string];
  highlightTag: string;
  watermark: 'sofa' | 'device' | 'bike' | 'bulb' | 'cart' | 'cog';
}

export const MANUFACTURING_HUBS: ManufacturingHub[] = [
  {
    id: 'furniture',
    hubLabel: 'FOSHAN HUB',
    title: 'Furniture & interiors',
    bullets: [
      'Complete home and villa furniture',
      'Office desks and executive chairs',
      'Banquet hall and hotel fit-outs',
    ],
    highlightTag: 'Height-adjustable desk from ₹45,000 · MOQ 1',
    watermark: 'sofa',
  },
  {
    id: 'electronics',
    hubLabel: 'SHENZHEN HUB',
    title: 'Electronics & tech',
    bullets: [
      'LED screens and digital signage',
      'Mobile accessories in bulk',
      'Power bank rental kiosks',
    ],
    highlightTag: "Business ideas India doesn't have yet",
    watermark: 'device',
  },
  {
    id: 'ev-automotive',
    hubLabel: 'GUANGZHOU HUB',
    title: 'EV & automotive',
    bullets: [
      'Electric scooters as kits for assembly in India',
      'Battery cells sourced separately',
      'Car LED lights with your own brand',
    ],
    highlightTag: 'Car LED private label · MOQ 500',
    watermark: 'bike',
  },
  {
    id: 'lighting',
    hubLabel: 'GUZHEN HUB',
    title: 'Lighting',
    bullets: [
      'Decorative and architectural lighting',
      'Commercial LED fixtures',
      'Custom designs for projects',
    ],
    highlightTag: 'Direct from the lighting capital of China',
    watermark: 'bulb',
  },
  {
    id: 'supermarket',
    hubLabel: 'YIWU HUB',
    title: 'Supermarket & general goods',
    bullets: [
      'Complete store stock in one container',
      'Home, kitchen, toys and gifts',
      'Choose products over video call',
    ],
    highlightTag: "World's largest small-commodity market",
    watermark: 'cart',
  },
  {
    id: 'machinery',
    hubLabel: 'PAN-CHINA',
    title: 'Machinery & automation',
    bullets: [
      'Production and packaging machines',
      'Smart vending and robotic kiosks',
      'Spares and after-sales support',
    ],
    highlightTag: 'Tailored sourcing across verified factories',
    watermark: 'cog',
  },
];

export interface TradeRouteItem {
  from: string;
  to: string;
}

export const MARQUEE_ROUTES: TradeRouteItem[] = [
  { from: 'Shanghai', to: 'Nhava Sheva' },
  { from: 'Guzhen', to: 'Vizag' },
  { from: 'Ningbo', to: 'Mumbai' },
  { from: 'Yiwu', to: 'Adilabad' },
  { from: 'Foshan', to: 'Hyderabad' },
  { from: 'Shenzhen', to: 'Siddipet' },
  { from: 'Guangzhou', to: 'Chennai' },
];
