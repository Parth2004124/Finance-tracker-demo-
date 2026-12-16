import { StorageService } from '../services/storage.js';
import { summarize } from '../services/finance.js';
import { formatCurrency, showToast } from '../services/format.js';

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
                    <span class="text-xs text-gray-500 bg-gray-100 px-3 py-1 rounded-full font-medium" id="syncStatus">Saved in this browser</span>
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

            <!-- Optional backup to the user's own Google Sheet -->
            <div class="bg-white rounded-3xl shadow-sm border border-gray-100 p-6 space-y-3">
                <div class="flex justify-between items-center">
                    <h2 class="font-bold text-gray-700">Backup to your own Google Sheet <span class="text-xs font-normal text-gray-400">(optional)</span></h2>
                    <span class="text-xs px-3 py-1 rounded-full font-medium" id="backupStatus"></span>
                </div>
                <p class="text-xs text-gray-500">Your data is stored only in this browser. To back it up, deploy <code>backend.gs</code> from this app's repository as an Apps Script web app in your own Google account and paste its URL here.</p>
                <div class="flex flex-col sm:flex-row gap-2">
                    <input type="url" id="syncUrlInput" placeholder="https://script.google.com/macros/s/.../exec" class="flex-1 px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none">
                    <button id="syncUrlSaveBtn" class="px-4 py-2 rounded-lg text-sm font-semibold bg-gray-800 text-white">Connect</button>
                </div>
                <div class="flex gap-2">
                    <button id="pushBtn" class="px-3 py-1.5 rounded-lg text-xs font-semibold border border-gray-200 text-gray-600 hover:bg-gray-50">Upload all data</button>
                    <button id="pullBtn" class="px-3 py-1.5 rounded-lg text-xs font-semibold border border-gray-200 text-gray-600 hover:bg-gray-50">Restore from sheet</button>
                </div>
            </div>

            <div id="toast" class="fixed bottom-4 right-4 bg-gray-800 text-white px-4 py-2 rounded-lg shadow-lg transform translate-y-20 transition-transform duration-300 z-50">
                Profile Updated
            </div>
        </div>
    `;
}

export async function init() {
    const state = await StorageService.loadAll(['profile', 'income', 'expenses', 'emi', 'investments', 'networth']);
    const profile = state.profile;
    const summary = summarize(state);

    const nameInput = document.getElementById('nameInput');
    if (profile.name) {
        nameInput.value = profile.name;
        document.getElementById('avatarInitials').innerText = profile.name.charAt(0).toUpperCase();
    }
    if (profile.age) document.getElementById('ageInput').value = profile.age;
    if (profile.retirementAge) document.getElementById('retAgeInput').value = profile.retirementAge;
    if (profile.lifeExpectancy) document.getElementById('lifeExpInput').value = profile.lifeExpectancy;

    document.getElementById('incomeDisplay').innerText = formatCurrency(summary.monthlyIncome);
    document.getElementById('netWorthDisplay').innerText = formatCurrency(summary.netWorth);
    document.getElementById('saveBtn').addEventListener('click', save);

    initBackup();
}

async function save() {
    const existing = await StorageService.load('profile');
    const data = {
        ...existing,
        name: document.getElementById('nameInput').value.trim(),
        age: document.getElementById('ageInput').value,
        retirementAge: document.getElementById('retAgeInput').value,
        lifeExpectancy: document.getElementById('lifeExpInput').value,
        updatedAt: new Date().toISOString(),
    };
    if (!data.name) {
        showToast('Please enter your name');
        document.getElementById('nameInput').focus();
        return;
    }
    if (data.age && data.retirementAge && Number(data.retirementAge) <= Number(data.age)) {
        showToast('Retirement age must be after current age');
        return;
    }
    await StorageService.save('profile', data);
    document.getElementById('avatarInitials').innerText = data.name.charAt(0).toUpperCase();
    showToast('Profile saved');
}

function initBackup() {
    const input = document.getElementById('syncUrlInput');
    const status = document.getElementById('backupStatus');
    const refresh = () => {
        const on = Boolean(StorageService.getSyncUrl());
        status.innerText = on ? 'Backup connected' : 'Backup off';
        status.className = `text-xs px-3 py-1 rounded-full font-medium ${on ? 'text-green-700 bg-green-50' : 'text-gray-500 bg-gray-100'}`;
    };
    input.value = StorageService.getSyncUrl();
    refresh();

    document.getElementById('syncUrlSaveBtn').addEventListener('click', () => {
        try {
            StorageService.setSyncUrl(input.value);
            showToast(input.value.trim() ? 'Backup sheet connected' : 'Backup turned off');
        } catch (e) {
            showToast(e.message);
        }
        refresh();
    });
    const run = (fn, done) => async () => {
        try { await fn(); showToast(done); } catch (e) { showToast(e.message); }
    };
    document.getElementById('pushBtn').addEventListener('click', run(() => StorageService.pushAll(), 'All data uploaded'));
    document.getElementById('pullBtn').addEventListener('click', run(async () => {
        if (!confirm('Replace the data in this browser with the copy in your sheet?')) throw new Error('Restore cancelled');
        await StorageService.pullAll();
        window.location.reload();
    }, 'Restored from sheet'));
}
