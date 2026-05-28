(function (global) {
  const TAX_BRACKETS = {
    single: [
      { limit: 11000, rate: 0.1 },
      { limit: 44725, rate: 0.12 },
      { limit: 95375, rate: 0.22 },
      { limit: 182100, rate: 0.24 },
      { limit: 231250, rate: 0.32 },
      { limit: 578125, rate: 0.35 },
      { limit: Infinity, rate: 0.37 }
    ],
    married: [
      { limit: 22000, rate: 0.1 },
      { limit: 89450, rate: 0.12 },
      { limit: 190750, rate: 0.22 },
      { limit: 364200, rate: 0.24 },
      { limit: 462500, rate: 0.32 },
      { limit: 693750, rate: 0.35 },
      { limit: Infinity, rate: 0.37 }
    ],
    headOfHousehold: [
      { limit: 15700, rate: 0.1 },
      { limit: 59850, rate: 0.12 },
      { limit: 95350, rate: 0.22 },
      { limit: 182100, rate: 0.24 },
      { limit: 231250, rate: 0.32 },
      { limit: 578100, rate: 0.35 },
      { limit: Infinity, rate: 0.37 }
    ]
  };

  const STATUS_ALIASES = {
    single: 'single',
    unmarried: 'single',
    married: 'married',
    joint: 'married',
    jointly: 'married',
    headofhousehold: 'headOfHousehold',
    'head-of-household': 'headOfHousehold',
    'head of household': 'headOfHousehold'
  };

  function roundToCents(value) {
    return Math.round((value + Number.EPSILON) * 100) / 100;
  }

  function normalizeNumber(value, fieldName) {
    const numericValue = Number(value);
    if (!Number.isFinite(numericValue)) {
      throw new Error(`${fieldName} must be a valid number.`);
    }
    if (numericValue < 0) {
      throw new Error(`${fieldName} must be greater than or equal to 0.`);
    }
    return numericValue;
  }

  function normalizeStatus(status) {
    const key = String(status ?? '').trim().toLowerCase();
    const normalized = STATUS_ALIASES[key];
    if (!normalized) {
      throw new Error('status must be single, married, or headOfHousehold.');
    }
    return normalized;
  }

  function calculateProgressiveTax(taxableIncome, brackets) {
    let remainingIncome = taxableIncome;
    let previousLimit = 0;
    let tax = 0;

    for (const bracket of brackets) {
      const incomeInBracket = Math.min(remainingIncome, bracket.limit - previousLimit);
      if (incomeInBracket > 0) {
        tax += incomeInBracket * bracket.rate;
        remainingIncome -= incomeInBracket;
      }
      previousLimit = bracket.limit;
      if (remainingIncome <= 0) {
        break;
      }
    }

    return tax;
  }

  function formatCurrency(value) {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 2
    }).format(value);
  }

  function calculateTax(options) {
    const annualIncome = normalizeNumber(options.income, 'income');
    const deductionAmount = normalizeNumber(options.deductions ?? 0, 'deductions');
    const creditAmount = normalizeNumber(options.credits ?? 0, 'credits');
    const filingStatus = normalizeStatus(options.status ?? 'single');
    const taxableIncome = Math.max(0, annualIncome - deductionAmount);
    const taxBeforeCredits = calculateProgressiveTax(taxableIncome, TAX_BRACKETS[filingStatus]);
    const taxOwed = Math.max(0, taxBeforeCredits - creditAmount);

    return {
      status: filingStatus,
      income: roundToCents(annualIncome),
      deductions: roundToCents(deductionAmount),
      credits: roundToCents(creditAmount),
      taxableIncome: roundToCents(taxableIncome),
      taxBeforeCredits: roundToCents(taxBeforeCredits),
      taxOwed: roundToCents(taxOwed),
      effectiveTaxRate: taxableIncome > 0 ? roundToCents((taxOwed / taxableIncome) * 100) : 0
    };
  }

  global.TaxCalculator = {
    TAX_BRACKETS,
    calculateTax,
    formatCurrency,
    normalizeStatus,
    roundToCents
  };
})(window);
