const form = document.getElementById('taxForm');
const errorEl = document.getElementById('error');

const fields = {
  taxableIncome: document.getElementById('taxableIncome'),
  taxBeforeCredits: document.getElementById('taxBeforeCredits'),
  taxOwed: document.getElementById('taxOwed'),
  effectiveTaxRate: document.getElementById('effectiveTaxRate')
};

function renderResult(result) {
  fields.taxableIncome.textContent = TaxCalculator.formatCurrency(result.taxableIncome);
  fields.taxBeforeCredits.textContent = TaxCalculator.formatCurrency(result.taxBeforeCredits);
  fields.taxOwed.textContent = TaxCalculator.formatCurrency(result.taxOwed);
  fields.effectiveTaxRate.textContent = `${result.effectiveTaxRate.toFixed(2)}%`;
}

function calculateFromForm(event) {
  if (event) {
    event.preventDefault();
  }

  errorEl.hidden = true;

  try {
    const result = TaxCalculator.calculateTax({
      income: document.getElementById('income').value,
      status: document.getElementById('status').value,
      deductions: document.getElementById('deductions').value,
      credits: document.getElementById('credits').value
    });

    renderResult(result);
  } catch (error) {
    errorEl.textContent = error.message;
    errorEl.hidden = false;
  }
}

form.addEventListener('submit', calculateFromForm);
calculateFromForm();
