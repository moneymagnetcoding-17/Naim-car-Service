// Enhanced script with Supabase integration
let currentUser = null;
let servicesSubscription = null;

const state = {
    services: [],
    newService: { type: null }
};

window.addEventListener('load', () => {
    // Initialize Supabase first
    setTimeout(() => {
        // Check if Supabase is initialized
        console.log('Checking Supabase configuration...');
        console.log('SupabaseConfig available:', !!window.SupabaseConfig);
        
        if (window.SupabaseConfig) {
            console.log('isConfigured() result:', window.SupabaseConfig.isConfigured());
            console.log('Supabase client:', window.SupabaseConfig.supabase());
        }
        
        if (window.SupabaseConfig && window.SupabaseConfig.isConfigured()) {
            console.log('✅ Supabase is configured and ready');
        } else {
            console.warn('⚠️ Supabase not configured, using local storage');
        }
        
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

async function handleLogin() {
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    
    if (!emailRegex.test(email)) {
        document.getElementById('email-error').style.display = 'block';
        return;
    }

    // Show loading state
    const loginBtn = document.querySelector('#auth-screen .btn-primary');
    const originalText = loginBtn.innerHTML;
    loginBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Logging in...';
    loginBtn.disabled = true;

    try {
        const result = await window.supabaseService.signIn(email, password);
        
        if (result.success) {
            currentUser = result.user;
            showToast("Welcome back!", "success");
            document.getElementById('auth-screen').classList.add('hidden');
            await enterApp();
        } else {
            showToast(result.error || "Login failed", "error");
        }
    } catch (error) {
        showToast("Connection error. Using offline mode.", "error");
        // Fallback to mock auth
        currentUser = { email, name: email.split('@')[0] };
        document.getElementById('auth-screen').classList.add('hidden');
        await enterApp();
    } finally {
        loginBtn.innerHTML = originalText;
        loginBtn.disabled = false;
    }
}

async function enterApp() {
    console.log('enterApp() called');
    document.getElementById('app-container').classList.remove('hidden');
    document.getElementById('bottom-nav').classList.remove('hidden');
    document.getElementById('fab-btn').classList.remove('hidden');
    
    console.log('Plus button should be visible now');
    
    // Update user name display
    if (currentUser && currentUser.email) {
        console.log('Current user:', currentUser);
        console.log('User metadata:', currentUser.user_metadata);
        
        const userName = currentUser.user_metadata?.name || currentUser.email?.split('@')[0] || 'User';
        document.getElementById('user-name').textContent = userName + ' 👋';
        // Keep app name fixed as "Naim's Car Service"
        document.getElementById('profile-name').textContent = "Naim's Car Service";
        
        console.log('Display name set to:', userName);
    }
    
    // Load services from Supabase
    await loadServices();
    
    // Set up real-time subscription
    setupRealtimeSubscription();
}

async function loadServices() {
    try {
        const userPhone = currentUser?.phone || '+91 98765 43210'; // Fallback phone
        const result = await window.supabaseService.getServices(userPhone);
        
        if (result.success) {
            state.services = result.data;
            renderServices();
        } else {
            console.error('Failed to load services:', result.error);
            showToast('Failed to load services', 'error');
        }
    } catch (error) {
        console.error('Error loading services:', error);
        showToast('Using offline mode', 'error');
    }
}

function setupRealtimeSubscription() {
    if (!window.supabaseService.isOnline) return;
    
    const userPhone = currentUser?.phone || '+91 98765 43210';
    
    // Clean up existing subscription
    if (servicesSubscription) {
        servicesSubscription.unsubscribe();
    }
    
    // Set up new subscription
    servicesSubscription = window.supabaseService.subscribeToServices(
        userPhone,
        (payload) => {
            console.log('Real-time update:', payload);
            loadServices(); // Reload services on any change
        }
    );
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
    
    if (recentList) {
        recentList.innerHTML = state.services.slice(0, 2).map(createServiceCard).join('');
    }
    if (allList) {
        allList.innerHTML = state.services.map(createServiceCard).join('');
    }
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

async function submitService(e) {
    e.preventDefault();
    
    const name = document.getElementById('form-name').value;
    const phone = document.getElementById('form-phone').value;
    const email = currentUser?.email || document.getElementById('form-email')?.value || `${name.toLowerCase().replace(' ', '')}@example.com`;
    const carName = document.getElementById('form-car').value;
    const type = state.newService.type;
    const desc = document.getElementById('form-desc').value;

    // Show loading state
    const submitBtn = document.getElementById('apply-btn');
    const originalText = submitBtn.innerHTML;
    submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Submitting...';
    submitBtn.disabled = true;

    try {
        const serviceData = {
            customerName: name,
            customerPhone: phone,
            customerEmail: email,
            carName: carName,
            serviceType: type,
            issueDescription: desc
        };

        const result = await window.supabaseService.createService(serviceData);
        
        if (result.success) {
            closeApplyService();
            document.getElementById('success-screen').classList.remove('hidden');
            await loadServices(); // Reload services
            showToast('Service request submitted successfully!', 'success');
        } else {
            showToast(result.error || 'Failed to submit service request', 'error');
        }
    } catch (error) {
        console.error('Error submitting service:', error);
        showToast('Submission failed. Please try again.', 'error');
    } finally {
        submitBtn.innerHTML = originalText;
        submitBtn.disabled = false;
    }
}

function finishSuccessFlow() {
    document.getElementById('success-screen').classList.add('hidden');
    switchTab('my-services');
}

async function simulateMechanicApproval(id) {
    try {
        const result = await window.supabaseService.updateServiceStatus(id, 'Approved');
        
        if (result.success) {
            showToast("Mechanic Approved Request!", "success");
            await loadServices(); // Reload to show updated status
        } else {
            showToast('Failed to update service status', 'error');
        }
    } catch (error) {
        console.error('Error approving service:', error);
        showToast('Approval failed. Please try again.', 'error');
    }
}

function showToast(message, type = "success") {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    const icon = type === 'success' ? '<i class="fa-solid fa-circle-check"></i>' : '<i class="fa-solid fa-circle-exclamation"></i>';
    toast.innerHTML = `${icon} <span>${message}</span>`;
    container.appendChild(toast);
    setTimeout(() => { 
        toast.style.opacity = '0'; 
        setTimeout(() => toast.remove(), 300); 
    }, 3000);
}

// Cleanup on page unload
window.addEventListener('beforeunload', () => {
    if (servicesSubscription) {
        servicesSubscription.unsubscribe();
    }
});

// Handle connection status
window.addEventListener('online', () => {
    showToast('Connection restored', 'success');
    loadServices();
});

window.addEventListener('offline', () => {
    showToast('Offline mode activated', 'error');
});

// Auth functions for HTML buttons
async function handleAuth() {
    const authTitle = document.getElementById('auth-title').textContent;
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;
    const name = document.getElementById('login-name').value;
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    
    // Validate email
    if (!emailRegex.test(email)) {
        document.getElementById('email-error').style.display = 'block';
        return;
    } else {
        document.getElementById('email-error').style.display = 'none';
    }
    
    // Validate name for signup
    if (authTitle !== 'Login' && authTitle !== 'Sign In') {
        if (!name || name.trim().length < 2) {
            showToast('Please enter your full name', 'error');
            return;
        }
    }

    // Show loading state
    const loginBtn = document.querySelector('#auth-screen .btn-primary');
    const originalText = loginBtn.innerHTML;
    loginBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Processing...';
    loginBtn.disabled = true;

    try {
        let result;
        
        if (authTitle === 'Login' || authTitle === 'Sign In') {
            result = await window.supabaseService.signIn(email, password);
        } else {
            // For sign up, get name from the form field
            const name = document.getElementById('login-name').value || email.split('@')[0];
            result = await window.supabaseService.signUp(email, password, name);
            
            // Store the name for immediate display
            if (result.success) {
                result.user.user_metadata = { name };
            }
        }
        
        if (result.success) {
            currentUser = result.user;
            showToast(`${authTitle} successful!`, 'success');
            
            // Hide auth screen and show main app
            document.getElementById('auth-screen').classList.add('hidden');
            document.getElementById('app-container').classList.remove('hidden');
            
            // Load services and setup real-time
            loadServices();
            setupRealtimeSubscription();
        } else {
            showToast(result.error || 'Authentication failed', 'error');
        }
    } catch (error) {
        console.error('Auth error:', error);
        showToast('Authentication failed. Please try again.', 'error');
    } finally {
        // Restore button state
        loginBtn.innerHTML = originalText;
        loginBtn.disabled = false;
    }
}

function toggleAuthMode() {
    const authTitle = document.getElementById('auth-title');
    const authBtnText = document.getElementById('auth-btn-text');
    const authSwitchText = document.getElementById('auth-switch-text');
    const authToggle = document.getElementById('auth-toggle');
    const nameField = document.getElementById('login-name');
    
    if (authTitle.textContent === 'Login') {
        authTitle.textContent = 'Sign Up';
        authBtnText.textContent = 'Sign Up';
        authSwitchText.textContent = 'Already have an account?';
        authToggle.textContent = 'Login';
        nameField.style.display = 'block';
    } else {
        authTitle.textContent = 'Login';
        authBtnText.textContent = 'Login';
        authSwitchText.textContent = "Don't have an account?";
        authToggle.textContent = 'Sign up';
        nameField.style.display = 'none';
    }
}

function showCreateAccount() {
    // Switch to sign up mode
    const authTitle = document.getElementById('auth-title');
    const authBtnText = document.getElementById('auth-btn-text');
    const authSwitchText = document.getElementById('auth-switch-text');
    const authToggle = document.getElementById('auth-toggle');
    const nameField = document.getElementById('login-name');
    
    authTitle.textContent = 'Create Account';
    authBtnText.textContent = 'Sign Up';
    authSwitchText.textContent = 'Already have an account?';
    authToggle.textContent = 'Login';
    nameField.style.display = 'block';
    
    showToast('Fill in your details to create an account', 'info');
}
