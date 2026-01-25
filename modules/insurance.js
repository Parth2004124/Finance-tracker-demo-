import { StorageService } from '../services/storage.js';

let policies = [];
let annualIncome = 0; // Cached
let myChart = null;

// Colors & Icons
const typeColors = {
    'Life': '#4F46E5',      // Indigo 600
    'Health': '#10B981',    // Emerald 500
    'Vehicle': '#F59E0B',   // Amber 500
    'Home': '#EC4899',      // Pink 500
    'Other': '#6B7280'      // Gray 500
};

const typeIcons = {
    'Life': '❤️', 'Health': '🏥', 'Vehicle': '🚗', 'Home': '🏠', 'Other': '📄'
};

export function render(container) {
    container.innerHTML = `
        <div class="w-full max-w-6xl space-y-6 mx-auto">
            <!-- Header -->
            <div class="flex flex-col md:flex-row justify-between items-center text-gray-800 mb-2">
                <div>
                    <h1 class="text-3xl font-bold text-indigo-900">Insurance Portfolio</h1>
                    <p class="text-indigo-600 text-sm">Track renewals, premiums, and coverage</p>
                </div>
                <div class="mt-4 md:mt-0 bg-white px-4 py-2 rounded-full shadow-sm text-sm font-medium text-indigo-600 border border-indigo-100">
                    <span id="policyCountBadge">0</span> Active Policies
                </div>
            </div>

            <div class="flex flex-col lg:flex-row gap-6">
                <!-- LEFT COLUMN: Add New Policy Form -->
                <div class="w-full lg:w-5/12">
                    <div class="glass-panel rounded-3xl shadow-xl overflow-hidden h-full flex flex-col bg-white">
                        <div class="p-6 border-b border-gray-100 bg-indigo-50/50">
                            <h2 class="font-semibold text-indigo-900 flex items-center gap-2">
                                <svg class="w-5 h-5 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"></path></svg>
                                Add Policy
                            </h2>
                        </div>
                        
                        <div class="p-6 space-y-5 flex-grow">
                            <!-- Policy Name -->
                            <div>
                                <label class="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Policy Name / Provider</label>
                                <input type="text" id="policyName" placeholder="e.g. LIC Jeevan Anand, HDFC Ergo" class="w-full px-4 py-2 bg-indigo-50/30 border border-indigo-100 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none transition-all placeholder-indigo-800/30 text-indigo-900">
                            </div>

                            <!-- Type Selection -->
                            <div>
                                <label class="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Type</label>
                                <div class="grid grid-cols-2 gap-2">
                                    <select id="typeInput" class="col-span-2 w-full px-4 py-2 bg-indigo-50/30 border border-indigo-100 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none text-indigo-900 appearance-none cursor-pointer">
                                        <option value="Life">Life Insurance</option>
                                        <option value="Health">Health Insurance</option>
                                        <option value="Vehicle">Vehicle / Car</option>
                                        <option value="Home">Home Insurance</option>
                                        <option value="Other">Other</option>
                                    </select>
                                </div>
                            </div>

                            <!-- Premium Amount -->
                            <div>
                                <div class="flex justify-between items-end mb-2">
                                    <label class="text-xs font-semibold text-gray-500 uppercase tracking-wide">Premium Amount</label>
                                    <div class="relative">
                                        <span class="absolute left-2 top-1/2 transform -translate-y-1/2 text-gray-400 text-sm">₹</span>
                                        <input type="number" id="premiumInput" value="15000" class="w-32 pl-6 py-1 text-right text-sm font-bold text-gray-700 bg-transparent border-b border-gray-300 focus:border-indigo-500 focus:outline-none transition-all">
                                    </div>
                                </div>
                                <input type="range" id="premiumRange" min="1000" max="200000" step="1000" value="15000" class="w-full text-indigo-500">
                            </div>

                             <!-- Sum Assured -->
                             <div>
                                <div class="flex justify-between items-end mb-2">
                                    <label class="text-xs font-semibold text-gray-500 uppercase tracking-wide">Sum Assured (Cover)</label>
                                    <div class="relative">
                                        <span class="absolute left-2 top-1/2 transform -translate-y-1/2 text-gray-400 text-sm">₹</span>
                                        <input type="number" id="coverInput" value="500000" class="w-32 pl-6 py-1 text-right text-sm font-bold text-gray-700 bg-transparent border-b border-gray-300 focus:border-indigo-500 focus:outline-none transition-all">
                                    </div>
                                </div>
                                <input type="range" id="coverRange" min="100000" max="10000000" step="50000" value="500000" class="w-full text-indigo-500">
                            </div>

                            <!-- Renewal Date -->
                            <div class="grid grid-cols-2 gap-4">
                                <div>
                                    <label class="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Renewal Date</label>
                                    <input type="date" id="dateInput" class="w-full px-3 py-2 bg-indigo-50/30 border border-indigo-100 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none text-gray-700 text-sm">
                                </div>
                                <div>
                                    <label class="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Frequency</label>
                                    <select id="freqInput" class="w-full px-3 py-2 bg-indigo-50/30 border border-indigo-100 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none text-gray-700 text-sm">
                                        <option value="Annual">Annual</option>
                                        <option value="Half-Yearly">Half-Yearly</option>
                                        <option value="Quarterly">Quarterly</option>
                                        <option value="Monthly">Monthly</option>
                                    </select>
                                </div>
                            </div>

                            <!-- Add Button -->
                            <button id="addPolicyBtn" class="w-full mt-4 bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-xl font-medium text-sm shadow-md transition-all transform active:scale-95 flex justify-center items-center gap-2">
                                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"></path></svg>
                                Add Policy
                            </button>
                        </div>
                    </div>
                </div>

                <!-- RIGHT COLUMN: Dashboard & Summary -->
                <div class="w-full lg:w-7/12 flex flex-col gap-6">
                    
                    <!-- Summary Cards -->
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <!-- Total Premium Card -->
                        <div class="bg-gradient-to-br from-indigo-600 to-violet-700 rounded-3xl p-6 text-white shadow-lg relative overflow-hidden">
                            <div class="absolute top-0 right-0 -mt-4 -mr-4 w-24 h-24 bg-white opacity-10 rounded-full blur-xl"></div>
                            <p class="text-indigo-200 text-xs font-bold uppercase tracking-wider mb-1">Total Annual Premium</p>
                            <h2 class="text-3xl lg:text-4xl font-bold mb-4" id="totalPremiumDisplay">₹0</h2>
                            
                            <div class="pt-4 border-t border-indigo-400/30">
                                 <p class="text-indigo-200 text-xs font-bold uppercase tracking-wider mb-1">Total Coverage</p>
                                 <p class="text-xl font-semibold" id="totalCoverDisplay">₹0</p>
                            </div>
                        </div>

                        <!-- Chart Card -->
                        <div class="bg-white rounded-3xl p-4 shadow-lg border border-gray-100 flex flex-col justify-center items-center relative">
                            <h3 class="absolute top-4 left-6 text-xs font-bold text-gray-400 uppercase">Premium Breakdown</h3>
                            <div class="h-40 w-full flex justify-center mt-4">
                                <canvas id="insuranceChart"></canvas>
                            </div>
                        </div>
                    </div>

                    <!-- Active List -->
                    <div class="glass-panel rounded-3xl flex-grow overflow-hidden flex flex-col bg-white/80 shadow-lg min-h-[300px]">
                        <div class="p-5 border-b border-gray-100 flex justify-between items-center bg-indigo-50/30">
                            <h3 class="font-bold text-gray-700">Your Policies</h3>
                            <button id="clearAllBtn" class="text-xs text-red-400 hover:text-red-600 hover:underline">Clear All</button>
                        </div>
                        <div id="listContainer" class="p-4 space-y-3 overflow-y-auto custom-scroll flex-grow">
                            <!-- Empty State -->
                            <div id="emptyState" class="h-full flex flex-col items-center justify-center text-gray-400 py-10">
                                <svg class="w-12 h-12 mb-3 opacity-30 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path></svg>
                                <p class="text-sm">Add your insurance policies here.</p>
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
    // 1. Restore & Interconnect
    const [insData, incData] = await Promise.all([
        StorageService.load('insurance') || [],
        StorageService.load('income') || []
    ]);
    policies = insData;
    annualIncome = incData.reduce((sum, item) => sum + item.amount, 0) * 12;

    // 2. Chart
    initChart();

    // 3. UI
    const premiumInput = document.getElementById('premiumInput');
    const premiumRange = document.getElementById('premiumRange');
    const coverInput = document.getElementById('coverInput');
    const coverRange = document.getElementById('coverRange');
    const dateInput = document.getElementById('dateInput');

    setupSync(premiumInput, premiumRange);
    setupSync(coverInput, coverRange);

    // Default One Year from now
    const today = new Date();
    today.setFullYear(today.getFullYear() + 1);
    dateInput.valueAsDate = today;

    document.getElementById('addPolicyBtn').addEventListener('click', addPolicy);
    document.getElementById('clearAllBtn').addEventListener('click', clearAll);

    renderList();
    updateDashboard();
}

function showToast(msg) {
    const toast = document.getElementById('toast');
    if (toast) {
        toast.innerText = msg;
        toast.classList.remove('translate-y-20');
        setTimeout(() => toast.classList.add('translate-y-20'), 2000);
    }
}

async function save() {
    await StorageService.save('insurance', policies);
    showToast('Saved');
}

function initChart() {
    const ctx = document.getElementById('insuranceChart').getContext('2d');

    if (Chart.getChart("insuranceChart")) {
        Chart.getChart("insuranceChart").destroy();
    }

    myChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: [],
            datasets: [{
                data: [],
                backgroundColor: [],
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

function addPolicy() {
    const policyNameInput = document.getElementById('policyName');
    const premiumInput = document.getElementById('premiumInput');
    const coverInput = document.getElementById('coverInput');
    const typeInput = document.getElementById('typeInput');
    const dateInput = document.getElementById('dateInput');
    const freqInput = document.getElementById('freqInput');

    const name = policyNameInput.value.trim() || `Policy ${policies.length + 1}`;
    const premium = parseFloat(premiumInput.value);
    const cover = parseFloat(coverInput.value);
    const type = typeInput.value;
    const dateVal = dateInput.value;
    const frequency = freqInput.value;

    if (!premium || !cover) return;

    // Calculate Annual Premium Equivalent
    let annualPremium = premium;
    if (frequency === 'Half-Yearly') annualPremium = premium * 2;
    else if (frequency === 'Quarterly') annualPremium = premium * 4;
    else if (frequency === 'Monthly') annualPremium = premium * 12;

    const policy = {
        id: Date.now(),
        name,
        type,
        premium,
        cover,
        frequency,
        annualPremium,
        renewalDate: dateVal,
        daysLeft: calculateDaysLeft(dateVal)
    };

    policies.push(policy);
    save();

    policyNameInput.value = "";
    policyNameInput.focus();

    renderList();
    updateDashboard();
}

function calculateDaysLeft(targetDateStr) {
    if (!targetDateStr) return 0;
    const target = new Date(targetDateStr);
    const today = new Date();
    // Reset time part
    today.setHours(0, 0, 0, 0);
    target.setHours(0, 0, 0, 0);

    const diffTime = target - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
}

function deleteItem(id) {
    policies = policies.filter(p => p.id !== id);
    save();
    renderList();
    updateDashboard();
}

function clearAll() {
    if (confirm('Are you sure?')) {
        policies = [];
        save();
        renderList();
        updateDashboard();
    }
}

function renderList() {
    const listContainer = document.getElementById('listContainer');
    const emptyState = document.getElementById('emptyState');
    const badge = document.getElementById('policyCountBadge');

    listContainer.innerHTML = '';
    badge.innerText = policies.length;

    if (policies.length === 0) {
        listContainer.appendChild(emptyState);
        emptyState.style.display = 'flex';
        return;
    }

    // Sort by Days Left (Renewals coming soon first)
    // Recalculate daysLeft just in case
    policies.forEach(p => p.daysLeft = calculateDaysLeft(p.renewalDate));
    const sortedPolicies = [...policies].sort((a, b) => a.daysLeft - b.daysLeft);

    sortedPolicies.forEach(item => {
        const div = document.createElement('div');
        div.className = 'policy-item bg-white p-4 rounded-xl border border-gray-100 shadow-sm flex flex-col sm:flex-row justify-between items-center gap-4 relative group';

        let renewalText = `Due in ${item.daysLeft} days`;
        let renewalClass = 'text-gray-400';

        if (item.daysLeft < 0) {
            renewalText = `Overdue by ${Math.abs(item.daysLeft)} days`;
            renewalClass = 'text-red-500 font-bold';
        } else if (item.daysLeft === 0) {
            renewalText = `Due Today`;
            renewalClass = 'text-red-600 font-bold';
        } else if (item.daysLeft < 30) {
            renewalClass = 'text-amber-500 font-bold';
        }

        div.innerHTML = `
            <div class="flex items-center gap-4 w-full sm:w-auto">
                <div class="w-10 h-10 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold text-lg border border-indigo-100">
                    <span class="text-sm">${typeIcons[item.type] || '📄'}</span>
                </div>
                <div>
                    <h4 class="font-bold text-gray-800">${item.name}</h4>
                    <div class="flex gap-2 text-[10px] font-bold uppercase tracking-wide mt-1">
                        <span class="inline-block px-2 py-0.5 rounded bg-gray-100 text-gray-500">${item.type}</span>
                        <span class="inline-block px-2 py-0.5 rounded bg-indigo-50 text-indigo-500">${item.frequency}</span>
                    </div>
                </div>
            </div>
            
            <div class="flex items-center gap-4 w-full sm:w-auto justify-between sm:justify-end">
                <div class="text-right">
                    <p class="text-xs uppercase ${renewalClass}">${renewalText}</p>
                    <p class="font-bold text-indigo-600">${formatCurrency(item.premium)}</p>
                </div>
                
                <button class="delete-btn text-gray-300 hover:text-red-500 transition-colors p-2" data-id="${item.id}">
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                </button>
            </div>
        `;

        div.querySelector('.delete-btn').addEventListener('click', () => deleteItem(item.id));
        listContainer.appendChild(div);
    });
}

function updateDashboard() {
    const totalAnnualPremium = policies.reduce((sum, item) => sum + item.annualPremium, 0);
    const totalCover = policies.reduce((sum, item) => sum + item.cover, 0);

    document.getElementById('totalPremiumDisplay').innerText = formatCurrency(totalAnnualPremium);
    document.getElementById('totalCoverDisplay').innerText = formatCurrencyCompact(totalCover);

    // Dynamic Coverage Gap
    if (annualIncome > 0) {
        const idealCover = annualIncome * 15; // 15x Rule
        const percent = ((totalCover / idealCover) * 100).toFixed(0);

        const subtext = document.querySelector('.text-indigo-200.text-xs:last-of-type'); // Targeted
        // Actually the second one is "Total Coverage" label. Let's find the 'text-xl' p tag's parent or sibling.
        // Easier to just update the text-indigo-200 below "Total Coverage" if it existed.
        // Let's modify the HTML slightly via JS to append this info.

        const coverLabel = document.querySelectorAll('.text-indigo-200.text-xs.font-bold')[1];
        if (coverLabel) {
            const color = percent >= 100 ? 'text-green-300' : 'text-red-300';
            coverLabel.innerHTML = `Total Coverage <span class="${color}">(${percent}% of Ideal)</span>`;
        }
    }

    const typeTotals = {};
    policies.forEach(item => {
        typeTotals[item.type] = (typeTotals[item.type] || 0) + item.annualPremium;
    });

    const labels = Object.keys(typeTotals);
    const data = Object.values(typeTotals);
    const bgColors = labels.map(t => typeColors[t] || '#ccc');

    if (myChart) {
        if (policies.length === 0) {
            myChart.data.labels = [];
            myChart.data.datasets[0].data = [];
        } else {
            myChart.data.labels = labels;
            myChart.data.datasets[0].data = data;
            myChart.data.datasets[0].backgroundColor = bgColors;
        }
        myChart.update();
    }
}

// Utils
function setupSync(numInput, rngInput) {
    numInput.addEventListener('input', () => {
        rngInput.value = numInput.value;
    });
    rngInput.addEventListener('input', () => {
        numInput.value = rngInput.value;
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
