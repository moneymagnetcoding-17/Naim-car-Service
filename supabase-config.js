// Supabase Configuration
// Replace with your actual Supabase URL and anon key
const SUPABASE_URL = 'https://qrsaljeanbbupcfsyloz.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFyc2FsamVhbmJidXBjZnN5bG96Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njc2MTY5ODYsImV4cCI6MjA4MzE5Mjk4Nn0.qIL3J4gbuvTFATE-n10xluI4MHKl4AxPG1XiZJWEI48';

// Initialize Supabase client
let supabaseClient;

// Initialize Supabase when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    if (typeof supabase !== 'undefined') {
        console.log('Supabase client already initialized');
    } else {
        initializeSupabase();
    }
});

function initializeSupabase() {
    try {
        // Create Supabase client script dynamically if not already loaded
        if (!document.querySelector('script[src*="supabase"]')) {
            const script = document.createElement('script');
            script.src = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2';
            script.onload = function() {
                createSupabaseClient();
            };
            document.head.appendChild(script);
        } else {
            createSupabaseClient();
        }
    } catch (error) {
        console.error('Error initializing Supabase:', error);
        showToast('Failed to initialize database. Using local storage.', 'error');
    }
}

function createSupabaseClient() {
    try {
        // Check if Supabase is available globally - it might be window.supabase or window._supabase
        const supabaseLib = window.supabase || window._supabase;
        
        if (typeof supabaseLib === 'undefined') {
            console.log('Supabase library not loaded. Using local storage mode.');
            // Don't show error toast, just use local storage
            return;
        }
        
        const { createClient } = supabaseLib;
        
        if (SUPABASE_URL === 'YOUR_SUPABASE_URL_HERE' || SUPABASE_ANON_KEY === 'YOUR_SUPABASE_ANON_KEY_HERE') {
            console.warn('Supabase credentials not configured. Using local storage fallback.');
            return;
        }
        
        supabaseClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
        console.log('Supabase client initialized successfully');
        
        // Set up real-time subscriptions
        setupRealtimeSubscriptions();
        
    } catch (error) {
        console.error('Error creating Supabase client:', error);
        console.log('Using local storage fallback mode');
    }
}

// Database schema setup
const DATABASE_SCHEMA = {
    services: {
        table: 'services',
        columns: `
            id SERIAL PRIMARY KEY,
            customer_name VARCHAR(255) NOT NULL,
            customer_phone VARCHAR(20) NOT NULL,
            customer_email VARCHAR(255),
            car_name VARCHAR(255) NOT NULL,
            service_type VARCHAR(100) NOT NULL,
            issue_description TEXT,
            status VARCHAR(50) DEFAULT 'Pending Approval',
            created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
            updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
        `
    },
    users: {
        table: 'users',
        columns: `
            id SERIAL PRIMARY KEY,
            email VARCHAR(255) UNIQUE NOT NULL,
            name VARCHAR(255) NOT NULL,
            phone VARCHAR(20),
            address TEXT,
            created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
            updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
        `
    }
};

// SQL for creating tables
const CREATE_TABLES_SQL = `
-- Create services table
CREATE TABLE IF NOT EXISTS services (
    id SERIAL PRIMARY KEY,
    customer_name VARCHAR(255) NOT NULL,
    customer_phone VARCHAR(20) NOT NULL,
    customer_email VARCHAR(255),
    car_name VARCHAR(255) NOT NULL,
    service_type VARCHAR(100) NOT NULL,
    issue_description TEXT,
    status VARCHAR(50) DEFAULT 'Pending Approval',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create users table
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL,
    phone VARCHAR(20),
    address TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Add Row Level Security (RLS)
ALTER TABLE services ENABLE ROW LEVEL SECURITY;
ALTER TABLE users ENABLE ROW LEVEL SECURITY;

-- Create policies for services
CREATE POLICY "Users can view their own services" ON services
    FOR SELECT USING (auth.uid()::text = customer_phone);

CREATE POLICY "Users can insert their own services" ON services
    FOR INSERT WITH CHECK (auth.uid()::text = customer_phone);

CREATE POLICY "Users can update their own services" ON services
    FOR UPDATE USING (auth.uid()::text = customer_phone);

-- Create policies for users
CREATE POLICY "Users can view their own profile" ON users
    FOR SELECT USING (auth.uid()::text = phone);

CREATE POLICY "Users can update their own profile" ON users
    FOR UPDATE USING (auth.uid()::text = phone);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_services_status ON services(status);
CREATE INDEX IF NOT EXISTS idx_services_customer_phone ON services(customer_phone);
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
`;

// Function to get setup instructions
function getSupabaseSetupInstructions() {
    return `
    === SUPABASE SETUP INSTRUCTIONS ===
    
    1. Create a new project at https://supabase.com
    2. Go to Project Settings > API
    3. Copy your Project URL and anon key
    4. Replace the placeholder values in supabase-config.js:
       - https://qrsaljeanbbupcfsyloz.supabase.co = 'your-project-url'
       - SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFyc2FsamVhbmJidXBjZnN5bG96Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njc2MTY5ODYsImV4cCI6MjA4MzE5Mjk4Nn0.qIL3J4gbuvTFATE-n10xluI4MHKl4AxPG1XiZJWEI48'
    
    5. In Supabase Dashboard > SQL Editor, run this SQL:
    
    ${CREATE_TABLES_SQL}
    
    6. Enable authentication in Supabase Dashboard > Authentication
    7. Test the connection by refreshing the page
    `;
}

// Export for use in other files
window.SupabaseConfig = {
    supabase: () => supabaseClient,
    isConfigured: () => {
        return supabaseClient !== null && supabaseClient !== undefined;
    },
    setupInstructions: getSupabaseSetupInstructions,
    schema: DATABASE_SCHEMA
};

// Log setup instructions in console
console.log(getSupabaseSetupInstructions());
