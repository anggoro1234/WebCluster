import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const PropertyEngine = require('../../script.js');

test('formatRupiah formats Indonesian currency accurately', () => {
  assert.equal(PropertyEngine.formatRupiah(0), 'Rp 0');
  assert.equal(PropertyEngine.formatRupiah(1850000), 'Rp 1.850.000');
  assert.equal(PropertyEngine.formatRupiah(16850000), 'Rp 16.850.000');
  assert.equal(PropertyEngine.formatRupiah(-500), 'Rp 0');
});

test('calculateCostBreakdown computes exact Rp 16.850.000 all-in and flexible monthly upgrade installments', () => {
  const pricing = {
    booking_fee: 1850000,
    dp_amount: 0,
    quality_upgrade_fee: 15000000,
    installment_max_months: 6,
  };

  const fiveMonths = PropertyEngine.calculateCostBreakdown(pricing, 5);
  assert.equal(fiveMonths.totalAllIn, 16850000);
  assert.equal(fiveMonths.months, 5);
  assert.equal(fiveMonths.monthlyUpgradeInstallment, 3000000);

  const clampedMax = PropertyEngine.calculateCostBreakdown(pricing, 12);
  assert.equal(clampedMax.months, 6);
  assert.equal(clampedMax.monthlyUpgradeInstallment, 2500000);
});

test('calculateKprMonthly produces realistic FLPP 5% flat monthly installments', () => {
  const m15 = PropertyEngine.calculateKprMonthly(185000000, 5, 15);
  const m20 = PropertyEngine.calculateKprMonthly(185000000, 5, 20);
  const m10 = PropertyEngine.calculateKprMonthly(185000000, 5, 10);

  assert.ok(m10 > m15 && m15 > m20, 'Longer tenor must produce lower monthly payment');
  assert.ok(m15 >= 1400000 && m15 <= 1550000, `Expected ~1.46M/mo for 15yr, got ${m15}`);
  assert.ok(m20 >= 1150000 && m20 <= 1300000, `Expected ~1.22M/mo for 20yr, got ${m20}`);
});

test('evaluateKprReadiness classifies qualified, SLIK review, and custom consultation buyers', () => {
  const qualified = PropertyEngine.evaluateKprReadiness({
    income: '4_to_6',
    first_home: 'yes_first',
    ktp_status: 'ready_clean',
    buyer_name: 'Rizky Pratama',
  });
  assert.equal(qualified.tier, 'qualified');
  assert.ok(qualified.title.includes('Rizky Pratama'));

  const review = PropertyEngine.evaluateKprReadiness({
    income: '6_to_8',
    first_home: 'married_check',
    ktp_status: 'need_guidance',
    buyer_name: 'Siti Aminah',
  });
  assert.equal(review.tier, 'review_slik');

  const custom = PropertyEngine.evaluateKprReadiness({
    income: 'above_8',
    first_home: 'already_owned',
    ktp_status: 'ready_clean',
    buyer_name: 'Andi',
  });
  assert.equal(custom.tier, 'custom_consultation');
});

test('buildWhatsAppUrl encodes buyer context, selected unit, and installment terms safely', () => {
  const url = PropertyEngine.buildWhatsAppUrl({
    whatsappNumber: '+62 812-8899-4422',
    projectName: 'PERUMAHAN SUBSIDI BUMI INDAH LESTARI 2',
    houseName: 'Tipe 30/60 Subsidi Siap Huni',
    unitLabel: 'Blok A No. A-02',
    upgradeMonths: 5,
    tenorYears: 20,
    buyerName: 'Budi Santoso',
    quizSummary: 'Lolos KPR Subsidi',
  });

  assert.ok(url.startsWith('https://wa.me/6281288994422?text='));
  const decoded = decodeURIComponent(url.split('?text=')[1]);
  assert.ok(decoded.includes('Blok A No. A-02'));
  assert.ok(decoded.includes('5x sebelum Akad Kredit'));
  assert.ok(decoded.includes('20 Tahun'));
  assert.ok(decoded.includes('Budi Santoso'));
});

test('summarizeUnits counts unit statuses and extracts unique block list', () => {
  const summary = PropertyEngine.summarizeUnits([
    { block: 'Blok A', status: 'Available' },
    { block: 'Blok A', status: 'Booked' },
    { block: 'Blok B', status: 'Sold' },
    { block: 'Blok C', status: 'Available' },
  ]);

  assert.equal(summary.counts.Available, 2);
  assert.equal(summary.counts.Booked, 1);
  assert.equal(summary.counts.Sold, 1);
  assert.deepEqual(summary.blocks, ['Blok A', 'Blok B', 'Blok C']);
});
