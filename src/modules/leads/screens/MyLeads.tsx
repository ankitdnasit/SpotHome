import React, { useCallback } from 'react'
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native'
import { useNavigation } from '@react-navigation/native'
import { useTheme } from '../../../shared/theme'
import { useGetMyLeadsQuery, useUpdateLeadStatusMutation } from '../api/leadsApi'
import { useAppSelector } from '../../../shared/hooks/useAppSelector'
import Loader from '../../../shared/components/Loader'
import EmptyState from '../../../shared/components/EmptyState'
import { formatDate, formatCurrency } from '../../../shared/utils'
import type { Lead, LeadStatus } from '../../../shared/types'

export default function MyLeads() {
  const theme = useTheme()
  const navigation = useNavigation()
  const user = useAppSelector((state) => state.auth.user)
  const { data: leads = [], isLoading } = useGetMyLeadsQuery(
    { userId: user?.id || '', role: user?.role || 'tenant' },
    { skip: !user }
  )
  const [updateStatus] = useUpdateLeadStatusMutation()

  const handleStatusChange = useCallback(
    async (leadId: string, status: LeadStatus) => {
      try {
        await updateStatus({ id: leadId, status }).unwrap()
      } catch (error) {
        console.error('Failed to update lead status:', error)
      }
    },
    [updateStatus]
  )

  const getStatusColor = (status: LeadStatus) => {
    switch (status) {
      case 'new':
        return theme.colors.info
      case 'contacted':
        return theme.colors.warning
      case 'visited':
        return theme.colors.primary
      case 'closed':
        return theme.colors.success
      default:
        return theme.colors.textSecondary
    }
  }

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'hot':
        return theme.colors.error
      case 'warm':
        return theme.colors.warning
      case 'cold':
        return theme.colors.textSecondary
      default:
        return theme.colors.textSecondary
    }
  }

  const renderItem = useCallback(
    ({ item }: { item: Lead }) => (
      <TouchableOpacity
        style={[styles.card, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}
        onPress={() => navigation.navigate('LeadDetail' as never, { id: item.id } as never)}
      >
        <View style={styles.cardHeader}>
          <View style={styles.scoreContainer}>
            <Text style={[styles.score, { color: getCategoryColor(item.category) }]}>
              {item.totalScore}
            </Text>
            <View
              style={[
                styles.categoryBadge,
                { backgroundColor: getCategoryColor(item.category) },
              ]}
            >
              <Text style={styles.categoryText}>{item.category.toUpperCase()}</Text>
            </View>
          </View>
          <View
            style={[
              styles.statusBadge,
              { backgroundColor: getStatusColor(item.status) },
            ]}
          >
            <Text style={styles.statusText}>{item.status.toUpperCase()}</Text>
          </View>
        </View>

        <Text style={[styles.phone, { color: theme.colors.text }]}>{item.phone}</Text>
        {item.name && (
          <Text style={[styles.name, { color: theme.colors.textSecondary }]}>{item.name}</Text>
        )}
        {item.budget && (
          <Text style={[styles.budget, { color: theme.colors.textSecondary }]}>
            Budget: {formatCurrency(item.budget)}
          </Text>
        )}
        {item.preferredLocation && (
          <Text style={[styles.location, { color: theme.colors.textSecondary }]}>
            Location: {item.preferredLocation}
          </Text>
        )}

        <View style={styles.actions}>
          {item.status === 'new' && (
            <TouchableOpacity
              style={[styles.actionButton, { backgroundColor: theme.colors.primary }]}
              onPress={() => handleStatusChange(item.id, 'contacted')}
            >
              <Text style={styles.actionButtonText}>Mark as Contacted</Text>
            </TouchableOpacity>
          )}
          {item.status === 'contacted' && (
            <TouchableOpacity
              style={[styles.actionButton, { backgroundColor: theme.colors.warning }]}
              onPress={() => handleStatusChange(item.id, 'visited')}
            >
              <Text style={styles.actionButtonText}>Mark as Visited</Text>
            </TouchableOpacity>
          )}
          {item.status === 'visited' && (
            <TouchableOpacity
              style={[styles.actionButton, { backgroundColor: theme.colors.success }]}
              onPress={() => handleStatusChange(item.id, 'closed')}
            >
              <Text style={styles.actionButtonText}>Mark as Closed</Text>
            </TouchableOpacity>
          )}
        </View>

        <Text style={[styles.date, { color: theme.colors.textSecondary }]}>
          {formatDate(item.createdAt)}
        </Text>
      </TouchableOpacity>
    ),
    [theme, navigation, handleStatusChange]
  )

  const keyExtractor = useCallback((item: Lead) => item.id, [])

  if (isLoading) {
    return <Loader fullScreen />
  }

  if (leads.length === 0) {
    return (
      <EmptyState
        title="No Leads"
        message="You don't have any leads yet. Leads will appear here when users show interest in your properties."
      />
    )
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <FlatList
        data={leads}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        removeClippedSubviews
      />
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  listContent: {
    padding: 16,
    gap: 16,
  },
  card: {
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  scoreContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  score: {
    fontSize: 24,
    fontWeight: '700',
  },
  categoryBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  categoryText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '600',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  statusText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '600',
  },
  phone: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 4,
  },
  name: {
    fontSize: 14,
    marginBottom: 4,
  },
  budget: {
    fontSize: 14,
    marginBottom: 4,
  },
  location: {
    fontSize: 14,
    marginBottom: 12,
  },
  actions: {
    marginTop: 8,
  },
  actionButton: {
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  actionButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  date: {
    fontSize: 12,
    marginTop: 8,
  },
})

