import React, { useCallback } from 'react'
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Alert } from 'react-native'
import { useTheme } from '../../../shared/theme'
import { useAppSelector } from '../../../shared/hooks/useAppSelector'
import {
  useGetNotificationsQuery,
  useMarkAsReadMutation,
  useMarkAllAsReadMutation,
  useDeleteNotificationMutation,
} from '../api/notificationsApi'
import Loader from '../../../shared/components/Loader'
import EmptyState from '../../../shared/components/EmptyState'
import { formatDateTime } from '../../../shared/utils'
import type { NotificationData } from '../../../shared/types'

export default function Notifications() {
  const theme = useTheme()
  const user = useAppSelector((state) => state.auth.user)
  const { data: notifications = [], isLoading, refetch } = useGetNotificationsQuery(user?.id || '', {
    skip: !user,
  })
  const [markAsRead] = useMarkAsReadMutation()
  const [markAllAsRead] = useMarkAllAsReadMutation()
  const [deleteNotification] = useDeleteNotificationMutation()

  const handleMarkAsRead = useCallback(
    async (id: string) => {
      try {
        await markAsRead(id).unwrap()
      } catch (error) {
        console.error('Failed to mark as read:', error)
      }
    },
    [markAsRead]
  )

  const handleMarkAllAsRead = useCallback(async () => {
    if (!user) return
    try {
      await markAllAsRead(user.id).unwrap()
    } catch (error) {
      console.error('Failed to mark all as read:', error)
    }
  }, [user, markAllAsRead])

  const handleDelete = useCallback(
    async (id: string) => {
      Alert.alert('Delete Notification', 'Are you sure?', [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteNotification(id).unwrap()
            } catch (error) {
              Alert.alert('Error', 'Failed to delete notification')
            }
          },
        },
      ])
    },
    [deleteNotification]
  )

  const renderItem = useCallback(
    ({ item }: { item: NotificationData }) => (
      <TouchableOpacity
        style={[
          styles.notificationCard,
          {
            backgroundColor: item.read ? theme.colors.card : theme.colors.surface,
            borderLeftColor: item.read ? theme.colors.border : theme.colors.primary,
          },
        ]}
        onPress={() => !item.read && handleMarkAsRead(item.id)}
      >
        <View style={styles.notificationContent}>
          <Text style={[styles.notificationTitle, { color: theme.colors.text }]}>{item.title}</Text>
          <Text style={[styles.notificationBody, { color: theme.colors.textSecondary }]}>{item.body}</Text>
          <Text style={[styles.notificationDate, { color: theme.colors.textSecondary }]}>
            {formatDateTime(item.createdAt)}
          </Text>
        </View>
        {!item.read && (
          <View style={[styles.unreadDot, { backgroundColor: theme.colors.primary }]} />
        )}
        <TouchableOpacity
          style={styles.deleteButton}
          onPress={() => handleDelete(item.id)}
        >
          <Text style={styles.deleteText}>×</Text>
        </TouchableOpacity>
      </TouchableOpacity>
    ),
    [theme, handleMarkAsRead, handleDelete]
  )

  const keyExtractor = useCallback((item: NotificationData) => item.id, [])

  if (isLoading) {
    return <Loader fullScreen />
  }

  if (notifications.length === 0) {
    return (
      <EmptyState
        title="No Notifications"
        message="You don't have any notifications yet"
      />
    )
  }

  const unreadCount = notifications.filter((n) => !n.read).length

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      {unreadCount > 0 && (
        <View style={[styles.header, { backgroundColor: theme.colors.card }]}>
          <Text style={[styles.unreadText, { color: theme.colors.text }]}>
            {unreadCount} unread notification{unreadCount > 1 ? 's' : ''}
          </Text>
          <TouchableOpacity onPress={handleMarkAllAsRead}>
            <Text style={[styles.markAllText, { color: theme.colors.primary }]}>Mark all as read</Text>
          </TouchableOpacity>
        </View>
      )}
      <FlatList
        data={notifications}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        onRefresh={refetch}
        refreshing={isLoading}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  unreadText: {
    fontSize: 14,
    fontWeight: '600',
  },
  markAllText: {
    fontSize: 14,
    fontWeight: '600',
  },
  listContent: {
    padding: 16,
    gap: 12,
  },
  notificationCard: {
    flexDirection: 'row',
    padding: 16,
    borderRadius: 8,
    borderLeftWidth: 4,
    position: 'relative',
  },
  notificationContent: {
    flex: 1,
  },
  notificationTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  notificationBody: {
    fontSize: 14,
    marginBottom: 8,
  },
  notificationDate: {
    fontSize: 12,
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginLeft: 8,
    marginTop: 4,
  },
  deleteButton: {
    padding: 4,
    marginLeft: 8,
  },
  deleteText: {
    fontSize: 24,
    color: '#9ca3af',
  },
})

