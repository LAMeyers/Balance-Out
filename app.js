// Initialize transactions from localStorage or empty array
let transactions = JSON.parse(localStorage.getItem('transactions')) || [];

// DOM elements
const balanceEl = document.getElementById('balance');
const incomeEl = document.getElementById('income');
const expenseEl = document.getElementById('expense');
const transactionListEl = document.getElementById('transaction-list');
const form = document.getElementById('transaction-form');
const descriptionInput = document.getElementById('description');
const amountInput = document.getElementById('amount');
const typeInput = document.getElementById('type');

// Update UI with transactions
function updateUI() {
  // Calculate totals
  const income = transactions
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);
  const expense = transactions
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);
  const balance = income - expense;

  // Update DOM
  balanceEl.textContent = balance.toFixed(2);
  incomeEl.textContent = income.toFixed(2);
  expenseEl.textContent = expense.toFixed(2);

  // Render transaction list. textContent keeps descriptions as plain text,
  // so typed HTML is shown as-is instead of being run by the browser.
  transactionListEl.replaceChildren(
    ...transactions.map(t => {
      const li = document.createElement('li');
      li.className = t.type === 'expense' ? 'expense' : 'income';
      li.textContent = `${t.description}: $${t.amount.toFixed(2)} (${t.type})`;
      return li;
    })
  );

  // Save to localStorage
  localStorage.setItem('transactions', JSON.stringify(transactions));
}

// Add new transaction
function addTransaction(e) {
  e.preventDefault();
  
  const transaction = {
    id: Date.now(), // Simple unique ID
    description: descriptionInput.value,
    amount: parseFloat(amountInput.value),
    type: typeInput.value
  };

  if (transaction.description.trim() && transaction.amount > 0) {
    transactions.push(transaction);
    updateUI();
    form.reset(); // Clear form
  } else {
    alert('Please enter valid description and amount.');
  }
}

// Event listeners
form.addEventListener('submit', addTransaction);

// Initial render
updateUI();