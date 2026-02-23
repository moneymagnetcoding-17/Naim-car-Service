// Navigation between pages
function showPage(pageId) {
    // Hide all pages
    const pages = document.querySelectorAll('.page');
    pages.forEach(page => {
        page.classList.remove('active');
    });
    
    // Show the selected page
    const selectedPage = document.getElementById(pageId);
    if (selectedPage) {
        selectedPage.classList.add('active');
    }
}

// Initialize the app
document.addEventListener('DOMContentLoaded', function() {
    // Show landing page by default
    showPage('landing-page');
    
    // Add click handlers for navigation items
    const navItems = document.querySelectorAll('.nav-item');
    navItems.forEach(item => {
        item.addEventListener('click', function() {
            // Remove active class from all nav items
            navItems.forEach(nav => nav.classList.remove('active'));
            // Add active class to clicked item
            this.classList.add('active');
        });
    });
    
    // Add click handler for floating action button
    const fabButtons = document.querySelectorAll('.fab');
    fabButtons.forEach(fab => {
        fab.addEventListener('click', function() {
            showPage('service-request-page');
        });
    });
    
    // Add click handlers for menu items
    const menuItems = document.querySelectorAll('.menu-item');
    menuItems.forEach(item => {
        item.addEventListener('click', function() {
            const itemText = this.querySelector('span:last-child').textContent;
            alert(`${itemText} functionality would be implemented here`);
        });
    });
    
    // Add click handler for simulate button
    const simulateBtn = document.querySelector('.simulate-btn');
    if (simulateBtn) {
        simulateBtn.addEventListener('click', function() {
            // Simulate mechanic approval
            const statusElement = this.parentElement.querySelector('.status.pending');
            if (statusElement) {
                statusElement.textContent = 'APPROVED';
                statusElement.classList.remove('pending');
                statusElement.classList.add('approved');
                
                // Add success message
                const successMessage = document.createElement('p');
                successMessage.className = 'service-message';
                successMessage.textContent = 'Service Scheduled Successfully.';
                this.parentElement.appendChild(successMessage);
                
                // Remove simulate button
                this.remove();
            }
        });
    }
    
    // Form validation for login
    const loginBtn = document.querySelector('.login-btn');
    if (loginBtn) {
        loginBtn.addEventListener('click', function(e) {
            e.preventDefault();
            
            const emailInput = document.querySelector('input[type="email"]');
            const passwordInput = document.querySelector('input[type="password"]');
            
            if (!emailInput.value || !passwordInput.value) {
                alert('Please fill in all fields');
                return;
            }
            
            // Simple email validation
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(emailInput.value)) {
                alert('Please enter a valid email address');
                return;
            }
            
            // Navigate to home page
            showPage('home-page');
        });
    }

    // Service type selection
    const serviceTypeBtns = document.querySelectorAll('.service-type-btn');
    serviceTypeBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            // Remove selected class from all buttons
            serviceTypeBtns.forEach(b => b.classList.remove('selected'));
            // Add selected class to clicked button
            this.classList.add('selected');
        });
    });
});

// Submit service request function
function submitServiceRequest() {
    const fullName = document.getElementById('fullName');
    const phoneNumber = document.getElementById('phoneNumber');
    const address = document.getElementById('address');
    const email = document.getElementById('email');
    const carInput = document.getElementById('carInput');
    const issueDescription = document.getElementById('issueDescription');
    const selectedService = document.querySelector('.service-type-btn.selected');
    
    // Validate personal details
    if (!fullName.value.trim()) {
        alert('Please enter your full name');
        fullName.focus();
        return;
    }
    
    if (!phoneNumber.value.trim()) {
        alert('Please enter your phone number');
        phoneNumber.focus();
        return;
    }
    
    // Validate phone number format (basic)
    const phoneRegex = /^[+]?[\d\s\-\(\)]+$/;
    if (!phoneRegex.test(phoneNumber.value)) {
        alert('Please enter a valid phone number');
        phoneNumber.focus();
        return;
    }
    
    if (!address.value.trim()) {
        alert('Please enter your address');
        address.focus();
        return;
    }
    
    if (!email.value.trim()) {
        alert('Please enter your email address');
        email.focus();
        return;
    }
    
    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.value)) {
        alert('Please enter a valid email address');
        email.focus();
        return;
    }
    
    // Validate car details
    if (!carInput.value.trim()) {
        alert('Please enter your car details');
        carInput.focus();
        return;
    }
    
    if (!selectedService) {
        alert('Please select a service type');
        return;
    }
    
    if (!issueDescription.value.trim()) {
        alert('Please describe the issue');
        issueDescription.focus();
        return;
    }
    
    // Show success page
    showPage('request-sent-page');
    
    // Reset form
    fullName.value = '';
    phoneNumber.value = '';
    address.value = '';
    email.value = '';
    carInput.value = '';
    issueDescription.value = '';
    serviceTypeBtns.forEach(btn => btn.classList.remove('selected'));
}

// Add smooth transitions
document.addEventListener('DOMContentLoaded', function() {
    const style = document.createElement('style');
    style.textContent = `
        .page {
            transition: opacity 0.3s ease-in-out;
        }
        
        .request-item, .service-item, .menu-item {
            transition: transform 0.2s ease, background-color 0.2s ease;
        }
        
        .request-item:hover, .service-item:hover, .menu-item:hover {
            transform: translateY(-2px);
        }
        
        .nav-item {
            transition: color 0.2s ease;
        }
        
        .fab {
            transition: transform 0.2s ease, background-color 0.2s ease;
        }
        
        .fab:hover {
            transform: scale(1.1);
        }
        
        .fab:active {
            transform: scale(0.95);
        }
        
        .service-type-btn {
            transition: all 0.3s ease;
        }
        
        .service-type-btn:hover {
            transform: translateY(-2px);
        }
        
        .service-type-btn.selected {
            transform: scale(1.05);
        }
    `;
    document.head.appendChild(style);
});
