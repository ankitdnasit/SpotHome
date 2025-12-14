import { createApi } from '@reduxjs/toolkit/query/react'
import type { Lead, LeadStatus, LeadCategory } from '../../../shared/types'
import { supabase } from '../../../shared/services/supabase'

type CreateLeadRequest = Omit<Lead, 'id' | 'createdAt' | 'updatedAt' | 'totalScore' | 'category' | 'status'>
type UpdateLeadRequest = Partial<Omit<Lead, 'id' | 'createdAt'>> & { id: string }

export const leadsApi = createApi({
  reducerPath: 'leadsApi',
  baseQuery: async ({ url, method, body }) => {
    try {
      if (url === 'getLeads' && method === 'GET') {
        const { userId, status, category } = body as { userId: string; status?: LeadStatus; category?: LeadCategory }

        let query = supabase
          .from('leads')
          .select('*')
          .order('total_score', { ascending: false })
          .order('created_at', { ascending: false })

        if (userId) query = query.eq('assigned_to', userId)
        if (status) query = query.eq('status', status)
        if (category) query = query.eq('category', category)

        const { data, error } = await query
        if (error) throw error

        return { data: data as Lead[] }
      }

      if (url === 'getLead' && method === 'GET') {
        const id = body as string
        const { data, error } = await supabase
          .from('leads')
          .select('*')
          .eq('id', id)
          .single()

        if (error) throw error
        if (!data) throw new Error('Lead not found')

        return { data: data as Lead }
      }

      if (url === 'createLead' && method === 'POST') {
        const payload = body as CreateLeadRequest

        // Calculate scores
        const totalScore =
          (payload.phoneValidityScore || 0) +
          (payload.budgetMatch || 0) +
          (payload.locationMatch || 0) +
          (payload.intentScore || 0) +
          (payload.engagementScore || 0) +
          (payload.behaviourScore || 0)

        let category: LeadCategory = 'cold'
        if (totalScore >= 60) category = 'hot'
        else if (totalScore >= 40) category = 'warm'

        const leadData = {
          ...payload,
          total_score: totalScore,
          category,
          status: 'new',
        }

        const { data, error } = await supabase
          .from('leads')
          .insert(leadData)
          .select()
          .single()

        if (error) throw error
        return { data: data as Lead }
      }

      if (url === 'updateLead' && method === 'PATCH') {
        const { id, ...rest } = body as UpdateLeadRequest
        const { data, error } = await supabase
          .from('leads')
          .update(rest)
          .eq('id', id)
          .select()
          .single()

        if (error) throw error
        return { data: data as Lead }
      }

      if (url === 'updateLeadStatus' && method === 'PATCH') {
        const { id, status } = body as { id: string; status: LeadStatus }
        const update: any = { status }
        if (status === 'contacted') update.contacted_at = new Date().toISOString()
        if (status === 'visited') update.visited_at = new Date().toISOString()
        if (status === 'closed') update.closed_at = new Date().toISOString()

        const { data, error } = await supabase
          .from('leads')
          .update(update)
          .eq('id', id)
          .select()
          .single()

        if (error) throw error
        return { data: data as Lead }
      }

      if (url === 'getMyLeads' && method === 'GET') {
        const { userId, role } = body as { userId: string; role: string }

        let query = supabase
          .from('leads')
          .select('*')
          .order('total_score', { ascending: false })
          .order('created_at', { ascending: false })

        // For now, return all leads - RLS will handle permissions
        // In a real app, you'd filter based on user role and permissions

        const { data, error } = await query
        if (error) throw error

        return { data: data as Lead[] }
      }

      return { error: { status: 400, data: 'Unsupported operation' } }
    } catch (e: any) {
      return { error: { status: 500, data: e?.message || 'Error' } }
    }
  },
  endpoints: (builder) => ({
    getLeads: builder.query<Lead[], { userId: string; status?: LeadStatus; category?: LeadCategory }>({
      query: (body) => ({ url: 'getLeads', method: 'GET', body }),
      providesTags: ['Leads'],
    }),
    getLead: builder.query<Lead, string>({
      query: (id) => ({ url: 'getLead', method: 'GET', body: id }),
      providesTags: (result, error, id) => [{ type: 'Leads', id }],
    }),
    getMyLeads: builder.query<Lead[], { userId: string; role: string }>({
      query: (body) => ({ url: 'getMyLeads', method: 'GET', body }),
      providesTags: ['Leads'],
    }),
    createLead: builder.mutation<Lead, CreateLeadRequest>({
      query: (body) => ({ url: 'createLead', method: 'POST', body }),
      invalidatesTags: ['Leads'],
    }),
    updateLead: builder.mutation<Lead, UpdateLeadRequest>({
      query: (body) => ({ url: 'updateLead', method: 'PATCH', body }),
      invalidatesTags: (result, error, { id }) => [{ type: 'Leads', id }, 'Leads'],
    }),
    updateLeadStatus: builder.mutation<Lead, { id: string; status: LeadStatus }>({
      query: (body) => ({ url: 'updateLeadStatus', method: 'PATCH', body }),
      invalidatesTags: (result, error, { id }) => [{ type: 'Leads', id }, 'Leads'],
    }),
  }),
  tagTypes: ['Leads'],
})

export const {
  useGetLeadsQuery,
  useGetLeadQuery,
  useGetMyLeadsQuery,
  useCreateLeadMutation,
  useUpdateLeadMutation,
  useUpdateLeadStatusMutation,
} = leadsApi

