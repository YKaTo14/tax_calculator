const test = require('node:test');
const assert = require('node:assert/strict');
const {
  calculateTax,
  normalizeStatus,
  roundToCents
} = require('../src/taxCalculator');

test('normalizeStatus accepts common aliases', () => {
  assert.equal(normalizeStatus('single'), 'single');
  assert.equal(normalizeStatus('joint'), 'married');
  assert.equal(normalizeStatus('Head of Household'), 'headOfHousehold');
});

test('roundToCents rounds values consistently', () => {
  assert.equal(roundToCents(12.345), 12.35);
  assert.equal(roundToCents(12.344), 12.34);
});

test('calculateTax returns zero tax when deductions fully offset income', () => {
  const result = calculateTax({
    income: 10000,
    deductions: 12000,
    credits: 500,
    status: 'single'
  });

  assert.equal(result.taxableIncome, 0);
  assert.equal(result.taxBeforeCredits, 0);
  assert.equal(result.taxOwed, 0);
});

test('calculateTax applies progressive tax brackets for single filer', () => {
  const result = calculateTax({
    income: 50000,
    deductions: 13000,
    credits: 500,
    status: 'single'
  });

  assert.equal(result.taxableIncome, 37000);
  assert.equal(result.taxBeforeCredits, 4220);
  assert.equal(result.taxOwed, 3720);
});

test('calculateTax supports married filing jointly status', () => {
  const result = calculateTax({
    income: 120000,
    deductions: 24000,
    credits: 1000,
    status: 'married'
  });

  assert.equal(result.status, 'married');
  assert.equal(result.taxableIncome, 96000);
  assert.equal(result.taxBeforeCredits, 11735);
  assert.equal(result.taxOwed, 10735);
});
