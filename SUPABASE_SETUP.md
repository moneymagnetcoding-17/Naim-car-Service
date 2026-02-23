# Supabase Integration Setup Guide

## 🚀 Quick Setup

### 1. Create Supabase Project
1. Go to [supabase.com](https://supabase.com)
2. Click "Start your project" 
3. Sign up/login with GitHub/Google
4. Create a new project (choose a region close to your users)

### 2. Get Your Credentials
1. Go to Project Settings → API
2. Copy your **[Project URL](https://qrsaljeanbbupcfsyloz.supabase.co)** 
3. Copy your **eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFyc2FsamVhbmJidXBjZnN5bG96Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njc2MTY5ODYsImV4cCI6MjA4MzE5Mjk4Nn0.qIL3J4gbuvTFATE-n10xluI4MHKl4AxPG1XiZJWEI48** key

### 3. Configure Your App
Open `supabase-config.js` and replace:
```javascript
const SUPABASE_URL = 'https://qrsaljeanbbupcfsyloz.supabase.co';        
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFyc2FsamVhbmJidXBjZnN5bG96Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njc2MTY5ODYsImV4cCI6MjA4MzE5Mjk4Nn0.qIL3J4gbuvTFATE-n10xluI4MHKl4AxPG1XiZJWEI48'; 
### 4. Set Up Database
In Supabase Dashboard → SQL Editor, run this SQL:

```sql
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

-- Enable Row Level Security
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

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_services_status ON services(status);
CREATE INDEX IF NOT EXISTS idx_services_customer_phone ON services(customer_phone);
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
```

### 5. Enable Authentication
1. Go to Authentication → Settings
2. Enable "Email auth"
3. Configure your site URL in "Site URL"

## 📱 File Structure

```
naimcarservice/
├── premium.html              # Main app with Supabase integration
├── supabase-config.js        # Supabase configuration
├── supabase-service.js      # Database service layer
├── supabase-script.js       # Enhanced app logic
├── premium-styles.css       # Styling
└── SUPABASE_SETUP.md       # This file
```

## 🎯 Features

### ✅ Real-time Updates
- Live service status updates
- Instant notifications
- Automatic data synchronization

### ✅ Offline Support
- Local storage fallback
- Automatic sync when online
- Graceful degradation

### ✅ Security
- Row Level Security (RLS)
- User data isolation
- Secure API access

### ✅ Performance
- Optimized queries
- Database indexes
- Efficient real-time subscriptions

## 🔧 Testing

### Test Online Mode
1. Configure Supabase credentials
2. Open `premium.html` in browser
3. Check console for "Supabase client initialized successfully"

### Test Offline Mode
1. Use app without configuring Supabase
2. Should work with local storage
3. Shows "Using offline mode" message

### Test Real-time Updates
1. Open app in two browser windows
2. Submit service request in one window
3. Should appear in both windows

## 🚨 Troubleshooting

### Common Issues

**"Supabase not configured"**
- Check your URL and anon key in `supabase-config.js`
- Ensure you've copied the correct credentials

**"Permission denied" errors**
- Run the SQL setup in Supabase Dashboard
- Check that RLS policies are created correctly

**Real-time not working**
- Ensure your project has Realtime enabled
- Check browser console for WebSocket errors

**CORS issues**
- Add your domain to Supabase CORS settings
- Check you're using HTTPS in production

### Debug Mode
Add this to your browser console to enable debug logging:
```javascript
localStorage.setItem('supabase-debug', 'true');
```

## 📊 Monitoring

### Supabase Dashboard
- Monitor API usage
- Check database performance
- View authentication logs
- Track real-time connections

### Local Debugging
- Check browser console for errors
- Monitor Network tab for API calls
- Verify localStorage for offline data

## 🔐 Security Best Practices

1. **Never expose service role keys** in client-side code
2. **Use Row Level Security** for all tables
3. **Validate input** on both client and server
4. **Implement rate limiting** in production
5. **Use HTTPS** in production
6. **Regularly rotate** your API keys

## 🚀 Deployment

### Production Setup
1. Create production Supabase project
2. Update credentials for production
3. Enable additional security features
4. Set up monitoring and alerts
5. Test thoroughly before launch

### Environment Variables
For production, consider using environment variables:
```javascript
const SUPABASE_URL = process.env.SUPABASE_URL || 'https://qrsaljeanbbupcfsyloz.supabase.co';
const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFyc2FsamVhbmJidXBjZnN5bG96Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njc2MTY5ODYsImV4cCI6MjA4MzE5Mjk4Nn0.qIL3J4gbuvTFATE-n10xluI4MHKl4AxPG1XiZJWEI48';
```

## 📞 Support

If you encounter issues:
1. Check the browser console for errors
2. Verify your Supabase setup
3. Test with the provided SQL
4. Check this guide for common solutions

For Supabase-specific issues, visit [supabase.com/docs](https://supabase.com/docs)
