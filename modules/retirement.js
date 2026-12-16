import { StorageService } from '../services/storage.js';
import { retirementPlan, summarize } from '../services/finance.js';
import { formatCurrency, formatCurrencyCompact, showToast, syncInputs } from '../services/format.js';

let myChart = null;

export function render(container) {
    container.innerHTML = `
        <div class="w-full max-w-6xl space-y-6 mx-auto">
            <!-- Header -->
            <div class="flex flex-col md:flex-row justify-between items-center text-gray-800 mb-2">
                <div>
                    <h1 class="text-3xl font-bold text-amber-900">Retirement Planner</h1>
                    <p class="text-amber-700 text-sm">Plan your golden years with precision</p>
                </div>
                <div class="mt-4 md:mt-0 bg-white px-4 py-2 rounded-full shadow-sm text-sm font-medium text-amber-600 border border-amber-100 flex items-center gap-2">
                    <span class="w-2 h-2 rounded-full bg-green-500"></span> Live Calculation
                </div>
            </div>

            <div class="flex flex-col lg:flex-row gap-6">
                <!-- LEFT COLUMN: Inputs -->
                <div class="w-full lg:w-5/12">
                    <div class="glass-panel rounded-3xl shadow-xl overflow-hidden h-full flex flex-col bg-white">
                        <div class="p-6 border-b border-gray-100 bg-amber-50/50">
                            <h2 class="font-semibold text-amber-900 flex items-center gap-2">
                                <svg class="w-5 h-5 text-amber-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                                Your Details
                            </h2>
                        </div>
                        
                        <div class="p-6 space-y-6 flex-grow overflow-y-auto custom-scroll" style="max-height: 70vh;">
                            
                            <!-- Ages Row -->
                            <div class="grid grid-cols-2 gap-4">
                                <div>
                                    <label class="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Current Age</label>
                                    <input type="number" id="currentAgeInput" value="30" class="w-full px-3 py-2 bg-amber-50/30 border border-amber-200 rounded-lg focus:ring-2 focus:ring-amber-500 focus:outline-none text-amber-900 font-bold">
                                </div>
                                <div>
                                    <label class="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Retirement Age</label>
                                    <input type="number" id="retirementAgeInput" value="60" class="w-full px-3 py-2 bg-amber-50/30 border border-amber-200 rounded-lg focus:ring-2 focus:ring-amber-500 focus:outline-none text-amber-900 font-bold">
                                </div>
                            </div>

                            <!-- Life Expectancy -->
                            <div>
                                <div class="flex justify-between items-end mb-2">
                                    <label class="text-xs font-semibold text-gray-500 uppercase tracking-wide">Life Expectancy</label>
                                    <span class="text-xs text-amber-600 font-bold"><span id="lifeExpectancyDisplay">85</span> Years</span>
                                </div>
                                <input type="range" id="lifeExpectancyRange" min="60" max="100" step="1" value="85" class="w-full">
                            </div>

                            <hr class="border-amber-100">

                            <!-- Expenses -->
                            <div>
                                <div class="flex justify-between items-end mb-2">
                                    <label class="text-xs font-semibold text-gray-500 uppercase tracking-wide">Monthly Expense (Today)</label>
                                    <div class="relative">
                                        <span class="absolute left-2 top-1/2 transform -translate-y-1/2 text-gray-400 text-xs">₹</span>
                                        <input type="number" id="expenseInput" value="50000" class="w-28 pl-5 py-1 text-right text-sm font-bold text-gray-700 bg-transparent border-b border-gray-300 focus:border-amber-500 focus:outline-none transition-all">
                                    </div>
                                </div>
                                <input type="range" id="expenseRange" min="10000" max="500000" step="5000" value="50000" class="w-full text-amber-500">
                            </div>

                            <!-- Existing Savings -->
                            <div>
                                <div class="flex justify-between items-end mb-2">
                                    <label class="text-xs font-semibold text-gray-500 uppercase tracking-wide">Current Savings</label>
                                    <div class="relative">
                                        <span class="absolute left-2 top-1/2 transform -translate-y-1/2 text-gray-400 text-xs">₹</span>
                                        <input type="number" id="savingsInput" value="500000" class="w-28 pl-5 py-1 text-right text-sm font-bold text-gray-700 bg-transparent border-b border-gray-300 focus:border-amber-500 focus:outline-none transition-all">
                                    </div>
                                </div>
                                <input type="range" id="savingsRange" min="0" max="10000000" step="50000" value="500000" class="w-full text-amber-500">
                            </div>

                            <hr class="border-amber-100">

                            <!-- Assumptions -->
                            <div class="grid grid-cols-2 gap-4">
                                <div>
                                    <div class="flex justify-between items-end mb-1">
                                        <label class="text-[10px] font-bold text-gray-400 uppercase">Inflation</label>
                                        <span class="text-xs font-bold text-gray-700" id="inflationDisplay">6%</span>
                                    </div>
                                    <input type="range" id="inflationRange" min="2" max="12" step="0.5" value="6" class="w-full h-1 bg-gray-200 rounded-lg appearance-none cursor-pointer">
                                </div>
                                <div>
                                    <div class="flex justify-between items-end mb-1">
                                        <label class="text-[10px] font-bold text-gray-400 uppercase">Expected Return</label>
                                        <span class="text-xs font-bold text-green-600" id="returnDisplay">12%</span>
                                    </div>
                                    <input type="range" id="returnRange" min="5" max="20" step="0.5" value="12" class="w-full h-1 bg-gray-200 rounded-lg appearance-none cursor-pointer">
                                </div>
                                <div class="col-span-2">
                                    <div class="flex justify-between items-end mb-1">
                                        <label class="text-[10px] font-bold text-gray-400 uppercase">Return After Retirement</label>
                                        <span class="text-xs font-bold text-gray-700" id="postReturnDisplay">7%</span>
                                    </div>
                                    <input type="range" id="postReturnRange" min="3" max="12" step="0.5" value="7" class="w-full h-1 bg-gray-200 rounded-lg appearance-none cursor-pointer">
                                </div>
                            </div>
                            <p id="planError" class="hidden text-xs font-semibold text-red-600"></p>
                            
                            <!-- Save Button (Manual Trigger for cloud sync) -->
                            <button id="savePlannerBtn" class="w-full mt-4 border border-amber-200 text-amber-600 hover:bg-amber-50 px-4 py-2 rounded-xl text-sm font-semibold transition-all">
                                Save Plan
                            </button>
                        </div>
                    </div>
                </div>

                <!-- RIGHT COLUMN: Dashboard & Summary -->
                <div class="w-full lg:w-7/12 flex flex-col gap-6">
                    
                    <!-- Summary Cards -->
                    <div class="grid grid-cols-1 gap-4">
                        <!-- Main Result Card -->
                        <div class="bg-gradient-to-r from-amber-500 to-orange-600 rounded-3xl p-6 text-white shadow-xl relative overflow-hidden">
                            <div class="absolute top-0 right-0 -mt-8 -mr-8 w-40 h-40 bg-white opacity-10 rounded-full blur-2xl"></div>
                            
                            <div class="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 relative z-10">
                                <div>
                                    <p class="text-amber-100 text-xs font-bold uppercase tracking-wider mb-2">Target Corpus Required</p>
                                    <h2 class="text-4xl lg:text-5xl font-bold mb-1" id="corpusDisplay">₹0</h2>
                                    <p class="text-xs text-amber-200 opacity-90">Needed at age <span id="retAgeDisplay">60</span></p>
                                </div>
                                
                                <div class="bg-white/10 backdrop-blur-sm p-4 rounded-xl border border-white/20 w-full md:w-auto">
                                    <p class="text-amber-100 text-[10px] font-bold uppercase tracking-wider mb-1">Monthly SIP Required</p>
                                    <h3 class="text-2xl font-bold text-white" id="sipDisplay">₹0</h3>
                                    <p class="text-[10px] text-amber-100" id="sipNote">To bridge the gap</p>
                                </div>
                            </div>
                        </div>

                        <!-- Secondary Info -->
                        <div class="grid grid-cols-2 gap-4">
                            <div class="bg-white p-4 rounded-2xl shadow-sm border border-amber-50">
                                <p class="text-gray-400 text-[10px] font-bold uppercase">Monthly Expense at Retirement</p>
                                <p class="text-lg font-bold text-gray-700" id="futureExpenseDisplay">₹0</p>
                                <p class="text-[10px] text-gray-400">Due to Inflation</p>
                            </div>
                            <div class="bg-white p-4 rounded-2xl shadow-sm border border-amber-50">
                                <p class="text-gray-400 text-[10px] font-bold uppercase">Projected Value of Savings</p>
                                <p class="text-lg font-bold text-gray-700" id="futureSavingsDisplay">₹0</p>
                                <p class="text-[10px] text-gray-400">If invested as is</p>
                            </div>
                        </div>

                        <!-- Chart Card -->
                        <div class="bg-white rounded-3xl p-5 shadow-lg border border-gray-100 flex flex-col relative flex-grow min-h-[300px]">
                            <div class="flex justify-between items-center mb-4">
                                <h3 class="text-xs font-bold text-gray-400 uppercase">Wealth Glide Path</h3>
                                <div class="flex gap-4 text-[10px]">
                                    <div class="flex items-center gap-1">
                                        <span class="w-2 h-2 rounded-full bg-amber-500"></span> Savings Growth
                                    </div>
                                </div>
                            </div>
                            <div class="relative w-full flex-grow">
                                <canvas id="retirementChart"></canvas>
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

const $ = (id) => document.getElementById(id);

export async function init() {
    const state = await StorageService.loadAll(['retirement', 'investments', 'expenses', 'profile']);
    const saved = state.retirement;
    const profile = state.profile;
    const summary = summarize(state);

    initChart();

    const pick = (...vals) => vals.find(v => v !== undefined && v !== null && v !== '' && v !== 0);
    $('currentAgeInput').value = pick(saved.currentAge, profile.age, 30);
    $('retirementAgeInput').value = pick(saved.retirementAge, profile.retirementAge, 60);
    $('lifeExpectancyRange').value = pick(saved.lifeExpectancy, profile.lifeExpectancy, 85);

    // Saved plan first, then the user's real numbers from other pages, then a neutral starting value.
    const expense = pick(saved.expense, summary.monthlyExpenses, 50000);
    const savings = pick(saved.savings, summary.investmentsCurrent, 500000);
    $('expenseInput').value = $('expenseRange').value = Math.round(expense);
    $('savingsInput').value = $('savingsRange').value = Math.round(savings);
    if (saved.inflation) $('inflationRange').value = saved.inflation;
    if (saved.returnRate) $('returnRange').value = saved.returnRate;
    if (saved.postReturnRate) $('postReturnRange').value = saved.postReturnRate;

    if (!saved.expense && (summary.monthlyExpenses > 0 || summary.investmentsCurrent > 0)) {
        showToast('Pre-filled from your Expenses and Investments');
    }

    const update = () => { updateLabels(); calculate(); };
    syncInputs($('expenseInput'), $('expenseRange'), update);
    syncInputs($('savingsInput'), $('savingsRange'), update);
    ['currentAgeInput', 'retirementAgeInput', 'lifeExpectancyRange', 'inflationRange', 'returnRange', 'postReturnRange']
        .forEach(id => $(id).addEventListener('input', update));
    $('savePlannerBtn').addEventListener('click', save);

    update();
}

function readForm() {
    return {
        currentAge: parseInt($('currentAgeInput').value, 10),
        retirementAge: parseInt($('retirementAgeInput').value, 10),
        lifeExpectancy: parseInt($('lifeExpectancyRange').value, 10),
        expense: parseFloat($('expenseInput').value) || 0,
        savings: parseFloat($('savingsInput').value) || 0,
        inflation: parseFloat($('inflationRange').value),
        returnRate: parseFloat($('returnRange').value),
        postReturnRate: parseFloat($('postReturnRange').value),
    };
}

async function save() {
    const data = readForm();
    await StorageService.save('retirement', data);
    const profile = await StorageService.load('profile');
    await StorageService.save('profile', { ...profile, age: data.currentAge, retirementAge: data.retirementAge, lifeExpectancy: data.lifeExpectancy });
    showToast('Plan saved and profile updated');
}

function initChart() {
    const canvas = $('retirementChart');
    Chart.getChart(canvas)?.destroy();
    myChart = new Chart(canvas.getContext('2d'), {
        type: 'line',
        data: { labels: [], datasets: [{ label: 'Projected Wealth', data: [], borderColor: '#F59E0B', backgroundColor: 'rgba(245, 158, 11, 0.1)', borderWidth: 3, tension: 0.4, fill: true, pointRadius: 0, pointHoverRadius: 6 }] },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false },
                tooltip: { callbacks: { label: (c) => ' ' + formatCurrencyCompact(c.parsed.y), title: (c) => 'Age ' + c[0].label } },
            },
            scales: {
                x: { grid: { display: false }, ticks: { font: { size: 10 } } },
                y: { position: 'right', grid: { color: '#f3f4f6' }, ticks: { callback: (v) => formatCurrencyCompact(v), font: { size: 10 } } },
            },
        },
    });
}

function updateLabels() {
    $('lifeExpectancyDisplay').innerText = $('lifeExpectancyRange').value;
    $('inflationDisplay').innerText = $('inflationRange').value + '%';
    $('returnDisplay').innerText = $('returnRange').value + '%';
    $('postReturnDisplay').innerText = $('postReturnRange').value + '%';
}

function calculate() {
    const f = readForm();
    const plan = retirementPlan({
        currentAge: f.currentAge, retirementAge: f.retirementAge, lifeExpectancy: f.lifeExpectancy,
        monthlyExpense: f.expense, savings: f.savings,
        inflationPct: f.inflation, preReturnPct: f.returnRate, postReturnPct: f.postReturnRate,
    });

    const err = $('planError');
    if (!plan.valid) {
        err.innerText = plan.reason;
        err.classList.remove('hidden');
        return;
    }
    err.classList.add('hidden');

    $('retAgeDisplay').innerText = f.retirementAge;
    $('corpusDisplay').innerText = formatCurrencyCompact(plan.corpusNeeded);
    $('futureExpenseDisplay').innerText = formatCurrency(plan.futureMonthlyExpense);
    $('futureSavingsDisplay').innerText = formatCurrencyCompact(plan.fvSavings);

    const sipDisplay = $('sipDisplay');
    if (plan.onTrack) {
        sipDisplay.innerHTML = '<span class="text-green-300">On track</span>';
        $('sipNote').innerText = 'Current savings cover the corpus';
    } else {
        sipDisplay.innerText = formatCurrency(plan.additionalSip);
        $('sipNote').innerText = 'To bridge the gap';
    }

    myChart.data.labels = plan.projection.map(p => p.age);
    myChart.data.datasets[0].data = plan.projection.map(p => p.wealth);
    myChart.update();
}
