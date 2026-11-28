/**
 * Recently delivered shipments and 6-stage 3D Port-to-Port Voyage Simulation data.
 */

export interface DeliveredShipment {
  id: string;
  route: string;
  title: string;
  description: string;
  tags: [string, string];
  gradient: string;
  icon: 'sofa' | 'cart' | 'building' | 'desk';
}

export const RECENTLY_DELIVERED: DeliveredShipment[] = [
  {
    id: 'villa-furniture',
    route: 'Foshan → Villa',
    title: 'Complete villa furniture',
    description:
      'Sofas, dining sets, office furniture and pergolas, all in one container delivered to a luxury villa.',
    tags: ['Full container', 'Door delivery'],
    gradient: 'from-[#17171B] via-[#27272D] to-[#1E1E24]',
    icon: 'sofa',
  },
  {
    id: 'sagar-supermarket',
    route: 'Yiwu → Adilabad',
    title: 'Sagar Supermarket',
    description:
      "Complete supermarket stock sourced from Yiwu over video calls and delivered to the client's warehouse.",
    tags: ['Retail', 'Video sourcing'],
    gradient: 'from-[#A91010] via-[#D81F1F] to-[#E63939]',
    icon: 'cart',
  },
  {
    id: 'sreeman-convention',
    route: 'China → Convention',
    title: 'Sreeman Convention Centre',
    description:
      'Cots, beds, dining sets and office furniture for a convention venue, with better finish for the same budget.',
    tags: ['Hospitality', 'Bulk order'],
    gradient: 'from-[#2B2B31] via-[#45454E] to-[#63636D]',
    icon: 'building',
  },
  {
    id: 'smart-office-desks',
    route: 'China → Hyderabad',
    title: 'Smart office desks',
    description:
      'Motorised height-adjustable L-shaped desks, imported even as a single piece.',
    tags: ['MOQ 1', '~30 days'],
    gradient: 'from-[#141417] via-[#261D22] to-[#642023]',
    icon: 'desk',
  },
];

export interface VoyageStage {
  step: number;
  day: number;
  dayLabel: string;
  title: string;
  description: string;
  stageTag: string;
  telemetry: string;
  progress: number; // 0 to 1
}

export const VOYAGE_STAGES: VoyageStage[] = [
  {
    step: 1,
    day: 0,
    dayLabel: 'Day 0',
    title: 'Source the right factory',
    description:
      'Tell us the product. We shortlist verified manufacturers and get you real prices, not middleman quotes.',
    stageTag: 'Shanghai Origin Hub',
    telemetry: '31.23°N 121.47°E · SHANGHAI',
    progress: 0.02,
  },
  {
    step: 2,
    day: 2,
    dayLabel: 'Day 2',
    title: 'Inspect & approve samples',
    description:
      'Our Shanghai team visits the factory floor, checks business licences, and shares live photo and video sample checks.',
    stageTag: 'Dockside QC Verification',
    telemetry: '31.38°N 121.56°E · WAIGAOQIAO',
    progress: 0.16,
  },
  {
    step: 3,
    day: 7,
    dayLabel: 'Day 7',
    title: 'Quality check & container loading',
    description:
      'Pre-shipment inspection is completed before sealing. The gantry crane hoists your verified container onto the vessel.',
    stageTag: 'Crane Loading · Berth 4',
    telemetry: '30.63°N 122.07°E · YANGSHAN',
    progress: 0.34,
  },
  {
    step: 4,
    day: 25,
    dayLabel: 'Day 25',
    title: 'Ocean freight',
    description:
      'Your container sails from Shanghai to India, and we track it the whole way.',
    stageTag: 'Bay of Bengal Transit',
    telemetry: '11.42°N 89.84°E · EN ROUTE',
    progress: 0.68,
  },
  {
    step: 5,
    day: 31,
    dayLabel: 'Day 31',
    title: 'Customs clearance',
    description:
      'Duties, GST and paperwork are handled at the Indian port, so the container is released quickly.',
    stageTag: 'Chennai Port Terminal',
    telemetry: '13.08°N 80.29°E · CHENNAI',
    progress: 0.88,
  },
  {
    step: 6,
    day: 35,
    dayLabel: 'Day 35',
    title: 'Doorstep delivery',
    description:
      'Cleared cargo transfers onto our inland trailer fleet and rolls straight to your warehouse, shop, or villa.',
    stageTag: 'Inland Dispatch · India',
    telemetry: '17.38°N 78.48°E · DELIVERED',
    progress: 1.0,
  },
];
