import { StorageService } from '../services/storage.js';

let profile = {};
let totalIncome = 0;
let netWorth = 0;

export function render(container) {
    container.innerHTML = `
        <div class="w-full max-w-4xl space-y-8 mx-auto">
            <!-- Header -->
            <div class="flex items-center gap-4 mb-2">
                <div class="w-16 h-16 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white text-2xl font-bold shadow-lg">
                    <span id="avatarInitials">U</span>
                </div>
                <div>
                    <h1 class="text-3xl font-bold text-gray-800">Your Profile</h1>
                    <p class="text-gray-500">Central hub for your financial identity</p>
                </div>
            </div>

            <!-- Main Edit Card -->
            <div class="bg-white rounded-3xl shadow-xl overflow-hidden border border-gray-100">
                <div class="p-6 border-b border-gray-100 bg-gray-50/50 flex justify-between items-center">
                    <h2 class="font-bold text-gray-700 flex items-center gap-2">
                        <svg class="w-5 h-5 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path></svg>
                        Personal Details
                    </h2>
                    <span class="text-xs text-green-600 bg-green-50 px-3 py-1 rounded-full font-medium" id="syncStatus">Synced</span>
                </div>

                <div class="p-8 grid grid-cols-1 md:grid-cols-2 gap-8">
                    
                    <!-- Name -->
                    <div class="md:col-span-2">
                        <label class="block text-xs font-bold text-gray-400 uppercase tracking-wide mb-2">Full Name</label>
                        <input type="text" id="nameInput" placeholder="Enter your name" class="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none text-gray-800 font-medium text-lg transition-all">
                    </div>

                    <!-- Age -->
                    <div>
                        <label class="block text-xs font-bold text-gray-400 uppercase tracking-wide mb-2">Current Age</label>
                        <input type="number" id="ageInput" placeholder="30" class="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none text-gray-800 font-bold text-xl transition-all">
                    </div>

                    <!-- Retirement Age -->
                    <div>
                        <label class="block text-xs font-bold text-gray-400 uppercase tracking-wide mb-2">Retirement Age</label>
                        <input type="number" id="retAgeInput" placeholder="60" class="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none text-gray-800 font-bold text-xl transition-all">
                    </div>

                     <!-- Life Expectancy -->
                    <div>
                        <label class="block text-xs font-bold text-gray-400 uppercase tracking-wide mb-2">Life Expectancy</label>
                        <input type="number" id="lifeExpInput" placeholder="85" class="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none text-gray-800 font-bold text-xl transition-all">
                        <p class="text-[10px] text-gray-400 mt-1">Used for retirement calculations</p>
                    </div>

                    <!-- Save Action -->
                    <div class="md:col-span-2 flex justify-end mt-4">
                        <button id="saveBtn" class="bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-3 rounded-xl font-bold shadow-lg shadow-indigo-200 transform transition-transform active:scale-95">
                            Save Changes
                        </button>
                    </div>

                </div>
            </div>

            <!-- Read-Only Financial Summary -->
            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                <!-- Income Card -->
                <div class="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 flex items-center gap-4">
                    <div class="w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center">
                        <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                    </div>
                    <div>
                        <p class="text-xs font-bold text-gray-400 uppercase">Monthly Income</p>
                        <h3 class="text-xl font-bold text-gray-800" id="incomeDisplay">₹0</h3>
                        <a href="#income" class="text-xs text-indigo-500 hover:underline">Manage Sources &rarr;</a>
                    </div>
                </div>

                <!-- Net Worth Card -->
                <div class="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 flex items-center gap-4">
                     <div class="w-12 h-12 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center">
                        <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 6l3 1m0 0l-3 9a5.002 5.002 0 006.001 0M6 7l3 9M6 7l6-2m6 2l3-1m-3 1l-3 9a5.002 5.002 0 006.001 0M18 7l3 9m-3-9l-6-2m0-2v2m0 16V5m0 16H9m3 0h3"></path></svg>
                    </div>
                    <div>
                        <p class="text-xs font-bold text-gray-400 uppercase">Net Worth</p>
                        <h3 class="text-xl font-bold text-gray-800" id="netWorthDisplay">₹0</h3>
                        <a href="#networth" class="text-xs text-indigo-500 hover:underline">View Balance Sheet &rarr;</a>
                    </div>
                </div>
            </div>

            <div id="toast" class="fixed bottom-4 right-4 bg-gray-800 text-white px-4 py-2 rounded-lg shadow-lg transform translate-y-20 transition-transform duration-300 z-50">
                Profile Updated
            </div>
        </div>
    `;
}

export async function init() {
    // 1. Load Data
    const [profData, incData, nwData] = await Promise.all([
        StorageService.load('profile') || [],
        StorageService.load('income') || [],
        StorageService.load('networth') || []
    ]);

    profile = Array.isArray(profData) ? (profData[0] || {}) : profData;

    // Aggregates
    totalIncome = incData.reduce((sum, item) => {
        let val = Number(item.monthlyVal);
        if (typeof val !== 'number' || isNaN(val)) {
            val = Number(item.amount);
        }
        if (typeof val !== 'number' || isNaN(val)) {
            val = 0;
        }
        return sum + val;
    }, 0);

    // Net Worth Calculation
    const totalAssets = nwData.filter(i => i.type === 'Asset').reduce((sum, i) => sum + (Number(i.amount) || 0), 0);
    const totalLiabilities = nwData.filter(i => i.type === 'Liability').reduce((sum, i) => sum + (Number(i.amount) || 0), 0);
    netWorth = totalAssets - totalLiabilities;

    // 2. Bind UI
    const nameInput = document.getElementById('nameInput');
    const ageInput = document.getElementById('ageInput');
    const retAgeInput = document.getElementById('retAgeInput');
    const lifeExpInput = document.getElementById('lifeExpInput');

    if (profile.name) {
        nameInput.value = profile.name;
        document.getElementById('avatarInitials').innerText = profile.name.charAt(0).toUpperCase();
    }
    if (profile.age) ageInput.value = profile.age;
    if (profile.retirementAge) retAgeInput.value = profile.retirementAge;
    if (profile.lifeExpectancy) lifeExpInput.value = profile.lifeExpectancy;

    document.getElementById('incomeDisplay').innerText = formatCurrency(totalIncome);
    document.getElementById('netWorthDisplay').innerText = formatCurrency(netWorth);

    document.getElementById('saveBtn').addEventListener('click', save);
}

async function save() {
    const data = {
        name: document.getElementById('nameInput').value.trim(),
        age: parseInt(document.getElementById('ageInput').value),
        retirementAge: parseInt(document.getElementById('retAgeInput').value),
        lifeExpectancy: parseInt(document.getElementById('lifeExpInput').value),
        updatedAt: new Date().toISOString()
    };

    if (!data.name) return alert('Please enter your name');

    await StorageService.save('profile', [data]);

    // Update visuals
    document.getElementById('avatarInitials').innerText = data.name.charAt(0).toUpperCase();
    showToast('Profile Saved');
}

function showToast(msg) {
    const toast = document.getElementById('toast');
    if (toast) {
        toast.innerText = msg;
        toast.classList.remove('translate-y-20');
        setTimeout(() => toast.classList.add('translate-y-20'), 2000);
    }
}

function formatCurrency(num) {
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 0
    }).format(num);
}
