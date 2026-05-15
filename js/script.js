let transactions = JSON.parse(localStorage.getItem('transactions')) || [];
const form = document.getElementById('transaction-form');
let myChart;


const themeToggle = document.getElementById('theme-toggle');
if (themeToggle) {
    themeToggle.addEventListener('click', () => {
        document.body.classList.toggle('dark-theme');
        themeToggle.innerText = document.body.classList.contains('dark-theme') ? '☀️ Light Mode' : '🌙 Dark Mode';
    });
}


const sortSelect = document.getElementById('sort-options');
if (sortSelect) {
    sortSelect.addEventListener('change', (e) => {
        const val = e.target.value;
        if (val === 'amount') transactions.sort((a, b) => b.amount - a.amount);
        if (val === 'category') transactions.sort((a, b) => a.category.localeCompare(b.category));
        updateUI();
    });
}

function updateUI() {
    const list = document.getElementById('transaction-list');
    const balanceDisplay = document.getElementById('total-balance');
    if (!list || !balanceDisplay) return;

    list.innerHTML = '';
    let total = 0;
    const totalsByCategory = {};

    transactions.forEach((t, index) => {
        const amountNum = parseFloat(t.amount);
        total += amountNum;
        totalsByCategory[t.category] = (totalsByCategory[t.category] || 0) + amountNum;

        const div = document.createElement('div');
        div.className = 'transaction-item';
        div.innerHTML = `
            <div><strong>${t.name}</strong><br><small>${t.category}</small></div>
            <div>
                <span>$${amountNum.toFixed(2)}</span>
                <button class="delete-btn" onclick="deleteItem(${index})">X</button>
            </div>
        `;
        list.appendChild(div);
    });

    balanceDisplay.innerText = `$${total.toFixed(2)}`;
    localStorage.setItem('transactions', JSON.stringify(transactions));
    updateChart(totalsByCategory);
}


if (form) {
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const nameEl = document.getElementById('item-name');
        const amountEl = document.getElementById('amount');
        const selectCatEl = document.getElementById('category');
        const customCatEl = document.getElementById('custom-category');

        if (!nameEl || !amountEl || !selectCatEl) return;

        const category = (customCatEl && customCatEl.value.trim() !== "") 
            ? customCatEl.value.trim() 
            : selectCatEl.value;

        if (nameEl.value && amountEl.value) {
           
            transactions.push({
                name: nameEl.value,
                amount: parseFloat(amountEl.value),
                category: category
            });
            form.reset();
            updateUI();
        }
    });
}

window.deleteItem = function(index) {
    transactions.splice(index, 1);
    updateUI();
};

function updateChart(data) {
    const canvas = document.getElementById('expense-chart');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (myChart) myChart.destroy();
    myChart = new Chart(ctx, {
        type: 'pie',
        data: {
            labels: Object.keys(data),
            datasets: [{
                data: Object.values(data),
                backgroundColor: ['#ff66c4', '#5ce1e6', '#ffde59', '#4cc9f0', '#9b59b6'],
                borderColor: '#222',
                borderWidth: 2
            }]
        }
    });
}

updateUI();