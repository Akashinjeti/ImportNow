/**
 * End-to-end import service stages and freight mode comparison data.
 */

export interface ServiceStage {
  number: string;
  id: string;
  title: string;
  shortDesc: string;
  deepDive: string;
  deliverables: string[];
  timeline: string;
  icon: 'search' | 'factory' | 'shield' | 'ship' | 'file' | 'truck';
}

export const SERVICE_STAGES: ServiceStage[] = [
  {
    number: '01',
    id: 'product-sourcing',
    title: 'Product sourcing',
    shortDesc:
      'We find verified manufacturers across Yiwu, Guangzhou, Shenzhen and Foshan, and negotiate prices on your behalf.',
    deepDive:
      'Instead of relying on Alibaba trading resellers who add 20–35% margins, our Shanghai sourcing team goes directly to tier-1 industrial clusters. We shortlist 3–5 verified factories, verify export history, and negotiate factory-gate RMB pricing.',
    deliverables: [
      'Direct manufacturer shortlist with factory-gate pricing',
      'Sample consolidation and live WhatsApp video walkthroughs',
      'Private-label OEM/ODM packaging & branding negotiation',
    ],
    timeline: 'Days 1–4',
    icon: 'search',
  },
  {
    number: '02',
    id: 'factory-inspection',
    title: 'Factory inspection',
    shortDesc:
      'Our team visits the factory in person. We check licences, samples and production capacity before you pay.',
    deepDive:
      'Before a single rupee leaves your account, our local inspectors in China physically visit the factory floor. We verify their Chinese business licence, production lines, raw material stock, and real output capacity.',
    deliverables: [
      'On-site factory audit video & photo verification',
      'Legal licence & Chinese bank account cross-check',
      'Signed bilingual purchase contract via our Shanghai entity',
    ],
    timeline: 'Days 4–6',
    icon: 'factory',
  },
  {
    number: '03',
    id: 'quality-control',
    title: 'Quality control',
    shortDesc:
      'Pre-shipment checks with photo and video reports, done before the container is sealed.',
    deepDive:
      'Every order undergoes pre-shipment AQL inspection at the factory or our consolidation warehouse. We check dimensions, finish, voltage/plug compatibility for India, drop-test packaging, and container loading supervision.',
    deliverables: [
      'Item-by-item defect check & measurement report',
      'Export-grade wooden crating / foam reinforcement check',
      'Live container sealing photos with container & seal numbers',
    ],
    timeline: 'Days 7–10',
    icon: 'shield',
  },
  {
    number: '04',
    id: 'shipping-logistics',
    title: 'Shipping & logistics',
    shortDesc:
      'Full-container and shared-container sea freight from Chinese ports, plus air cargo for urgent orders.',
    deepDive:
      'Whether you are importing one height-adjustable desk via LCL consolidation or three 40ft High Cube containers for a banquet project, we book reliable sailings from Shanghai, Ningbo, Shenzhen, and Guangzhou directly to Chennai, Nhava Sheva, Mundra, or Vizag.',
    deliverables: [
      'Weekly LCL shared-container consolidations from Shanghai & Yiwu',
      'Dedicated 20ft FCL & 40ft HC ocean freight contracts',
      '7–12 day Express Air cargo for electronics & urgent samples',
    ],
    timeline: 'Days 11–28',
    icon: 'ship',
  },
  {
    number: '05',
    id: 'customs-clearance',
    title: 'Customs clearance',
    shortDesc:
      'Documentation, duties, GST and clearance at Indian ports. No surprises when the ship lands.',
    deepDive:
      'Customs delays happen when HS codes, BIS compliance, or packing lists are mishandled. Our licensed Indian CHA partners pre-file Bills of Entry before vessel arrival, ensuring transparent BCD + IGST payment and zero port demurrage.',
    deliverables: [
      'Pre-verified HS code classification & exact duty sheet upfront',
      'Commercial invoice, packing list, Bill of Lading & COO filing',
      'GST input-tax-credit compliant Bill of Entry for your business',
    ],
    timeline: 'Days 29–32',
    icon: 'file',
  },
  {
    number: '06',
    id: 'doorstep-delivery',
    title: 'Doorstep delivery',
    shortDesc:
      'From the port straight to your shop, warehouse, villa or site, with the container unloaded on location.',
    deepDive:
      'Once cleared at Chennai, Nhava Sheva, or Vizag, we arrange GPS-tracked container trailers or closed-body trucks straight to Hyderabad, Adilabad, Siddipet, Bengaluru, Mumbai, or any city in India.',
    deliverables: [
      'Port-to-door dedicated trailer or part-load inland transport',
      'Coordinated unloading at villa, retail store, or warehouse',
      'Post-delivery support and repeat-order factory pricing lock',
    ],
    timeline: 'Days 33–35',
    icon: 'truck',
  },
];

export interface ShippingComparisonRow {
  mode: string;
  badge: string;
  bestFor: string;
  capacity: string;
  transitTime: string;
  costProfile: string;
  minOrder: string;
}

export const SHIPPING_COMPARISON: ShippingComparisonRow[] = [
  {
    mode: 'LCL Shared',
    badge: 'Most flexible',
    bestFor: 'Single furniture pieces, test batches, supermarket refills & villa accents',
    capacity: '1 – 14 CBM (shared container)',
    transitTime: '28–35 days',
    costProfile: 'Pay only for exact cubic meters used (~₹13,500 / CBM)',
    minOrder: 'From 1 pc / 1 CBM',
  },
  {
    mode: '20ft FCL',
    badge: 'Best SME value',
    bestFor: 'Full villa fit-outs, EV scooter CKD kits, commercial LED stock',
    capacity: '28 CBM · up to 21 MT payload',
    transitTime: '24–30 days',
    costProfile: 'Fixed container rate; lowest port handling friction',
    minOrder: '15+ CBM recommended',
  },
  {
    mode: '40ft HC',
    badge: 'Lowest per-unit cost',
    bestFor: 'Convention centres, hotel furniture, full supermarket inventory',
    capacity: '68 CBM · up to 26 MT payload',
    transitTime: '24–30 days',
    costProfile: 'Maximum volume efficiency (~38% lower cost per CBM vs 20ft)',
    minOrder: '30+ CBM recommended',
  },
  {
    mode: 'Express Air',
    badge: 'Fastest turnaround',
    bestFor: 'High-value electronics, mobile accessories, factory samples, spares',
    capacity: '25 kg – 1,000+ kg (volumetric)',
    transitTime: '7–12 days',
    costProfile: 'Charged per chargeable kg (~₹460/kg door-to-door)',
    minOrder: 'From 25 kg',
  },
];
