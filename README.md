# SpotHome - Real Estate Platform

A production-ready, highly-performant React Native application for real estate listings and lead generation, built with professional developer standards, clean architecture, and modern best practices.

## 🏗️ Architecture

### Atom Architecture (Feature-Based Modular Structure)

```
src/
  app/
    store.ts              # Redux store configuration
    hooks.ts              # Typed Redux hooks
    navigation/           # Navigation setup
  modules/
    auth/                 # Authentication module
    home/                 # Home feed module
    listings/             # Property listings module
    builder/              # Builder projects module
    broker/               # Broker dashboard module
    leads/                # Lead management module
    payments/             # Payments & IAP module
    notifications/        # Push notifications module
    profile/              # User profile module
  shared/
    components/           # Reusable UI components
    hooks/                # Shared React hooks
    utils/                # Utility functions
    services/             # Firebase services
    constants/            # App constants
    theme/                # Theming system
    types/                # TypeScript types
```

## 🚀 Tech Stack

### Mobile App
- **React Native CLI** (No Expo)
- **TypeScript** (strict mode)
- **React Navigation v6**
- **Redux Toolkit + RTK Query**
- **React Native IAP**
- **React Native Maps**
- **React Native Image Picker**
- **React Native Reanimated**
- **React Native Async Storage**
- **React Native Device Info**

### Backend
- **Firebase Firestore** - Database
- **Firebase Auth** - Phone OTP Authentication
- **Firebase Storage** - Image/File storage
- **Firebase Cloud Messaging** - Push notifications
- **Firebase Cloud Functions** - Serverless backend
- **Firebase Admin SDK** - Admin operations

## 📦 Installation

### Prerequisites
- Node.js >= 20
- React Native CLI
- iOS: Xcode 14+
- Android: Android Studio with Android SDK

### Setup

1. **Clone the repository**
```bash
git clone <repository-url>
cd SpotHome
```

2. **Install dependencies**
```bash
npm install
# or
yarn install
```

3. **iOS Setup**
```bash
cd ios
pod install
cd ..
```

4. **Configure Firebase**
   - Create a Firebase project
   - Download `google-services.json` (Android) and `GoogleService-Info.plist` (iOS)
   - Place them in the appropriate directories
   - Update Firebase configuration in `src/shared/services/firebase.ts`

5. **Configure Environment Variables**
   - Create `.env` file (see `.env.example`)
   - Add your Firebase configuration

6. **Run the app**
```bash
# iOS
npm run ios

# Android
npm run android
```

## 🔥 Firebase Setup

### 1. Create Firebase Project
1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Create a new project
3. Enable Authentication (Phone)
4. Create Firestore database
5. Enable Storage
6. Enable Cloud Messaging

### 2. Deploy Cloud Functions
```bash
cd functions
npm install
npm run deploy
```

### 3. Deploy Firestore Rules
```bash
firebase deploy --only firestore:rules
```

### 4. Deploy Firestore Indexes
```bash
firebase deploy --only firestore:indexes
```

## 📱 Features

### Authentication
- ✅ Phone OTP Login
- ✅ Role Selection (Owner, Broker, Builder, Tenant)
- ✅ Secure Session Management
- ✅ Token Refresh

### Property Listings
- ✅ Add/Edit Property Listings
- ✅ Property Details View
- ✅ My Listings Management
- ✅ Image Upload to Firebase Storage
- ✅ Property Search & Filters
- ✅ Infinite Scroll with Pagination
- ✅ Boost Listings (IAP)

### Builder Projects
- ✅ Add/Edit Builder Projects
- ✅ Project Details
- ✅ Builder Dashboard
- ✅ Featured Projects

### Lead Management
- ✅ Lead Scoring System (0-100)
- ✅ Lead Distribution Algorithm
- ✅ Lead Status Tracking
- ✅ Lead Categories (Hot, Warm, Cold)
- ✅ Lead Follow-up System

### In-App Purchases
- ✅ Boost Plans (Basic, Super, Ultra)
- ✅ Subscription Plans (Pro, Premium)
- ✅ Lead Packs (10, 50, 100 leads)
- ✅ Receipt Validation

### Notifications
- ✅ Push Notifications (FCM)
- ✅ Background & Foreground Handlers
- ✅ Notification Click Actions
- ✅ Notification History

### Performance Optimizations
- ✅ FlatList with `getItemLayout` and `removeClippedSubviews`
- ✅ Image Caching & Lazy Loading
- ✅ Debounced Search
- ✅ Memoized Components (React.memo, useCallback, useMemo)
- ✅ RTK Query Caching & Invalidation
- ✅ Offline Support (AsyncStorage + Cache)
- ✅ Optimized Firestore Queries

## 🎨 UI/UX Features

- ✅ Dark Mode Support
- ✅ Dynamic Theming
- ✅ Custom Toast System
- ✅ Custom Modal System
- ✅ Skeleton Loaders
- ✅ Empty States
- ✅ Error Boundaries
- ✅ Pull-to-Refresh
- ✅ Infinite Scroll

## 🔐 Security

- ✅ Firestore Security Rules
- ✅ Authentication Required for Sensitive Operations
- ✅ Role-Based Access Control
- ✅ Secure Payment Processing
- ✅ Input Validation

## 📊 Lead Scoring Model

The lead scoring system calculates a score from 0-100 based on:

- **Phone Validity** (20 points): Valid Indian phone number
- **Budget Match** (15 points): Budget aligns with property price
- **Location Match** (15 points): Preferred location matches
- **Intent Score** (20 points): User engagement indicators
- **Engagement Score** (10 points): App usage patterns
- **Behaviour Score** (10 points): User behavior analysis

**Categories:**
- **Hot**: Score >= 60
- **Warm**: Score >= 40
- **Cold**: Score < 40

## 💰 Pricing

### Boost Plans
- **Basic**: ₹79 (7 days)
- **Super**: ₹149 (15 days)
- **Ultra**: ₹299 (30 days)

### Subscriptions
- **Pro**: ₹299/month
- **Premium**: ₹999/month

### Lead Packs
- **10 leads**: ₹199
- **50 leads**: ₹599
- **100 leads**: ₹999

## 🧪 Testing

```bash
npm test
```

## 📝 Scripts

```bash
# Start Metro bundler
npm start

# Run on iOS
npm run ios

# Run on Android
npm run android

# Lint code
npm run lint

# Type check
npm run type-check
```

## 🏗️ Project Structure

Each module follows the Atom architecture pattern:

```
module/
  api/           # RTK Query API slices
  screens/       # Screen components
  components/    # Module-specific components
  hooks/         # Module-specific hooks
  slice/         # Redux slices (if needed)
  types/         # TypeScript types
  utils/         # Module utilities
```

## 🔧 Configuration

### Firebase Configuration
Update `src/shared/services/firebase.ts` with your Firebase config.

### IAP Product IDs
Update product IDs in `src/modules/payments/services/iapService.ts` to match your App Store Connect / Play Console SKUs.

## 📄 License

This project is proprietary software.

## 👥 Team

Built with ❤️ by the SpotHome team

## 🐛 Troubleshooting

### Common Issues

1. **Metro bundler cache issues**
```bash
npm start -- --reset-cache
```

2. **iOS build issues**
```bash
cd ios
pod deintegrate
pod install
cd ..
```

3. **Android build issues**
```bash
cd android
./gradlew clean
cd ..
```

## 📚 Documentation

- [React Native Docs](https://reactnative.dev/)
- [React Navigation](https://reactnavigation.org/)
- [Redux Toolkit](https://redux-toolkit.js.org/)
- [Firebase Docs](https://firebase.google.com/docs)

## 🚀 Deployment

### iOS
1. Update version in `ios/SpotHome/Info.plist`
2. Archive in Xcode
3. Upload to App Store Connect

### Android
1. Update version in `android/app/build.gradle`
2. Generate signed APK/AAB
3. Upload to Google Play Console

---

**Note**: This is a production-ready application. Make sure to:
- Configure all Firebase services
- Set up IAP products in App Store Connect / Play Console
- Configure deep linking
- Set up analytics
- Test thoroughly before production release
