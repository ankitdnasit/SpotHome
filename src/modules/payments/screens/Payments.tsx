import React from 'react'
import { View, Text, StyleSheet, FlatList } from 'react-native'
import { useTheme } from '../../../shared/theme'
import { useAppSelector } from '../../../shared/hooks/useAppSelector'
import { useGetMyPaymentsQuery } from '../api/paymentsApi'
import Loader from '../../../shared/components/Loader'
import EmptyState from '../../../shared/components/EmptyState'
import { formatCurrency, formatDateTime } from '../../../shared/utils'
import type { Payment } from '../../../shared/types'

export default function Payments() {
  const theme = useTheme()
  const user = useAppSelector((state) => state.auth.user)
  const { data: payments = [], isLoading } = useGetMyPaymentsQuery(user?.id || '', { skip: !user })

  const renderItem = ({ item }: { item: Payment }) => {
    const statusColor =
      item.status === 'completed'
        ? theme.colors.success
        : item.status === 'pending'
          ? theme.colors.warning
          : theme.colors.error

    return (
      <View style={[styles.paymentCard, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}>
        <View style={styles.paymentHeader}>
          <Text style={[styles.paymentType, { color: theme.colors.text }]}>
            {item.type.replace('_', ' ').toUpperCase()}
          </Text>
          <View style={[styles.statusBadge, { backgroundColor: statusColor }]}>
            <Text style={styles.statusText}>{item.status.toUpperCase()}</Text>
          </View>
        </View>
        <Text style={[styles.paymentAmount, { color: theme.colors.primary }]}>
          {formatCurrency(item.amount)}
        </Text>
        {item.plan && (
          <Text style={[styles.paymentPlan, { color: theme.colors.textSecondary }]}>
            Plan: {item.plan}
          </Text>
        )}
        {item.leadPackSize && (
          <Text style={[styles.paymentPlan, { color: theme.colors.textSecondary }]}>
            Lead Pack: {item.leadPackSize} leads
          </Text>
        )}
        <Text style={[styles.paymentDate, { color: theme.colors.textSecondary }]}>
          {formatDateTime(item.createdAt)}
        </Text>
        {item.transactionId && (
          <Text style={[styles.transactionId, { color: theme.colors.textSecondary }]}>
            Txn ID: {item.transactionId}
          </Text>
        )}
      </View>
    )
  }

  const keyExtractor = (item: Payment) => item.id

  if (isLoading) {
    return <Loader fullScreen />
  }

  if (payments.length === 0) {
    return (
      <EmptyState
        title="No Payments"
        message="You haven't made any payments yet"
      />
    )
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <FlatList
        data={payments}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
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
  paymentCard: {
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
  },
  paymentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  paymentType: {
    fontSize: 16,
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
  paymentAmount: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 8,
  },
  paymentPlan: {
    fontSize: 14,
    marginBottom: 4,
  },
  paymentDate: {
    fontSize: 12,
    marginTop: 8,
  },
  transactionId: {
    fontSize: 12,
    marginTop: 4,
    fontFamily: 'monospace',
  },
})

