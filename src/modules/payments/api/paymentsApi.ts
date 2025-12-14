import { createApi } from '@reduxjs/toolkit/query/react'
import type { Payment, Subscription, BoostPlan, SubscriptionPlan } from '../../../shared/types'
import { supabase } from '../../../shared/services/supabase'

type CreatePaymentRequest = Omit<Payment, 'id' | 'createdAt' | 'updatedAt'>
type CreateSubscriptionRequest = Omit<Subscription, 'id' | 'createdAt' | 'updatedAt'>

export const paymentsApi = createApi({
  reducerPath: 'paymentsApi',
  baseQuery: async ({ url, method, body }) => {
    try {
      if (url === 'createPayment' && method === 'POST') {
        const payload = body as CreatePaymentRequest
        const { data: { user } } = await supabase.auth.getUser()
        if (!user) throw new Error('User not authenticated')

        const paymentData = {
          ...payload,
          user_id: user.id,
        }

        const { data, error } = await supabase
          .from('payments')
          .insert(paymentData)
          .select()
          .single()

        if (error) throw error
        return { data: data as Payment }
      }

      if (url === 'updatePayment' && method === 'PATCH') {
        const { id, ...rest } = body as Partial<Payment> & { id: string }
        const { data, error } = await supabase
          .from('payments')
          .update(rest)
          .eq('id', id)
          .select()
          .single()

        if (error) throw error
        return { data: data as Payment }
      }

      if (url === 'getMyPayments' && method === 'GET') {
        const userId = body as string
        const { data, error } = await supabase
          .from('payments')
          .select('*')
          .eq('user_id', userId)
          .order('created_at', { ascending: false })

        if (error) throw error
        return { data: data as Payment[] }
      }

      if (url === 'createSubscription' && method === 'POST') {
        const payload = body as CreateSubscriptionRequest
        const { data: { user } } = await supabase.auth.getUser()
        if (!user) throw new Error('User not authenticated')

        const subscriptionData = {
          ...payload,
          user_id: user.id,
        }

        const { data, error } = await supabase
          .from('subscriptions')
          .insert(subscriptionData)
          .select()
          .single()

        if (error) throw error
        return { data: data as Subscription }
      }

      if (url === 'getMySubscription' && method === 'GET') {
        const userId = body as string
        const { data, error } = await supabase
          .from('subscriptions')
          .select('*')
          .eq('user_id', userId)
          .eq('status', 'active')
          .order('end_date', { ascending: false })
          .limit(1)

        if (error) throw error
        return { data: data?.[0] as Subscription || null }
      }

      if (url === 'updateSubscription' && method === 'PATCH') {
        const { id, ...rest } = body as Partial<Subscription> & { id: string }
        const { data, error } = await supabase
          .from('subscriptions')
          .update(rest)
          .eq('id', id)
          .select()
          .single()

        if (error) throw error
        return { data: data as Subscription }
      }

      return { error: { status: 400, data: 'Unsupported operation' } }
    } catch (e: any) {
      return { error: { status: 500, data: e?.message || 'Error' } }
    }
  },
  endpoints: (builder) => ({
    createPayment: builder.mutation<Payment, CreatePaymentRequest>({
      query: (body) => ({ url: 'createPayment', method: 'POST', body }),
      invalidatesTags: ['Payments'],
    }),
    updatePayment: builder.mutation<Payment, Partial<Payment> & { id: string }>({
      query: (body) => ({ url: 'updatePayment', method: 'PATCH', body }),
      invalidatesTags: ['Payments'],
    }),
    getMyPayments: builder.query<Payment[], string>({
      query: (userId) => ({ url: 'getMyPayments', method: 'GET', body: userId }),
      providesTags: ['Payments'],
    }),
    createSubscription: builder.mutation<Subscription, CreateSubscriptionRequest>({
      query: (body) => ({ url: 'createSubscription', method: 'POST', body }),
      invalidatesTags: ['Subscriptions'],
    }),
    getMySubscription: builder.query<Subscription | null, string>({
      query: (userId) => ({ url: 'getMySubscription', method: 'GET', body: userId }),
      providesTags: ['Subscriptions'],
    }),
    updateSubscription: builder.mutation<Subscription, Partial<Subscription> & { id: string }>({
      query: (body) => ({ url: 'updateSubscription', method: 'PATCH', body }),
      invalidatesTags: ['Subscriptions'],
    }),
  }),
  tagTypes: ['Payments', 'Subscriptions'],
})

export const {
  useCreatePaymentMutation,
  useUpdatePaymentMutation,
  useGetMyPaymentsQuery,
  useCreateSubscriptionMutation,
  useGetMySubscriptionQuery,
  useUpdateSubscriptionMutation,
} = paymentsApi

