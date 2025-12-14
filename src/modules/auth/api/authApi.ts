import { createApi } from '@reduxjs/toolkit/query/react'
import type { UserProfile } from '../../../shared/types'
import { supabase } from '../../../shared/services/supabase'

type SendOtpRequest = { phone: string }
type SendOtpResponse = { message: string }

type VerifyOtpRequest = { phone: string; token: string }
type VerifyOtpResponse = { user: any; session: any }

type CreateUserRequest = { phone: string; role: UserProfile['role'] }
type UpdateUserRequest = Partial<Omit<UserProfile, 'id' | 'createdAt'>> & { id: string }

export const authApi = createApi({
  reducerPath: 'authApi',
  baseQuery: async ({ url, method, body }) => {
    try {
      if (url === 'sendOtp' && method === 'POST') {
        const { phone } = body as SendOtpRequest
        const { error } = await supabase.auth.signInWithOtp({
          phone,
          options: {
            channel: 'sms'
          }
        })
        if (error) throw error
        return { data: { message: 'OTP sent successfully' } as SendOtpResponse }
      }
      if (url === 'verifyOtp' && method === 'POST') {
        const { phone, token } = body as VerifyOtpRequest
        const { data, error } = await supabase.auth.verifyOtp({
          phone,
          token,
          type: 'sms',
        })
        if (error) throw error
        return { data: { user: data.user, session: data.session } as VerifyOtpResponse }
      }
      if (url === 'createUser' && method === 'POST') {
        const { phone, role } = body as CreateUserRequest
        // Profile is automatically created via database trigger
        // Just update the role
        const { data: { user } } = await supabase.auth.getUser()
        if (user) {
          const { error } = await supabase
            .from('profiles')
            .update({ role, phone })
            .eq('id', user.id)
          if (error) throw error
        }
        return { data: { id: user?.id, phone, role } as UserProfile }
      }
      if (url === 'getUserProfile' && method === 'GET') {
        const uid = body as string
        const { data, error } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', uid)
          .single()
        if (error) throw error
        return { data: data as UserProfile }
      }
      if (url === 'updateUserProfile' && method === 'PATCH') {
        const payload = body as UpdateUserRequest
        const { id, ...rest } = payload
        const { data, error } = await supabase
          .from('profiles')
          .update(rest)
          .eq('id', id)
          .select()
          .single()
        if (error) throw error
        return { data: data as UserProfile }
      }
      return { error: { status: 400, data: 'Unsupported operation' } }
    } catch (e: any) {
      return { error: { status: 500, data: e?.message || 'Error' } }
    }
  },
  endpoints: (builder) => ({
    sendOtp: builder.mutation<SendOtpResponse, SendOtpRequest>({
      query: (body) => ({ url: 'sendOtp', method: 'POST', body }),
    }),
    verifyOtp: builder.mutation<VerifyOtpResponse, VerifyOtpRequest>({
      query: (body) => ({ url: 'verifyOtp', method: 'POST', body }),
      invalidatesTags: ['User'],
    }),
    createUser: builder.mutation<UserProfile, CreateUserRequest>({
      query: (body) => ({ url: 'createUser', method: 'POST', body }),
      invalidatesTags: ['User'],
    }),
    getUserProfile: builder.query<UserProfile, string>({
      query: (uid) => ({ url: 'getUserProfile', method: 'GET', body: uid }),
      providesTags: ['User'],
    }),
    updateUserProfile: builder.mutation<UserProfile, UpdateUserRequest>({
      query: (body) => ({ url: 'updateUserProfile', method: 'PATCH', body }),
      invalidatesTags: ['User'],
    }),
  }),
  tagTypes: ['User'],
})

export const {
  useSendOtpMutation,
  useVerifyOtpMutation,
  useCreateUserMutation,
  useGetUserProfileQuery,
  useUpdateUserProfileMutation,
} = authApi
