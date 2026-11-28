/**
 * Frequently asked questions before importing from China to India.
 */

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'one-piece',
    question: 'Can I import just one piece?',
    answer:
      'Yes, for many products. Furniture like height-adjustable desks can be imported with a minimum order of one piece. Private-label products, such as car LED lights, usually start from around 500 units.',
  },
  {
    id: 'delivery-time',
    question: 'How long does delivery take?',
    answer:
      'Sea freight shipments (both LCL shared containers and 20ft/40ft full containers) typically take 28 to 35 days door-to-door from factory dispatch in China to your location in India. Urgent orders and lightweight electronics shipped via Express Air arrive in 7 to 12 days.',
  },
  {
    id: 'customs-gst',
    question: 'Do you handle customs and GST?',
    answer:
      'Yes. We calculate your exact Basic Customs Duty (BCD), Social Welfare Surcharge, and IGST upfront before you confirm the order. Our licensed customs brokers handle filing, port clearance at Chennai, Nhava Sheva, Mumbai, or Vizag, and provide GST-compliant Bills of Entry so your business can claim Input Tax Credit.',
  },
  {
    id: 'iec-required',
    question: 'Do I need an Import Export Code (IEC)?',
    answer:
      'If you are importing commercial stock in your company name and want to claim GST input credit, yes — an IEC takes about 10 minutes to apply online via the DGFT portal and we guide you through it free of charge. For smaller personal or project orders (like villa furniture), we can advise you on the cleanest legal clearance route.',
  },
  {
    id: 'visit-factories',
    question: 'Can I visit the factories myself?',
    answer:
      'Absolutely. We organise guided Spring (April–May) and Autumn (October–November) business trips covering the Canton Fair plus private factory visits across Guangzhou, Foshan, Shenzhen, and Yiwu — complete with visa invitation letters, hotels, translators, and daily Indian meals.',
  },
  {
    id: 'best-business',
    question: "What's the best business to start by importing from China?",
    answer:
      'It depends on your capital and city, but our clients currently see strong margins in four areas: (1) Foshan modern furniture & motorised office desks, (2) private-label car LED lights & EV scooter CKD assembly, (3) Yiwu supermarket & home-organiser retail chains, and (4) smart vending/power-bank kiosks from Shenzhen.',
  },
];
