// Supabase Service Layer
class SupabaseService {
    constructor() {
        this.supabase = null;
        this.isOnline = false;
        this.initializeClient();
    }

    async initializeClient() {
        try {
            // Wait for Supabase to be available
            if (window.SupabaseConfig && window.SupabaseConfig.isConfigured()) {
                this.supabase = window.SupabaseConfig.supabase();
                this.isOnline = true;
                console.log('Supabase service initialized');
            } else {
                console.warn('Supabase not configured, using local storage');
                this.isOnline = false;
            }
        } catch (error) {
            console.error('Failed to initialize Supabase service:', error);
            this.isOnline = false;
        }
    }

    // Authentication methods
    async signIn(email, password) {
        if (!this.isOnline) {
            return this.mockAuth(email);
        }

        try {
            const { data, error } = await this.supabase.auth.signInWithPassword({
                email,
                password
            });

            if (error) throw error;
            return { success: true, user: data.user };
        } catch (error) {
            console.error('Sign in error:', error);
            return { success: false, error: error.message };
        }
    }

    async signUp(email, password, name) {
        if (!this.isOnline) {
            return this.mockAuth(email);
        }

        try {
            const { data, error } = await this.supabase.auth.signUp({
                email,
                password,
                options: {
                    data: { name }
                }
            });

            if (error) throw error;
            return { success: true, user: data.user };
        } catch (error) {
            console.error('Sign up error:', error);
            return { success: false, error: error.message };
        }
    }

    async signOut() {
        if (!this.isOnline) {
            localStorage.removeItem('currentUser');
            return { success: true };
        }

        try {
            const { error } = await this.supabase.auth.signOut();
            if (error) throw error;
            return { success: true };
        } catch (error) {
            console.error('Sign out error:', error);
            return { success: false, error: error.message };
        }
    }

    // Service CRUD operations
    async createService(serviceData) {
        if (!this.isOnline) {
            return this.createServiceLocal(serviceData);
        }

        try {
            const { data, error } = await this.supabase
                .from('services')
                .insert([{
                    customer_name: serviceData.customerName,
                    customer_phone: serviceData.customerPhone,
                    customer_email: serviceData.customerEmail,
                    car_name: serviceData.carName,
                    service_type: serviceData.serviceType,
                    issue_description: serviceData.issueDescription,
                    status: 'Pending Approval'
                }])
                .select();

            if (error) throw error;
            return { success: true, data: data[0] };
        } catch (error) {
            console.error('Create service error:', error);
            return { success: false, error: error.message };
        }
    }

    async getServices(userPhone) {
        if (!this.isOnline) {
            return this.getServicesLocal(userPhone);
        }

        try {
            const { data, error } = await this.supabase
                .from('services')
                .select('*')
                .eq('customer_phone', userPhone)
                .order('created_at', { ascending: false });

            if (error) throw error;
            return { success: true, data: this.formatServices(data) };
        } catch (error) {
            console.error('Get services error:', error);
            return { success: false, error: error.message };
        }
    }

    async updateServiceStatus(serviceId, status) {
        if (!this.isOnline) {
            return this.updateServiceStatusLocal(serviceId, status);
        }

        try {
            const { data, error } = await this.supabase
                .from('services')
                .update({ 
                    status,
                    updated_at: new Date().toISOString()
                })
                .eq('id', serviceId)
                .select();

            if (error) throw error;
            return { success: true, data: data[0] };
        } catch (error) {
            console.error('Update service error:', error);
            return { success: false, error: error.message };
        }
    }

    // User profile operations
    async updateUserProfile(userData) {
        if (!this.isOnline) {
            return this.updateUserProfileLocal(userData);
        }

        try {
            const { data, error } = await this.supabase
                .from('users')
                .upsert({
                    email: userData.email,
                    name: userData.name,
                    phone: userData.phone,
                    address: userData.address,
                    updated_at: new Date().toISOString()
                })
                .select();

            if (error) throw error;
            return { success: true, data: data[0] };
        } catch (error) {
            console.error('Update profile error:', error);
            return { success: false, error: error.message };
        }
    }

    // Real-time subscriptions
    subscribeToServices(userPhone, callback) {
        if (!this.isOnline) return null;

        return this.supabase
            .channel('services_changes')
            .on(
                'postgres_changes',
                {
                    event: '*',
                    schema: 'public',
                    table: 'services',
                    filter: `customer_phone=eq.${userPhone}`
                },
                callback
            )
            .subscribe();
    }

    // Local storage fallback methods
    mockAuth(email) {
        const user = {
            id: Date.now(),
            email: email,
            name: email.split('@')[0],
            created_at: new Date().toISOString()
        };
        localStorage.setItem('currentUser', JSON.stringify(user));
        return { success: true, user };
    }

    createServiceLocal(serviceData) {
        const services = JSON.parse(localStorage.getItem('services') || '[]');
        const newService = {
            id: Date.now(),
            ...serviceData,
            status: 'Pending Approval',
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
        };
        services.unshift(newService);
        localStorage.setItem('services', JSON.stringify(services));
        return { success: true, data: newService };
    }

    getServicesLocal(userPhone) {
        const services = JSON.parse(localStorage.getItem('services') || '[]');
        const userServices = services.filter(s => s.customerPhone === userPhone);
        return { success: true, data: this.formatServices(userServices) };
    }

    updateServiceStatusLocal(serviceId, status) {
        const services = JSON.parse(localStorage.getItem('services') || '[]');
        const index = services.findIndex(s => s.id == serviceId);
        if (index !== -1) {
            services[index].status = status;
            services[index].updated_at = new Date().toISOString();
            localStorage.setItem('services', JSON.stringify(services));
            return { success: true, data: services[index] };
        }
        return { success: false, error: 'Service not found' };
    }

    updateUserProfileLocal(userData) {
        const profiles = JSON.parse(localStorage.getItem('userProfiles') || '{}');
        profiles[userData.email] = {
            ...userData,
            updated_at: new Date().toISOString()
        };
        localStorage.setItem('userProfiles', JSON.stringify(profiles));
        return { success: true, data: userData };
    }

    // Helper methods
    formatServices(services) {
        return services.map(service => ({
            id: service.id,
            customerName: service.customer_name,
            customerPhone: service.customer_phone,
            customerEmail: service.customer_email,
            car: service.car_name,
            type: service.service_type,
            issueDescription: service.issue_description,
            status: service.status,
            date: new Date(service.created_at).toLocaleDateString('en-US', { 
                month: 'short', 
                day: '2-digit', 
                year: 'numeric' 
            })
        }));
    }

    getCurrentUser() {
        if (this.isOnline && this.supabase) {
            return this.supabase.auth.getUser();
        }
        const user = localStorage.getItem('currentUser');
        return user ? JSON.parse(user) : null;
    }
}

// Create global instance
window.supabaseService = new SupabaseService();
