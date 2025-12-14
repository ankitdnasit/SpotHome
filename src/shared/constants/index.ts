export const APP_NAME = 'SpotHome'

export const USER_ROLES = {
  OWNER: 'owner',
  BROKER: 'broker',
  BUILDER: 'builder',
  TENANT: 'tenant',
} as const

export const LISTING_TYPES = {
  RENT: 'rent',
  SALE: 'sale',
} as const

export const FURNISHING_TYPES = {
  FURNISHED: 'furnished',
  SEMI_FURNISHED: 'semi-furnished',
  UNFURNISHED: 'unfurnished',
} as const

export const LISTING_STATUS = {
  PENDING: 'pending',
  APPROVED: 'approved',
  REJECTED: 'rejected',
  RENTED: 'rented',
  SOLD: 'sold',
  EXPIRED: 'expired',
} as const

export const LEAD_STATUS = {
  NEW: 'new',
  CONTACTED: 'contacted',
  VISITED: 'visited',
  CLOSED: 'closed',
  UNVERIFIED: 'unverified',
} as const

export const LEAD_CATEGORIES = {
  HOT: 'hot',
  WARM: 'warm',
  COLD: 'cold',
} as const

export const BOOST_PLANS = {
  BASIC: 'basic',
  SUPER: 'super',
  ULTRA: 'ultra',
} as const

export const SUBSCRIPTION_PLANS = {
  PRO: 'pro',
  PREMIUM: 'premium',
} as const

export const BOOST_PLAN_PRICES = {
  basic: 79,
  super: 149,
  ultra: 299,
} as const

export const SUBSCRIPTION_PLAN_PRICES = {
  pro: 299,
  premium: 999,
} as const

export const LEAD_PACK_SIZES = {
  SMALL: 10,
  MEDIUM: 50,
  LARGE: 100,
} as const

export const LEAD_PACK_PRICES = {
  10: 199,
  50: 599,
  100: 999,
} as const

export const LEAD_SCORING_WEIGHTS = {
  PHONE_VALIDITY: 20,
  BUDGET_MATCH: 15,
  LOCATION_MATCH: 15,
  INTENT_SCORE: 20,
  ENGAGEMENT_SCORE: 10,
  BEHAVIOUR_SCORE: 10,
} as const

export const LEAD_SCORE_THRESHOLDS = {
  HOT: 60,
  WARM: 40,
  COLD: 0,
} as const

export const BOOST_DURATION_DAYS = {
  basic: 7,
  super: 15,
  ultra: 30,
} as const

export const SUBSCRIPTION_DURATION_DAYS = {
  pro: 30,
  premium: 30,
} as const

export const PAGINATION_LIMIT = 20

export const STORAGE_KEYS = {
  USER_TOKEN: '@spothome:user_token',
  USER_PROFILE: '@spothome:user_profile',
  THEME: '@spothome:theme',
  ONBOARDING_COMPLETE: '@spothome:onboarding_complete',
} as const

export const SUPABASE_TABLES = {
  PROFILES: 'profiles',
  LISTINGS: 'listings',
  PROJECTS: 'projects',
  LEADS: 'leads',
  PAYMENTS: 'payments',
  SUBSCRIPTIONS: 'subscriptions',
  NOTIFICATIONS: 'notifications',
  ADMIN: 'admin',
  ANALYTICS: 'analytics',
} as const

// Keep for backward compatibility (deprecated)
export const FIRESTORE_COLLECTIONS = SUPABASE_TABLES

export const AMENITIES = [
  'Parking',
  'Lift',
  'Power Backup',
  'Security',
  'Gym',
  'Swimming Pool',
  'Clubhouse',
  'Garden',
  'Playground',
  'WiFi',
  'Water Supply',
  'Gas Pipeline',
  'Intercom',
  'Maintenance Staff',
  'Shopping Mall',
  'Hospital',
  'School',
  'Metro Station',
] as const

export const CITIES = [
  'Mumbai',
  'Delhi',
  'Bangalore',
  'Hyderabad',
  'Chennai',
  'Kolkata',
  'Pune',
  'Ahmedabad',
  'Jaipur',
  'Surat',
] as const

