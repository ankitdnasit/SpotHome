import { createApi } from '@reduxjs/toolkit/query/react'
import type { PropertyListing, FilterOptions } from '../../../shared/types'
import { supabase } from '../../../shared/services/supabase'
import { PAGINATION_LIMIT } from '../../../shared/constants'

type CreateListingRequest = Omit<PropertyListing, 'id' | 'createdAt' | 'updatedAt' | 'views' | 'status' | 'boosted'>
type UpdateListingRequest = Partial<Omit<PropertyListing, 'id' | 'createdAt'>> & { id: string }
type GetListingsRequest = {
  filters?: FilterOptions
  lastDoc?: any
  limit?: number
}

export const listingsApi = createApi({
  reducerPath: 'listingsApi',
  baseQuery: async ({ url, method, body }) => {
    try {
      if (url === 'getListings' && method === 'GET') {
        const { filters = {}, lastDoc, limit = PAGINATION_LIMIT } = body as GetListingsRequest

        let query = supabase
          .from('listings')
          .select('*')
          .eq('status', 'active')
          .order('boosted', { ascending: false })
          .order('created_at', { ascending: false })
          .limit(limit)

        // Apply filters
        if (filters.type) query = query.eq('type', filters.type)
        if (filters.bhk) query = query.eq('bhk', filters.bhk)
        if (filters.minPrice) query = query.gte('price', filters.minPrice)
        if (filters.maxPrice) query = query.lte('price', filters.maxPrice)
        if (filters.city) query = query.eq('location->>city', filters.city)
        if (filters.locality) query = query.eq('location->>locality', filters.locality)

        // Handle pagination
        if (lastDoc) {
          query = query.lt('created_at', lastDoc.created_at)
        }

        const { data, error } = await query
        if (error) throw error

        const listings = data as PropertyListing[]
        const hasMore = listings.length === limit
        const lastVisible = listings[listings.length - 1]

        return { data: { listings, lastDoc: lastVisible, hasMore } }
      }

      if (url === 'getListing' && method === 'GET') {
        const id = body as string
        const { data, error } = await supabase
          .from('listings')
          .select('*')
          .eq('id', id)
          .single()

        if (error) throw error
        if (!data) throw new Error('Listing not found')

        return { data: data as PropertyListing }
      }

      if (url === 'getMyListings' && method === 'GET') {
        const userId = body as string
        const { data, error } = await supabase
          .from('listings')
          .select('*')
          .eq('user_id', userId)
          .order('created_at', { ascending: false })

        if (error) throw error
        return { data: data as PropertyListing[] }
      }

      if (url === 'createListing' && method === 'POST') {
        const payload = body as CreateListingRequest
        const { data: { user } } = await supabase.auth.getUser()
        if (!user) throw new Error('User not authenticated')

        const listingData = {
          ...payload,
          user_id: user.id,
          status: 'active',
          boosted: false,
          views: 0,
        }

        const { data, error } = await supabase
          .from('listings')
          .insert(listingData)
          .select()
          .single()

        if (error) throw error
        return { data: data as PropertyListing }
      }

      if (url === 'updateListing' && method === 'PATCH') {
        const { id, ...rest } = body as UpdateListingRequest
        const { data, error } = await supabase
          .from('listings')
          .update(rest)
          .eq('id', id)
          .select()
          .single()

        if (error) throw error
        return { data: data as PropertyListing }
      }

      if (url === 'deleteListing' && method === 'DELETE') {
        const id = body as string
        const { error } = await supabase
          .from('listings')
          .delete()
          .eq('id', id)

        if (error) throw error
        return { data: { success: true } }
      }

      if (url === 'uploadListingImage' && method === 'POST') {
        const { uri, listingId } = body as { uri: string; listingId: string }
        const filename = `listings/${listingId}/${Date.now()}.jpg`

        // For now, return a placeholder URL - Supabase Storage setup needed
        const url = `https://alohabvrwqludkbsheay.supabase.co/storage/v1/object/public/listings/${filename}`

        return { data: { url } }
      }

      if (url === 'boostListing' && method === 'POST') {
        const { id, boostExpiry } = body as { id: string; boostExpiry: number }
        const { error } = await supabase
          .from('listings')
          .update({
            boosted: true,
            boost_expiry: new Date(boostExpiry).toISOString()
          })
          .eq('id', id)

        if (error) throw error
        return { data: { success: true } }
      }

      if (url === 'incrementViews' && method === 'POST') {
        const id = body as string
        const { error } = await supabase.rpc('increment_listing_views', { listing_id: id })

        if (error) throw error
        return { data: { success: true } }
      }

      return { error: { status: 400, data: 'Unsupported operation' } }
    } catch (e: any) {
      return { error: { status: 500, data: e?.message || 'Error' } }
    }
  },
  endpoints: (builder) => ({
    getListings: builder.query<
      { listings: PropertyListing[]; lastDoc: any; hasMore: boolean },
      GetListingsRequest
    >({
      query: (body) => ({ url: 'getListings', method: 'GET', body }),
      providesTags: ['Listings'],
    }),
    getListing: builder.query<PropertyListing, string>({
      query: (id) => ({ url: 'getListing', method: 'GET', body: id }),
      providesTags: (result, error, id) => [{ type: 'Listings', id }],
    }),
    getMyListings: builder.query<PropertyListing[], string>({
      query: (userId) => ({ url: 'getMyListings', method: 'GET', body: userId }),
      providesTags: ['Listings'],
    }),
    createListing: builder.mutation<PropertyListing, CreateListingRequest>({
      query: (body) => ({ url: 'createListing', method: 'POST', body }),
      invalidatesTags: ['Listings'],
    }),
    updateListing: builder.mutation<PropertyListing, UpdateListingRequest>({
      query: (body) => ({ url: 'updateListing', method: 'PATCH', body }),
      invalidatesTags: (result, error, { id }) => [{ type: 'Listings', id }, 'Listings'],
    }),
    deleteListing: builder.mutation<{ success: boolean }, string>({
      query: (id) => ({ url: 'deleteListing', method: 'DELETE', body: id }),
      invalidatesTags: ['Listings'],
    }),
    uploadListingImage: builder.mutation<{ url: string }, { uri: string; listingId: string }>({
      query: (body) => ({ url: 'uploadListingImage', method: 'POST', body }),
    }),
    boostListing: builder.mutation<{ success: boolean }, { id: string; boostExpiry: number }>({
      query: (body) => ({ url: 'boostListing', method: 'POST', body }),
      invalidatesTags: (result, error, { id }) => [{ type: 'Listings', id }],
    }),
    incrementViews: builder.mutation<{ success: boolean }, string>({
      query: (id) => ({ url: 'incrementViews', method: 'POST', body: id }),
    }),
  }),
  tagTypes: ['Listings'],
})

export const {
  useGetListingsQuery,
  useGetListingQuery,
  useGetMyListingsQuery,
  useCreateListingMutation,
  useUpdateListingMutation,
  useDeleteListingMutation,
  useUploadListingImageMutation,
  useBoostListingMutation,
  useIncrementViewsMutation,
} = listingsApi

