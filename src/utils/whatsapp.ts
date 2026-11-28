/**
 * Pure WhatsApp message builders for ImportNow quotes, landed cost estimates,
 * and China business trip seat reservations.
 */

export const IMPORTNOW_WHATSAPP_NUMBER = '919989724320';
export const IMPORTNOW_PHONE_DISPLAY = '+91 99897 24320';
export const IMPORTNOW_INSTAGRAM = '@importnow.in';

export interface SourcingQuotePayload {
  name: string;
  city: string;
  category: string;
  quantity: string;
  budget: string;
  details: string;
}

export interface EstimatorQuotePayload {
  categoryLabel: string;
  goodsValueFormatted: string;
  volumeCbm: number;
  modeLabel: string;
  estimatedTotalFormatted: string;
  transitDays: string;
}

export interface TripReservationPayload {
  name: string;
  city: string;
  phone: string;
  season: string;
  industry: string;
  travelers: string;
  notes: string;
}

export function buildWhatsAppUrl(message: string): string {
  const cleaned = message.trim();
  return `https://wa.me/${IMPORTNOW_WHATSAPP_NUMBER}?text=${encodeURIComponent(cleaned)}`;
}

export function buildSourcingQuoteUrl(payload: SourcingQuotePayload): string {
  const lines = [
    'Hi ImportNow team, I would like a free sourcing quote:',
    '',
    `Name: ${payload.name.trim()}`,
    `City: ${payload.city.trim()}`,
    `Category: ${payload.category}`,
    `Approx. Quantity: ${payload.quantity.trim() || 'Not specified'}`,
    `Budget: ${payload.budget}`,
    payload.details.trim() ? `Product Details: ${payload.details.trim()}` : '',
  ].filter((line, idx) => idx < 2 || line !== '');

  return buildWhatsAppUrl(lines.join('\n'));
}

export function buildEstimatorQuoteUrl(payload: EstimatorQuotePayload): string {
  const lines = [
    'Hi ImportNow team, please lock an exact landed cost quote for this shipment:',
    '',
    `Category: ${payload.categoryLabel}`,
    `Goods Value (FOB): ${payload.goodsValueFormatted}`,
    `Volume: ${payload.volumeCbm} CBM`,
    `Shipping Mode: ${payload.modeLabel} (${payload.transitDays})`,
    `Estimated Landed Total: ${payload.estimatedTotalFormatted}`,
  ];
  return buildWhatsAppUrl(lines.join('\n'));
}

export function buildTripReservationUrl(payload: TripReservationPayload): string {
  const lines = [
    'Hi ImportNow team, I want to reserve a seat for the China Business Trip:',
    '',
    `Name: ${payload.name.trim()}`,
    `City: ${payload.city.trim()}`,
    `Phone: ${payload.phone.trim()}`,
    `Departure Batch: ${payload.season}`,
    `Target Industry / Markets: ${payload.industry}`,
    `Travelers: ${payload.travelers}`,
    payload.notes.trim() ? `Notes: ${payload.notes.trim()}` : '',
  ].filter((line, idx) => idx < 2 || line !== '');

  return buildWhatsAppUrl(lines.join('\n'));
}
