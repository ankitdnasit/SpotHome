# SpotHome Setup Guide

## Quick Start

### 1. Install Dependencies

```bash
npm install
# or
yarn install
```

### 2. iOS Setup

```bash
cd ios
pod install
cd ..
```

### 3. Firebase Configuration

#### Step 1: Create Firebase Project
1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Create a new project named "SpotHome"
3. Enable the following services:
   - Authentication (Phone)
   - Firestore Database
   - Storage
   - Cloud Messaging
   - Cloud Functions

#### Step 2: Add Android App
1. In Firebase Console, click "Add app" → Android
2. Register app with package name: `com.spothome` (or your package)
3. Download `google-services.json`
4. Place it in `android/app/`

#### Step 3: Add iOS App
1. In Firebase Console, click "Add app" → iOS
2. Register app with bundle ID: `com.spothome` (or your bundle ID)
3. Download `GoogleService-Info.plist`
4. Place it in `ios/SpotHome/`

#### Step 4: Update Firebase Config
Update `src/shared/services/firebase.ts` if needed (usually auto-configured)

### 4. Environment Variables

Create `.env` file in root:

```env
FIREBASE_API_KEY=your_api_key
FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
FIREBASE_PROJECT_ID=your_project_id
FIREBASE_STORAGE_BUCKET=your_project.appspot.com
FIREBASE_MESSAGING_SENDER_ID=your_sender_id
FIREBASE_APP_ID=your_app_id
```

### 5. Deploy Cloud Functions

```bash
cd functions
npm install
firebase login
firebase use --add  # Select your project
npm run deploy
```

### 6. Deploy Firestore Rules & Indexes

```bash
firebase deploy --only firestore:rules
firebase deploy --only firestore:indexes
```

### 7. Run the App

```bash
# iOS
npm run ios

# Android
npm run android
```

## IAP Setup

### iOS (App Store Connect)

1. Go to App Store Connect
2. Navigate to your app → Features → In-App Purchases
3. Create products with these IDs:
   - `boost_basic`
   - `boost_super`
   - `boost_ultra`
   - `subscription_pro`
   - `subscription_premium`
   - `lead_pack_10`
   - `lead_pack_50`
   - `lead_pack_100`

### Android (Google Play Console)

1. Go to Google Play Console
2. Navigate to your app → Monetization → Products → In-app products
3. Create products with same IDs as above

### Update Product IDs

Update `src/modules/payments/services/iapService.ts` if your product IDs differ.

## Admin Panel Setup

```bash
cd admin
npm install
npm run dev
```

Access at `http://localhost:5173`

Default login (update in `admin/src/pages/Login.tsx`):
- Email: `admin@spothome.com`
- Password: `admin123`

## Testing Checklist

### Authentication
- [ ] Phone OTP login works
- [ ] Role selection works
- [ ] User profile created in Firestore

### Listings
- [ ] Can create listing
- [ ] Can edit listing
- [ ] Can view listing details
- [ ] Images upload correctly
- [ ] Boost functionality works

### Leads
- [ ] Leads are created correctly
- [ ] Lead scoring works
- [ ] Lead distribution works
- [ ] Status updates work

### Payments
- [ ] IAP products load
- [ ] Purchase flow works
- [ ] Payment records created
- [ ] Boost activation works

### Notifications
- [ ] Push notifications received
- [ ] Notification history works
- [ ] Mark as read works

## Common Issues

### Metro Bundler Cache
```bash
npm start -- --reset-cache
```

### iOS Build Issues
```bash
cd ios
pod deintegrate
pod install
cd ..
```

### Android Build Issues
```bash
cd android
./gradlew clean
cd ..
```

### Firebase Not Working
- Check `google-services.json` / `GoogleService-Info.plist` are in correct locations
- Verify Firebase project settings
- Check internet connection

## Production Deployment

### iOS
1. Update version in `ios/SpotHome/Info.plist`
2. Archive in Xcode
3. Upload to App Store Connect

### Android
1. Update version in `android/app/build.gradle`
2. Generate signed APK/AAB
3. Upload to Google Play Console

## Support

For issues or questions, refer to:
- [React Native Docs](https://reactnative.dev/)
- [Firebase Docs](https://firebase.google.com/docs)
- [React Navigation](https://reactnavigation.org/)

