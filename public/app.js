const form = document.getElementById('taxForm');
const errorEl = document.getElementById('error');

const fields = {
  taxableIncome: document.getElementById('taxableIncome'),
  taxBeforeCredits: document.getElementById('taxBeforeCredits'),
  taxOwed: document.getElementById('taxOwed'),
  effectiveTaxRate: document.getElementById('effectiveTaxRate')
};

async function calculateTax(event) {
  if (event) {
    event.preventDefault();
  }

  errorEl.hidden = true;

  const payload = {
    income: document.getElementById('income').value,
    status: document.getElementById('status').value,
    deductions: document.getElementById('deductions').value,
    credits: document.getElementById('credits').value
  };

  const response = await fetch('/api/calculate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || 'Unable to calculate tax.');
  }

  fields.taxableIncome.textContent = data.display.taxableIncome;
  fields.taxBeforeCredits.textContent = data.display.taxBeforeCredits;
  fields.taxOwed.textContent = data.display.taxOwed;
  fields.effectiveTaxRate.textContent = `${data.effectiveTaxRate.toFixed(2)}%`;
}

form.addEventListener('submit', async (event) => {
  try {
    await calculateTax(event);
  } catch (error) {
    errorEl.textContent = error.message;
    errorEl.hidden = false;
  }
});

calculateTax().catch((error) => {
  errorEl.textContent = error.message;
  errorEl.hidden = false;
});
