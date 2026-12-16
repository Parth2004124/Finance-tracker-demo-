import { StorageService } from './services/storage.js';
import { Chatbot } from './modules/chatbot.js';

const routes = [
    { id: 'profile', title: 'My Profile', icon: 'user', file: './modules/profile.js' },
    { id: 'dashboard', title: 'Dashboard', icon: 'view-grid', file: './modules/dashboard.js' },
    { id: 'emi', title: 'EMI Portfolio', icon: 'home', file: './modules/emi.js' },
    { id: 'expenses', title: 'Expense Tracker', icon: 'credit-card', file: './modules/expenses.js' },
    { id: 'income', title: 'Income Sources', icon: 'currency-rupee', file: './modules/income.js' },
    { id: 'investments', title: 'Investment Portfolio', icon: 'trending-up', file: './modules/investments.js' },
    { id: 'sip', title: 'SIP Calculator', icon: 'chart-bar', file: './modules/sip.js' },
    { id: 'networth', title: 'Net Worth', icon: 'scale', file: './modules/net_worth.js' },
    { id: 'retirement', title: 'Retirement Planner', icon: 'sun', file: './modules/retirement.js' },
    { id: 'insurance', title: 'Insurance Vault', icon: 'shield-check', file: './modules/insurance.js' },
    { id: 'will', title: 'Will Creator', icon: 'document-text', file: './modules/will.js' },
];

const appContent = document.getElementById('app-content');
const sidebarNav = document.getElementById('sidebar-nav');
const mobileNav = document.getElementById('mobile-nav');
const mobileMenu = document.getElementById('mobile-menu');
const mobileMenuPanel = document.getElementById('mobile-menu-panel');

let currentModule = null;

// --- Icons SVG Map ---
const icons = {
    'view-grid': '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z"></path>',
    'home': '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"></path>',
    'credit-card': '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"></path>',
    'currency-rupee': '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 8h6m-5 0a3 3 0 110 6H9l3 3m-3-6h6m6 1a9 9 0 11-18 0 9 9 0 0118 0z"></path>', // Using generic circle for now, rupee symbol specific SVG needed?
    'trending-up': '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"></path>',
    'chart-bar': '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"></path>',
    'scale': '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 6l3 1m0 0l-3 9a5.002 5.002 0 006.001 0M6 7l3 9M6 7l6-2m6 2l3-1m-3 1l-3 9a5.002 5.002 0 006.001 0M18 7l3 9m-3-9l-6-2m0-2v2m0 16V5m0 16H9m3 0h3"></path>',
    'sun': '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"></path>',
    'shield-check': '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"></path>',
    'document-text': '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>',
    'user': '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path>'
};

// --- Initialization ---

let navToken = 0; // increments on every navigation so a slow, stale module load can't overwrite a newer page

function routeFromHash() {
    const hash = window.location.hash.replace('#', '');
    return routes.find(r => r.id === hash) || routes.find(r => r.id === 'dashboard');
}

function init() {
    renderNav();
    setupMobileMenu();
    Chatbot.init();
    // The URL hash is the single source of truth: nav links, in-page links and back/forward all route through here.
    window.addEventListener('hashchange', () => loadRoute(routeFromHash()));
    loadRoute(routeFromHash());
}

function renderNav() {
    const createNavItem = (route, isMobile = false) => {
        const link = document.createElement('a');
        link.href = `#${route.id}`;
        link.className = 'flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group nav-item';
        link.dataset.id = route.id;
        link.innerHTML = `
            <svg class="w-5 h-5 text-gray-400 group-hover:text-indigo-600 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">${icons[route.icon] || icons['home']}</svg>
            <span class="font-medium text-gray-600 group-hover:text-gray-900">${route.title}</span>
        `;
        if (isMobile) link.addEventListener('click', closeMobileMenu);
        return link;
    };

    routes.forEach(route => {
        sidebarNav.appendChild(createNavItem(route));
        mobileNav.appendChild(createNavItem(route, true));
    });
}

function updateActiveNav(id) {
    document.querySelectorAll('.nav-item').forEach(el => {
        const active = el.dataset.id === id;
        el.classList.toggle('bg-indigo-50', active);
        el.querySelector('span').classList.toggle('text-indigo-700', active);
        el.querySelector('span').classList.toggle('text-gray-600', !active);
        el.querySelector('svg').classList.toggle('text-indigo-600', active);
        el.querySelector('svg').classList.toggle('text-gray-400', !active);
    });
}

async function loadRoute(route) {
    const token = ++navToken;
    updateActiveNav(route.id);
    document.title = `${route.title} · Financial Suite`;
    appContent.style.opacity = '0.5';

    try {
        const module = await import(route.file);
        if (token !== navToken) return; // user already moved on

        appContent.innerHTML = '';
        module.render(appContent);
        if (module.init) await module.init();
        currentModule = module;
    } catch (error) {
        if (token !== navToken) return;
        console.error(`Error loading ${route.id}:`, error);
        appContent.innerHTML = '';
        const box = document.createElement('div');
        box.className = 'p-4 text-red-600';
        box.innerText = `Could not load ${route.title}: ${error.message}`;
        appContent.appendChild(box);
    } finally {
        if (token === navToken) appContent.style.opacity = '1';
    }
}

function setupMobileMenu() {
    const btn = document.getElementById('mobile-menu-btn');
    const closeBtn = document.getElementById('close-menu-btn');

    btn.addEventListener('click', () => {
        mobileMenu.classList.remove('hidden');
        setTimeout(() => {
            mobileMenuPanel.classList.remove('translate-x-full');
        }, 10);
    });

    closeBtn.addEventListener('click', closeMobileMenu);
}

function closeMobileMenu() {
    mobileMenuPanel.classList.add('translate-x-full');
    setTimeout(() => {
        mobileMenu.classList.add('hidden');
    }, 300);
}

// Start
init();
