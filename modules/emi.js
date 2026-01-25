import { StorageService } from '../services/storage.js';

let loans = [];
let monthlyIncome = 0; // Cached
let myChart = null;

export function render(container) {
    container.innerHTML = `
        <div class="w-full max-w-6xl space-y-6 mx-auto">
            <!-- Header -->
            <div class="flex flex-col md:flex-row justify-between items-center text-gray-800 mb-2">
                <div>
                    <h1 class="text-3xl font-bold text-indigo-900">EMI Portfolio</h1>
                    <p class="text-indigo-600 text-sm">Manage multiple loans in one view</p>
                </div>
                <div class="mt-4 md:mt-0 bg-white px-4 py-2 rounded-full shadow-sm text-sm font-medium text-indigo-600 border border-indigo-100">
                    <span id="loanCountBadge">0</span> Active Loans
                </div>
            </div>

            <div class="flex flex-col lg:flex-row gap-6">
                <!-- LEFT COLUMN: Add New Loan Form -->
                <div class="w-full lg:w-5/12">
                    <div class="glass-panel rounded-3xl shadow-xl overflow-hidden h-full flex flex-col bg-white">
                        <div class="p-6 border-b border-gray-100 bg-indigo-50/50">
                            <h2 class="font-semibold text-indigo-900 flex items-center gap-2">
                                <svg class="w-5 h-5 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"></path></svg>
                                Add New Loan
                            </h2>
                        </div>
                        
                        <div class="p-6 space-y-6 flex-grow">
                            <!-- Loan Name -->
                            <div>
                                <label class="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Loan Name</label>
                                <input type="text" id="loanName" placeholder="e.g. Home Loan" class="w-full px-4 py-2 bg-indigo-50/30 border border-indigo-100 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none transition-all placeholder-indigo-300 text-indigo-900">
                            </div>

                            <!-- Amount -->
                            <div>
                                <div class="flex justify-between items-end mb-2">
                                    <label class="text-xs font-semibold text-gray-500 uppercase tracking-wide">Amount</label>
                                    <div class="relative">
                                        <span class="absolute left-2 top-1/2 transform -translate-y-1/2 text-gray-400 text-sm">₹</span>
                                        <input type="number" id="amountInput" value="500000" class="w-28 pl-6 py-1 text-right text-sm font-bold text-gray-700 bg-transparent border-b border-gray-300 focus:border-indigo-500 focus:outline-none transition-all">
                                    </div>
                                </div>
                                <input type="range" id="amountRange" min="10000" max="10000000" step="5000" value="500000" class="w-full text-indigo-600">
                            </div>

                            <!-- Interest Rate -->
                            <div>
                                <div class="flex justify-between items-end mb-2">
                                    <label class="text-xs font-semibold text-gray-500 uppercase tracking-wide">Interest (%)</label>
                                    <input type="number" id="rateInput" value="8.5" step="0.1" class="w-20 py-1 text-right text-sm font-bold text-gray-700 bg-transparent border-b border-gray-300 focus:border-indigo-500 focus:outline-none transition-all">
                                </div>
                                <input type="range" id="rateRange" min="1" max="30" step="0.1" value="8.5" class="w-full">
                            </div>

                            <!-- Tenure -->
                            <div>
                                <div class="flex justify-between items-end mb-2">
                                    <label class="text-xs font-semibold text-gray-500 uppercase tracking-wide">Tenure (Years)</label>
                                    <input type="number" id="tenureInput" value="5" class="w-20 py-1 text-right text-sm font-bold text-gray-700 bg-transparent border-b border-gray-300 focus:border-indigo-500 focus:outline-none transition-all">
                                </div>
                                <input type="range" id="tenureRange" min="1" max="30" step="1" value="5" class="w-full">
                            </div>

                            <!-- Preview Current Entry -->
                            <div class="bg-indigo-50 rounded-xl p-4 flex justify-between items-center mt-4 border border-indigo-100">
                                <div>
                                    <p class="text-xs text-indigo-500 font-semibold uppercase">Current EMI</p>
                                    <p class="text-lg font-bold text-indigo-700" id="previewEMI">₹0</p>
                                </div>
                                <button id="addLoanBtn" class="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2 rounded-lg font-medium text-sm shadow-md transition-all transform active:scale-95">
                                    Add Loan
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- RIGHT COLUMN: Dashboard & Summary -->
                <div class="w-full lg:w-7/12 flex flex-col gap-6">
                    
                    <!-- Summary Cards -->
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <!-- Total EMI Card -->
                        <div class="bg-gradient-to-br from-indigo-600 to-purple-700 rounded-3xl p-6 text-white shadow-lg relative overflow-hidden">
                            <div class="absolute top-0 right-0 -mt-4 -mr-4 w-24 h-24 bg-white opacity-10 rounded-full blur-xl"></div>
                            <p class="text-indigo-200 text-xs font-bold uppercase tracking-wider mb-1">Total Monthly EMI</p>
                            <h2 class="text-3xl lg:text-4xl font-bold mb-4" id="totalMonthlyEMI">₹0</h2>
                            <div class="flex gap-4 text-sm opacity-90 border-t border-white/20 pt-4">
                                <div>
                                    <span class="block text-xs opacity-70">Total Principal</span>
                                    <span class="font-semibold" id="totalPrincipal">₹0</span>
                                </div>
                                <div class="w-px bg-white opacity-20"></div>
                                <div>
                                    <span class="block text-xs opacity-70">Total Interest</span>
                                    <span class="font-semibold" id="totalInterest">₹0</span>
                                </div>
                            </div>
                        </div>

                        <!-- Chart Card -->
                        <div class="bg-white rounded-3xl p-4 shadow-lg border border-gray-100 flex flex-col justify-center items-center relative">
                            <h3 class="absolute top-4 left-6 text-xs font-bold text-gray-400 uppercase">Portfolio Breakdown</h3>
                            <div class="h-40 w-full flex justify-center mt-4">
                                <canvas id="portfolioChart"></canvas>
                            </div>
                        </div>
                    </div>

                    <!-- Active Loans List -->
                    <div class="glass-panel rounded-3xl flex-grow overflow-hidden flex flex-col bg-white/80 shadow-lg min-h-[300px]">
                        <div class="p-5 border-b border-gray-100 flex justify-between items-center bg-indigo-50/50">
                            <h3 class="font-bold text-gray-700">Your Loans</h3>
                            <button id="clearAllBtn" class="text-xs text-red-400 hover:text-red-600 hover:underline">Clear All</button>
                        </div>
                        <div id="loanListContainer" class="p-4 space-y-3 overflow-y-auto custom-scroll flex-grow">
                            <!-- Empty State -->
                            <div id="emptyState" class="h-full flex flex-col items-center justify-center text-gray-400 py-10">
                                <svg class="w-12 h-12 mb-3 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"></path></svg>
                                <p>No loans added yet.</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            
            <div id="toast" class="fixed bottom-4 right-4 bg-gray-800 text-white px-4 py-2 rounded-lg shadow-lg transform translate-y-20 transition-transform duration-300 z-50">
                Saved to cloud
            </div>
        </div>
    `;
}

export async function init() {
    // 1. Restore State & Interconnect
    const [emiData, incData] = await Promise.all([
        StorageService.load('emi') || [],
        StorageService.load('income') || []
    ]);
    loans = emiData;
    monthlyIncome = incData.reduce((sum, item) => sum + item.amount, 0);

    // 2. Init Chart
    initChart();

    // 3. Bind UI
    const amountInput = document.getElementById('amountInput');
    const amountRange = document.getElementById('amountRange');
    const rateInput = document.getElementById('rateInput');
    const rateRange = document.getElementById('rateRange');
    const tenureInput = document.getElementById('tenureInput');
    const tenureRange = document.getElementById('tenureRange');

    setupSync(amountInput, amountRange);
    setupSync(rateInput, rateRange);
    setupSync(tenureInput, tenureRange);

    // Preview listeners
    [amountInput, rateInput, tenureInput].forEach(el => {
        el.addEventListener('input', updatePreview);
    });

    document.getElementById('addLoanBtn').addEventListener('click', addLoan);
    document.getElementById('clearAllBtn').addEventListener('click', clearAll);

    // Initial Render
    updatePreview();
    renderLoans();
    updateDashboard();
}

// --- Logic ---

function showToast(msg) {
    const toast = document.getElementById('toast');
    if (toast) {
        toast.innerText = msg;
        toast.classList.remove('translate-y-20');
        setTimeout(() => toast.classList.add('translate-y-20'), 2000);
    }
}

async function save() {
    await StorageService.save('emi', loans);
    showToast('Saved');
}

function initChart() {
    const ctx = document.getElementById('portfolioChart').getContext('2d');

    // Destroy previous instance if re-initializing on same canvas (though we usually clear DOM)
    if (Chart.getChart("portfolioChart")) {
        Chart.getChart("portfolioChart").destroy();
    }

    myChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ['Principal', 'Interest'],
            datasets: [{
                data: [1, 0],
                backgroundColor: ['#4F46E5', '#A5B4FC'],
                borderWidth: 0,
                hoverOffset: 4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            cutout: '70%',
            plugins: {
                legend: { position: 'right', labels: { boxWidth: 12, font: { family: "'Inter', sans-serif", size: 10 } } },
                tooltip: {
                    callbacks: {
                        label: function (context) {
                            return ' ' + formatCurrency(context.parsed);
                        }
                    }
                }
            }
        }
    });
}

function calculateEMI(p, r, n_years) {
    let n_months = n_years * 12;
    let r_monthly = (r / 12) / 100;

    if (r === 0) return p / n_months;

    let emi = p * r_monthly * Math.pow(1 + r_monthly, n_months) / (Math.pow(1 + r_monthly, n_months) - 1);
    return emi;
}

function updatePreview() {
    const p = parseFloat(document.getElementById('amountInput').value) || 0;
    const r = parseFloat(document.getElementById('rateInput').value) || 0;
    const n = parseFloat(document.getElementById('tenureInput').value) || 0;

    if (p > 0 && n > 0) {
        const emi = calculateEMI(p, r, n);
        document.getElementById('previewEMI').innerText = formatCurrency(emi);
    } else {
        document.getElementById('previewEMI').innerText = "₹0";
    }
}

function addLoan() {
    const loanNameInput = document.getElementById('loanName');
    const amountInput = document.getElementById('amountInput');
    const rateInput = document.getElementById('rateInput');
    const tenureInput = document.getElementById('tenureInput');

    const name = loanNameInput.value.trim() || `Loan ${loans.length + 1}`;
    const p = parseFloat(amountInput.value);
    const r = parseFloat(rateInput.value);
    const n = parseFloat(tenureInput.value);

    if (!p || !n) return;

    const emi = calculateEMI(p, r, n);
    const totalPayment = emi * (n * 12);
    const totalInterest = totalPayment - p;

    const loan = {
        id: Date.now(),
        name,
        principal: p,
        rate: r,
        tenure: n,
        emi,
        totalInterest,
        totalPayment
    };

    loans.push(loan);
    save(); // Auto-save

    // Reset Name
    loanNameInput.value = "";
    loanNameInput.focus();

    renderLoans();
    updateDashboard();
}

function deleteLoan(id) {
    loans = loans.filter(l => l.id !== id);
    save();
    renderLoans();
    updateDashboard();
}

function clearAll() {
    if (confirm('Are you sure?')) {
        loans = [];
        save();
        renderLoans();
        updateDashboard();
    }
}

function renderLoans() {
    const container = document.getElementById('loanListContainer');
    const emptyState = document.getElementById('emptyState');
    const badge = document.getElementById('loanCountBadge');

    container.innerHTML = '';
    badge.innerText = loans.length;

    if (loans.length === 0) {
        container.appendChild(emptyState);
        emptyState.style.display = 'flex';
        return;
    }

    // Keep emptyState in DOM but hidden if needed, or just recreate it. 
    // Here we just wiped innerHTML, so we lost emptyState. That's fine, we reconstruct items.

    [...loans].reverse().forEach(loan => {
        const item = document.createElement('div');
        item.className = 'bg-white p-4 rounded-xl border border-gray-100 shadow-sm flex flex-col sm:flex-row justify-between items-center gap-4 relative group hover:shadow-md transition-shadow';
        item.innerHTML = `
            <div class="flex items-center gap-4 w-full sm:w-auto">
                <div class="w-10 h-10 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold text-lg border border-indigo-100">
                    <span>${loan.name.charAt(0).toUpperCase()}</span>
                </div>
                <div>
                    <h4 class="font-bold text-gray-800">${loan.name}</h4>
                    <p class="text-xs text-gray-500"><span>${loan.rate}</span>% for <span>${loan.tenure}</span> Years</p>
                </div>
            </div>
            
            <div class="flex items-center gap-6 w-full sm:w-auto justify-between sm:justify-end">
                <div class="text-right">
                    <p class="text-xs text-gray-400 uppercase">Monthly</p>
                    <p class="font-bold text-indigo-600">${formatCurrency(loan.emi)}</p>
                </div>
                <div class="text-right hidden sm:block">
                    <p class="text-xs text-gray-400 uppercase">Principal</p>
                    <p class="font-semibold text-gray-700">${formatCurrencyCompact(loan.principal)}</p>
                </div>
                <button class="delete-btn text-gray-300 hover:text-red-500 transition-colors p-2" data-id="${loan.id}">
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                </button>
            </div>
        `;

        item.querySelector('.delete-btn').addEventListener('click', () => deleteLoan(loan.id));
        container.appendChild(item);
    });
}

function updateDashboard() {
    const totalMonthly = loans.reduce((sum, loan) => sum + loan.emi, 0);
    const totalPrincipal = loans.reduce((sum, loan) => sum + loan.principal, 0);
    const totalInterest = loans.reduce((sum, loan) => sum + loan.totalInterest, 0);

    document.getElementById('totalMonthlyEMI').innerText = formatCurrency(totalMonthly);
    document.getElementById('totalPrincipal').innerText = formatCurrency(totalPrincipal);
    document.getElementById('totalInterest').innerText = formatCurrency(totalInterest);

    // Dynamic Debt-to-Income Ratio
    if (monthlyIncome > 0) {
        const dti = ((totalMonthly / monthlyIncome) * 100).toFixed(1);
        const cardTitle = document.querySelector('.text-indigo-200.text-xs');
        if (cardTitle) {
            const color = dti > 40 ? 'text-red-300' : 'text-indigo-200';
            cardTitle.innerHTML = `Total Monthly EMI <span class="${color} ml-2">(${dti}% of Income)</span>`;
        }
    }

    if (myChart) {
        if (loans.length === 0) {
            myChart.data.datasets[0].data = [1, 0];
            myChart.data.datasets[0].backgroundColor = ['#E5E7EB', '#E5E7EB'];
        } else {
            myChart.data.datasets[0].data = [totalPrincipal, totalInterest];
            myChart.data.datasets[0].backgroundColor = ['#4F46E5', '#C084FC'];
        }
        myChart.update();
    }
}

// Helpers

function setupSync(numInput, rngInput) {
    if (!numInput || !rngInput) return;

    numInput.addEventListener('input', () => {
        rngInput.value = numInput.value;
        updatePreview();
    });
    rngInput.addEventListener('input', () => {
        numInput.value = rngInput.value;
        updatePreview();
    });
}

function formatCurrency(num) {
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 0
    }).format(num);
}

function formatCurrencyCompact(num) {
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        notation: 'compact',
        maximumFractionDigits: 1
    }).format(num);
}
