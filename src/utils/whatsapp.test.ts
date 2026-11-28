import test from 'node:test';
import assert from 'node:assert/strict';
import {
  IMPORTNOW_WHATSAPP_NUMBER,
  buildSourcingQuoteUrl,
  buildEstimatorQuoteUrl,
  buildTripReservationUrl,
} from './whatsapp';

test('buildSourcingQuoteUrl encodes all fields to the ImportNow WhatsApp number', () => {
  const url = buildSourcingQuoteUrl({
    name: 'Ramesh Reddy',
    city: 'Hyderabad',
    category: 'Furniture & interiors',
    quantity: '1 x 40ft container',
    budget: '₹15–50 lakhs',
    details: 'Villa sofas and marble dining tables from Foshan',
  });

  assert.ok(url.startsWith(`https://wa.me/${IMPORTNOW_WHATSAPP_NUMBER}?text=`));
  const decoded = decodeURIComponent(url.split('?text=')[1]);
  assert.ok(decoded.includes('Name: Ramesh Reddy'));
  assert.ok(decoded.includes('City: Hyderabad'));
  assert.ok(decoded.includes('Category: Furniture & interiors'));
  assert.ok(decoded.includes('Villa sofas'));
});

test('buildEstimatorQuoteUrl includes landed total and shipping mode', () => {
  const url = buildEstimatorQuoteUrl({
    categoryLabel: 'EV & automotive',
    goodsValueFormatted: '₹12,00,000',
    volumeCbm: 18,
    modeLabel: '20ft Full Container (FCL)',
    estimatedTotalFormatted: '₹18,45,000',
    transitDays: '24–30 days',
  });

  const decoded = decodeURIComponent(url.split('?text=')[1]);
  assert.ok(decoded.includes('Category: EV & automotive'));
  assert.ok(decoded.includes('Volume: 18 CBM'));
  assert.ok(decoded.includes('Estimated Landed Total: ₹18,45,000'));
});

test('buildTripReservationUrl formats departure batch and traveler count', () => {
  const url = buildTripReservationUrl({
    name: 'Ananya Rao',
    city: 'Bengaluru',
    phone: '+91 98450 11223',
    season: 'Spring (April–May)',
    industry: 'Lighting & Interiors',
    travelers: '2 people',
    notes: 'Interested in Guzhen and Foshan factories',
  });

  const decoded = decodeURIComponent(url.split('?text=')[1]);
  assert.ok(decoded.includes('Departure Batch: Spring (April–May)'));
  assert.ok(decoded.includes('Travelers: 2 people'));
});
