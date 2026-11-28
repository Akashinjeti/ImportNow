import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateLandedCost, formatInr } from './costEstimator';

test('calculates LCL furniture landed cost with BCD, SWS, and IGST accurately', () => {
  const result = calculateLandedCost({
    category: 'furniture',
    goodsValueInr: 500_000,
    volumeCbm: 6,
    mode: 'lcl',
  });

  // Freight = 6 * 13500 + 8500 = 89500
  assert.equal(result.freightInr, 89_500);
  // Insurance = 500000 * 0.01125 = 5625
  assert.equal(result.insuranceInr, 5_625);
  assert.equal(result.cifValueInr, 595_125);
  // BCD = 25% of CIF = 148781
  assert.equal(result.basicDutyInr, 148_781);
  // SWS = 10% of BCD = 14878
  assert.equal(result.socialWelfareSurchargeInr, 14_878);
  assert.equal(result.totalDutyAndIgstInr, result.basicDutyInr + result.socialWelfareSurchargeInr + result.igstInr);
  assert.ok(result.totalLandedCostInr > result.goodsValueInr);
  assert.equal(result.transitDays, '28–35 days');
  assert.equal(result.recommendedModeNote, null);
});

test('recommends 20ft FCL when LCL volume is 15 CBM or higher', () => {
  const result = calculateLandedCost({
    category: 'supermarket',
    goodsValueInr: 800_000,
    volumeCbm: 16,
    mode: 'lcl',
  });

  assert.ok(result.recommendedModeNote && result.recommendedModeNote.includes('20ft FCL'));
});

test('machinery carries lower basic customs duty than furniture for same CIF', () => {
  const machinery = calculateLandedCost({
    category: 'machinery',
    goodsValueInr: 1_000_000,
    volumeCbm: 20,
    mode: 'fcl-20',
  });
  const furniture = calculateLandedCost({
    category: 'furniture',
    goodsValueInr: 1_000_000,
    volumeCbm: 20,
    mode: 'fcl-20',
  });

  assert.ok(machinery.basicDutyInr < furniture.basicDutyInr);
  assert.ok(machinery.totalLandedCostInr < furniture.totalLandedCostInr);
});

test('formats INR values using Indian numbering system', () => {
  assert.equal(formatInr(45000), '₹45,000');
  assert.equal(formatInr(1250000), '₹12,50,000');
});
