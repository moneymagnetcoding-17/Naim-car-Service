const state = {
    services: [
        { id: 1, car: "Maruti Swift", type: "Denting Painting", date: "Nov 01, 2023", status: "Approved" },
        { id: 2, car: "Honda City", type: "AC Work", date: "Nov 05, 2023", status: "Pending Approval" }
    ],
    newService: { type: null }
};

window.addEventListener('load', () => {
    setTimeout(() => {
        document.getElementById('splash-screen').classList.add('hidden');
        document.getElementById('welcome-screen').classList.remove('hidden');
    }, 2500);
});

function navigateTo(screenId) {
    document.getElementById('welcome-screen').classList.add('hidden');
    document.getElementById('auth-screen').classList.add('hidden');
    if (screenId === 'auth') {
        document.getElementById('auth-screen').classList.remove('hidden');
    }
}

function handleLogin() {
    const email = document.getElementById('login-email').value;
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        document.getElementById('email-error').style.display = 'block';
        return;
    }
    showToast("Welcome back, Naim!", "success");
    document.getElementById('auth-screen').classList.add('hidden');
    enterApp();
}

function enterApp() {
    document.getElementById('app-container').classList.remove('hidden');
    document.getElementById('bottom-nav').classList.remove('hidden');
    document.getElementById('fab-btn').classList.remove('hidden');
    renderServices();
}

function switchTab(tabName) {
    document.querySelectorAll('.nav-item').forEach(t => t.classList.remove('active'));
    document.getElementById('home-screen').classList.add('hidden');
    document.getElementById('my-services-screen').classList.add('hidden');
    document.getElementById('profile-screen').classList.add('hidden');

    document.getElementById(`${tabName}-screen`).classList.remove('hidden');
    
    if(tabName === 'home') document.querySelector('.nav-item:nth-child(1)').classList.add('active');
    if(tabName === 'my-services') document.querySelector('.nav-item:nth-child(2)').classList.add('active');
    if(tabName === 'profile') document.querySelector('.nav-item:nth-child(3)').classList.add('active');
}

function getStatusClass(status) {
    if (status === 'Pending Approval') return 'pending';
    return 'approved';
}

function createServiceCard(service) {
    let actionHTML = '';
    if (service.status === 'Pending Approval') {
        actionHTML = `
            <button onclick="simulateMechanicApproval(${service.id})" style="margin-top:10px; font-size:0.75rem; background:#333; color:#FACC15; border:1px solid #FACC15; padding:5px 10px; border-radius:4px; cursor:pointer;">
                <i class="fa-solid fa-wrench"></i> Simulate Mechanic Answer
            </button>
        `;
    } else if (service.status === 'Approved') {
        actionHTML = `
            <div style="margin-top:10px; font-size:0.85rem; color:var(--status-green);">
                <i class="fa-solid fa-circle-check"></i> Service Scheduled Successfully.
            </div>
        `;
    }

    return `
    <div class="service-card ${getStatusClass(service.status)}">
        <div class="card-header" style="display:flex; justify-content:space-between; margin-bottom:8px;">
            <span class="car-name">${service.car}</span>
            <span class="service-date text-slate">${service.date}</span>
        </div>
        <div>
            <div style="font-size:0.9rem; margin-bottom:4px;">${service.type}</div>
            <div class="status-badge ${getStatusClass(service.status)}">${service.status}</div>
        </div>
        ${actionHTML}
    </div>
    `;
}

function renderServices() {
    const recentList = document.getElementById('recent-services-list');
    const allList = document.getElementById('all-services-list');
    
    recentList.innerHTML = state.services.slice(0, 2).map(createServiceCard).join('');
    allList.innerHTML = state.services.map(createServiceCard).join('');
}

function openApplyService() {
    document.getElementById('apply-service-overlay').classList.remove('hidden');
    document.getElementById('service-form').reset();
    document.querySelectorAll('.type-option').forEach(t => t.classList.remove('selected'));
    state.newService.type = null;
    document.getElementById('apply-btn').disabled = true;
}

function closeApplyService() {
    document.getElementById('apply-service-overlay').classList.add('hidden');
}

function selectServiceType(el, type) {
    document.querySelectorAll('.type-option').forEach(t => t.classList.remove('selected'));
    el.classList.add('selected');
    state.newService.type = type;
    document.getElementById('form-service-type').value = type;
    document.getElementById('apply-btn').disabled = false;
}

function submitService(e) {
    e.preventDefault();
    
    const name = document.getElementById('form-name').value;
    const phone = document.getElementById('form-phone').value;
    const carName = document.getElementById('form-car').value;
    const type = state.newService.type;
    const desc = document.getElementById('form-desc').value;

    const newRequest = {
        id: state.services.length + 1,
        customerName: name,
        customerPhone: phone,
        car: carName,
        type: type,
        date: new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' }),
        status: 'Pending Approval'
    };

    state.services.unshift(newRequest);
    closeApplyService();
    document.getElementById('success-screen').classList.remove('hidden');
    renderServices();
}

function finishSuccessFlow() {
    document.getElementById('success-screen').classList.add('hidden');
    switchTab('my-services');
}

function simulateMechanicApproval(id) {
    const service = state.services.find(s => s.id === id);
    if (service) {
        service.status = 'Approved';
        showToast("Mechanic Approved Request!", "success");
        renderServices();
    }
}

function showToast(message, type = "success") {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    const icon = type === 'success' ? '<i class="fa-solid fa-circle-check"></i>' : '<i class="fa-solid fa-circle-exclamation"></i>';
    toast.innerHTML = `${icon} <span>${message}</span>`;
    container.appendChild(toast);
    setTimeout(() => { toast.style.opacity = '0'; setTimeout(() => toast.remove(), 300); }, 3000);
}
