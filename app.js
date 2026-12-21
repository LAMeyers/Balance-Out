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
const necessityInput = document.getElementById('necessity');
const necessaryEl = document.getElementById('necessary');
const unnecessaryEl = document.getElementById('unnecessary');

// Necessary/unnecessary only applies to expenses, so only show it for those
function updateNecessityVisibility() {
  necessityInput.hidden = typeInput.value !== 'expense';
}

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
  const necessary = transactions
    .filter(t => t.type === 'expense' && t.necessity === 'necessary')
    .reduce((sum, t) => sum + t.amount, 0);
  const unnecessary = transactions
    .filter(t => t.type === 'expense' && t.necessity === 'unnecessary')
    .reduce((sum, t) => sum + t.amount, 0);

  // Update DOM
  balanceEl.textContent = balance.toFixed(2);
  incomeEl.textContent = income.toFixed(2);
  expenseEl.textContent = expense.toFixed(2);
  necessaryEl.textContent = necessary.toFixed(2);
  unnecessaryEl.textContent = unnecessary.toFixed(2);

  // Render transaction list. textContent keeps descriptions as plain text,
  // so typed HTML is shown as-is instead of being run by the browser.
  transactionListEl.replaceChildren(
    ...transactions.map(t => {
      const li = document.createElement('li');
      li.className = t.type === 'expense' ? 'expense' : 'income';

      const text = document.createElement('span');
      text.textContent = `${t.description}: $${t.amount.toFixed(2)} (${t.type})`;

      // Expenses added before tags existed have no necessity, so show no tag
      if (t.type === 'expense' && t.necessity) {
        const tag = document.createElement('span');
        tag.className = `tag ${t.necessity}`;
        tag.textContent = t.necessity === 'necessary' ? 'Necessary' : 'Unnecessary';
        text.append(' ', tag);
      }

      const deleteBtn = document.createElement('button');
      deleteBtn.type = 'button';
      deleteBtn.className = 'delete-btn';
      deleteBtn.textContent = 'Delete';
      deleteBtn.setAttribute('aria-label', `Delete ${t.description}`);
      deleteBtn.addEventListener('click', () => deleteTransaction(t.id));

      li.append(text, deleteBtn);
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
  if (transaction.type === 'expense') {
    transaction.necessity = necessityInput.value;
  }

  if (transaction.description.trim() && transaction.amount > 0) {
    transactions.push(transaction);
    updateUI();
    form.reset(); // Clear form
    updateNecessityVisibility();
  } else {
    alert('Please enter valid description and amount.');
  }
}

// Remove one transaction, after the user confirms
function deleteTransaction(id) {
  const transaction = transactions.find(t => t.id === id);
  if (!transaction) return;
  if (!confirm(`Delete "${transaction.description}"?`)) return;
  transactions = transactions.filter(t => t.id !== id);
  updateUI();
}

// Event listeners
form.addEventListener('submit', addTransaction);
typeInput.addEventListener('change', updateNecessityVisibility);

// Initial render
updateNecessityVisibility();
updateUI();