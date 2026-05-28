describe('TaxCalculator', () => {
  it('normalizes single status', () => {
    expect(TaxCalculator.normalizeStatus('single')).toBe('single');
  });

  it('normalizes married alias', () => {
    expect(TaxCalculator.normalizeStatus('joint')).toBe('married');
  });

  it('normalizes head of household alias', () => {
    expect(TaxCalculator.normalizeStatus('Head of Household')).toBe('headOfHousehold');
  });

  it('rounds cents consistently', () => {
    expect(TaxCalculator.roundToCents(12.345)).toBe(12.35);
  });

  it('calculates zero tax when deductions offset income', () => {
    const result = TaxCalculator.calculateTax({
      income: 10000,
      deductions: 12000,
      credits: 500,
      status: 'single'
    });

    expect(result.taxableIncome).toBe(0);
    expect(result.taxBeforeCredits).toBe(0);
    expect(result.taxOwed).toBe(0);
  });

  it('calculates single filer tax correctly', () => {
    const result = TaxCalculator.calculateTax({
      income: 50000,
      deductions: 13000,
      credits: 500,
      status: 'single'
    });

    expect(result.taxableIncome).toBe(37000);
    expect(result.taxBeforeCredits).toBe(4220);
    expect(result.taxOwed).toBe(3720);
  });

  it('calculates married filer tax correctly', () => {
    const result = TaxCalculator.calculateTax({
      income: 120000,
      deductions: 24000,
      credits: 1000,
      status: 'married'
    });

    expect(result.status).toBe('married');
    expect(result.taxableIncome).toBe(96000);
    expect(result.taxBeforeCredits).toBe(11735);
    expect(result.taxOwed).toBe(10735);
  });
});
