# Naim's Car Service App

A fully functional car service management web application that matches the design shown in the provided images.

## Features

### 🏠 Landing Page
- Welcome screen with mechanic image
- Location warning banner (Mumbai service restriction)
- "Get Started" button to navigate to login

### 🔐 Login Screen
- Dark themed login interface
- Email and password input fields with icons
- Form validation
- Smooth navigation to home screen

### 📱 Home Screen
- User greeting with personalized message
- Location banner showing service restriction
- Recent requests list with status indicators
- Bottom navigation bar
- Floating action button for adding new requests

### 🔧 Services Screen
- List of all car services
- Status indicators (APPROVED/PENDING)
- "Simulate Mechanic Answer" functionality
- Service scheduling confirmations

### 👤 Profile Screen
- User profile information
- Profile picture with green border
- Menu items: My Cars, Notifications, Contact Support
- Bottom navigation with active state indicators

## Technical Implementation

### Technologies Used
- **HTML5** - Semantic markup
- **CSS3** - Modern styling with flexbox/grid
- **JavaScript (ES6+)** - Interactive functionality
- **Google Fonts** - Inter font family

### Key Features
- **Responsive Design**: Works on mobile, tablet, and desktop
- **Dark Theme**: Consistent dark UI across all screens
- **Smooth Transitions**: Hover effects and page transitions
- **Form Validation**: Email validation and required field checks
- **Interactive Elements**: Click handlers, status updates, navigation

### File Structure
```
naimcarservice/
├── index.html          # Main HTML file with all screens
├── styles.css          # Complete styling for all components
├── script.js           # JavaScript functionality and interactions
└── README.md           # This file
```

## Getting Started

1. **Open the Application**
   - Simply open `index.html` in any modern web browser
   - No server or build process required

2. **Navigate Through the App**
   - Start at the landing page
   - Click "Get Started" to go to login
   - Login with any email/password to access the main app
   - Use bottom navigation to switch between Home, Services, and Profile

3. **Interactive Features**
   - Click the floating action button (+) to add new services
   - Use "Simulate Mechanic Answer" to approve pending services
   - Navigate between screens using the bottom navigation
   - All buttons and interactive elements are fully functional

## Design Highlights

### Color Scheme
- **Primary Green**: #4CAF50 (buttons, active states, accents)
- **Warning Yellow**: #FFC107 (location banners)
- **Dark Background**: #000000, #121212, #1a1a1a
- **White Text**: #ffffff for readability

### Typography
- **Font Family**: Inter (Google Fonts)
- **Weights**: 400, 500, 600, 700 for hierarchy
- **Sizes**: Responsive scaling from 0.75rem to 2rem

### Layout
- **Mobile-First**: Designed for mobile screens (375px width)
- **Responsive**: Adapts to tablet and desktop sizes
- **Component-Based**: Reusable patterns for cards, buttons, navigation

## Browser Compatibility

The app is compatible with all modern browsers:
- Chrome 60+
- Firefox 55+
- Safari 12+
- Edge 79+

## Future Enhancements

Potential features that could be added:
- Real backend integration
- User authentication system
- Service booking calendar
- Payment processing
- Push notifications
- GPS integration for service locations
- Mechanic availability tracking

## Support

For any questions or issues with the application, please refer to the code comments in the respective files or reach out for support.
