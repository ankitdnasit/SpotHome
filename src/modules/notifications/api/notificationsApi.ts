import { createApi } from '@reduxjs/toolkit/query/react'
import type { NotificationData } from '../../../shared/types'
import { supabase } from '../../../shared/services/supabase'
import { Platform, PermissionsAndroid } from 'react-native'

export const notificationsApi = createApi({
  reducerPath: 'notificationsApi',
  baseQuery: async ({ url, method, body }) => {
    try {
      if (url === 'requestPermission' && method === 'POST') {
        // Mock permission request - ready for future push notification service
        if (Platform.OS === 'android') {
          await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS)
        }
        // In future: integrate with push notification service
        console.log('Notification permission requested (mock)')
        return { data: { enabled: true } }
      }

      if (url === 'getToken' && method === 'GET') {
        // Mock token - ready for future push notification service
        const token = 'mock-push-token-' + Date.now()
        console.log('Push token requested (mock):', token)
        return { data: { token } }
      }

      if (url === 'getNotifications' && method === 'GET') {
        const userId = body as string
        // For now, return empty array - in future, create notifications table in Supabase
        const notifications: NotificationData[] = []
        console.log('Notifications fetched (mock):', notifications.length)
        return { data: notifications }
      }

      if (url === 'markAsRead' && method === 'PATCH') {
        const id = body as string
        // Mock implementation - ready for future notifications table
        console.log('Notification marked as read (mock):', id)
        return { data: { success: true } }
      }

      if (url === 'markAllAsRead' && method === 'PATCH') {
        const userId = body as string
        // Mock implementation - ready for future notifications table
        console.log('All notifications marked as read (mock):', userId)
        return { data: { success: true } }
      }

      if (url === 'deleteNotification' && method === 'DELETE') {
        const id = body as string
        // Mock implementation - ready for future notifications table
        console.log('Notification deleted (mock):', id)
        return { data: { success: true } }
      }

      return { error: { status: 400, data: 'Unsupported operation' } }
    } catch (e: any) {
      return { error: { status: 500, data: e?.message || 'Error' } }
    }
  },
  endpoints: (builder) => ({
    requestPermission: builder.mutation<{ enabled: boolean }, void>({
      query: () => ({ url: 'requestPermission', method: 'POST', body: null }),
    }),
    getToken: builder.query<{ token: string }, void>({
      query: () => ({ url: 'getToken', method: 'GET', body: null }),
    }),
    getNotifications: builder.query<NotificationData[], string>({
      query: (userId) => ({ url: 'getNotifications', method: 'GET', body: userId }),
      providesTags: ['Notifications'],
    }),
    markAsRead: builder.mutation<{ success: boolean }, string>({
      query: (id) => ({ url: 'markAsRead', method: 'PATCH', body: id }),
      invalidatesTags: ['Notifications'],
    }),
    markAllAsRead: builder.mutation<{ success: boolean }, string>({
      query: (userId) => ({ url: 'markAllAsRead', method: 'PATCH', body: userId }),
      invalidatesTags: ['Notifications'],
    }),
    deleteNotification: builder.mutation<{ success: boolean }, string>({
      query: (id) => ({ url: 'deleteNotification', method: 'DELETE', body: id }),
      invalidatesTags: ['Notifications'],
    }),
  }),
  tagTypes: ['Notifications'],
})

export const {
  useRequestPermissionMutation,
  useGetTokenQuery,
  useGetNotificationsQuery,
  useMarkAsReadMutation,
  useMarkAllAsReadMutation,
  useDeleteNotificationMutation,
} = notificationsApi

