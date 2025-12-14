export type UserRole = 'owner' | 'broker' | 'builder' | 'tenant'

export interface UserProfile {
  id: string
  phone: string
  role: UserRole
  displayName?: string
  email?: string
  photoURL?: string
  address?: string
  city?: string
  state?: string
  pincode?: string
  createdAt: number
  updatedAt: number
  subscriptionPlan?: 'free' | 'pro' | 'premium'
  subscriptionExpiry?: number
  purchasedLeadCount?: number
  totalLeadsUsed?: number
}

export type ListingType = 'rent' | 'sale'
export type FurnishingType = 'furnished' | 'semi-furnished' | 'unfurnished'
export type ListingStatus = 'pending' | 'approved' | 'rejected' | 'rented' | 'sold' | 'expired'

export interface PropertyListing {
  id: string
  userId: string
  title: string
  type: ListingType
  bhk: number
  price: number
  deposit?: number
  description: string
  amenities: string[]
  locality: string
  city: string
  state: string
  pincode: string
  latitude: number
  longitude: number
  photos: string[]
  videos?: string[]
  status: ListingStatus
  boosted: boolean
  boostExpiry?: number
  featured: boolean
  views: number
  createdAt: number
  updatedAt: number
}

export interface BuilderProject {
  id: string
  builderId: string
  name: string
  description: string
  priceRange: {
    min: number
    max: number
  }
  amenities: string[]
  location: {
    address: string
    city: string
    state: string
    pincode: string
    latitude: number
    longitude: number
  }
  images: string[]
  brochure?: string
  featured: boolean
  status: 'pending' | 'approved' | 'rejected'
  createdAt: number
  updatedAt: number
}

export type LeadStatus = 'new' | 'contacted' | 'visited' | 'closed' | 'unverified'
export type LeadCategory = 'hot' | 'warm' | 'cold'

export interface Lead {
  id: string
  listingId?: string
  projectId?: string
  userId: string // Tenant/Buyer ID
  ownerId?: string
  brokerId?: string
  builderId?: string
  phone: string
  name?: string
  email?: string
  budget?: number
  preferredLocation?: string
  bhk?: number
  intentScore: number
  engagementScore: number
  behaviourScore: number
  phoneValidityScore: number
  budgetMatch: number
  locationMatch: number
  totalScore: number
  category: LeadCategory
  status: LeadStatus
  notes?: string
  contactedAt?: number
  visitedAt?: number
  closedAt?: number
  createdAt: number
  updatedAt: number
}

export type BoostPlan = 'basic' | 'super' | 'ultra'
export type SubscriptionPlan = 'pro' | 'premium'

export interface Payment {
  id: string
  userId: string
  type: 'boost' | 'subscription' | 'lead_pack'
  plan?: BoostPlan | SubscriptionPlan
  leadPackSize?: number
  amount: number
  currency: string
  transactionId: string
  receipt?: string
  status: 'pending' | 'completed' | 'failed'
  createdAt: number
  updatedAt: number
}

export interface Subscription {
  id: string
  userId: string
  plan: SubscriptionPlan
  startDate: number
  endDate: number
  autoRenew: boolean
  status: 'active' | 'expired' | 'cancelled'
  createdAt: number
  updatedAt: number
}

export interface NotificationData {
  id: string
  userId: string
  type: 'lead' | 'listing_approved' | 'boost_expired' | 'lead_assigned' | 'project_approved'
  title: string
  body: string
  data?: Record<string, any>
  read: boolean
  createdAt: number
}

export interface FilterOptions {
  type?: ListingType
  bhk?: number
  furnishing?: FurnishingType
  minPrice?: number
  maxPrice?: number
  locality?: string
  city?: string
  amenities?: string[]
}

