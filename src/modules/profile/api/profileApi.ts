import { createApi } from '@reduxjs/toolkit/query/react'
import type { UserProfile } from '../../../shared/types'
import { supabase } from '../../../shared/services/supabase'

type UpdateProfileRequest = Partial<Omit<UserProfile, 'id' | 'createdAt'>> & { id: string }

export const profileApi = createApi({
  reducerPath: 'profileApi',
  baseQuery: async ({ url, method, body }) => {
    try {
      if (url === 'updateProfile' && method === 'PATCH') {
        const { id, ...rest } = body as UpdateProfileRequest
        const { data, error } = await supabase
          .from('profiles')
          .update(rest)
          .eq('id', id)
          .select()
          .single()

        if (error) throw error
        return { data: data as UserProfile }
      }

      if (url === 'uploadProfilePhoto' && method === 'POST') {
        const { uri, userId } = body as { uri: string; userId: string }
        const filename = `profiles/${userId}/${Date.now()}.jpg`

        // For now, return a placeholder URL - Supabase Storage setup needed
        const url = `https://alohabvrwqludkbsheay.supabase.co/storage/v1/object/public/profiles/${filename}`

        // Update profile with photo URL
        const { error } = await supabase
          .from('profiles')
          .update({ avatar_url: url })
          .eq('id', userId)

        if (error) throw error
        return { data: { url } }
      }

      if (url === 'deleteAccount' && method === 'DELETE') {
        const userId = body as string
        // Mark as deleted instead of actually deleting
        const { error } = await supabase
          .from('profiles')
          .update({
            deleted: true,
          })
          .eq('id', userId)

        if (error) throw error
        return { data: { success: true } }
      }

      return { error: { status: 400, data: 'Unsupported operation' } }
    } catch (e: any) {
      return { error: { status: 500, data: e?.message || 'Error' } }
    }
  },
  endpoints: (builder) => ({
    updateProfile: builder.mutation<UserProfile, UpdateProfileRequest>({
      query: (body) => ({ url: 'updateProfile', method: 'PATCH', body }),
      invalidatesTags: ['User'],
    }),
    uploadProfilePhoto: builder.mutation<{ url: string }, { uri: string; userId: string }>({
      query: (body) => ({ url: 'uploadProfilePhoto', method: 'POST', body }),
      invalidatesTags: ['User'],
    }),
    deleteAccount: builder.mutation<{ success: boolean }, string>({
      query: (userId) => ({ url: 'deleteAccount', method: 'DELETE', body: userId }),
    }),
  }),
  tagTypes: ['User'],
})

export const { useUpdateProfileMutation, useUploadProfilePhotoMutation, useDeleteAccountMutation } = profileApi

