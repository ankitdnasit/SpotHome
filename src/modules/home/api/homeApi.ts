import { createApi } from '@reduxjs/toolkit/query/react'
import { supabase } from '../../../shared/services/supabase'
import type { PropertyListing, FilterOptions } from '../../../shared/types'
import { PAGINATION_LIMIT } from '../../../shared/constants'

type FeedRequest = {
  limit?: number
  lastDoc?: any
  filters?: FilterOptions
}

export const homeApi = createApi({
  reducerPath: 'homeApi',
  baseQuery: async ({ url, method, body }) => {
    try {
      if (url === 'feed' && method === 'POST') {
        const { limit = PAGINATION_LIMIT, lastDoc, filters = {} } = body as FeedRequest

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

        const items = data as PropertyListing[]
        const hasMore = items.length === limit
        const lastVisible = items[items.length - 1]

        return { data: { items, lastDoc: lastVisible, hasMore } }
      }
      return { error: { status: 400, data: 'Unsupported' } }
    } catch (e: any) {
      return { error: { status: 500, data: e?.message || 'Error' } }
    }
  },
  endpoints: (builder) => ({
    feed: builder.query<
      { items: PropertyListing[]; lastDoc: any; hasMore: boolean },
      FeedRequest
    >({
      query: (body) => ({ url: 'feed', method: 'POST', body }),
      providesTags: ['Listings'],
      // @ts-ignore - RTK Query doesn't have fetchMore in types
      serializeQueryArgs: ({ endpointName }) => {
        return endpointName
      },
      merge: (currentCache, newItems) => {
        if (newItems.items.length === 0) {
          return currentCache
        }
        return {
          ...newItems,
          items: [...(currentCache?.items || []), ...newItems.items],
        }
      },
      forceRefetch({ currentArg, previousArg }) {
        return currentArg?.lastDoc !== previousArg?.lastDoc
      },
    }),
  }),
  tagTypes: ['Listings'],
})

export const { useFeedQuery } = homeApi
