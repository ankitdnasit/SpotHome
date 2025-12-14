import { createClient } from '@supabase/supabase-js'

// Supabase configuration
const SUPABASE_URL = 'https://alohabvrwqludkbsheay.supabase.co'
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFsb2hhYnZyd3FsdWRrYnNoZWF5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjU2NDQyMjQsImV4cCI6MjA4MTIyMDIyNH0.Hv2alM_tG6A209ESH6_q3NXVfNfyjtCSmeaOAm2_Kgs'

// Create Supabase client with basic configuration
let supabaseClient: any

try {
  supabaseClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
} catch (error) {
  console.warn('Failed to create Supabase client:', error)
  // Fallback mock client
  supabaseClient = {
    auth: {
      onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => {} } } }),
      signOut: () => Promise.resolve(),
      getUser: () => Promise.resolve({ data: { user: null } })
    },
    from: () => ({
      select: () => ({ eq: () => ({ single: () => Promise.resolve({ data: null, error: null }) }) }),
      insert: () => Promise.resolve({ data: null, error: null }),
      update: () => ({ eq: () => Promise.resolve({ data: null, error: null }) }),
      delete: () => ({ eq: () => Promise.resolve({ data: null, error: null }) })
    }),
    storage: {
      from: () => ({
        upload: () => Promise.resolve({ data: null, error: null }),
        getPublicUrl: () => ({ data: { publicUrl: '' } })
      })
    }
  }
}

export const supabase = supabaseClient

// Helper function to check if Supabase is configured
export const isSupabaseConfigured = () => {
  return !!SUPABASE_URL && !!SUPABASE_ANON_KEY
}

// Export types
export type { User, Session } from '@supabase/supabase-js'
