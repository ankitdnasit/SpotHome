import React, { useCallback } from 'react'
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native'
import { useNavigation } from '@react-navigation/native'
import { useTheme } from '../../../shared/theme'
import { useAppSelector } from '../../../shared/hooks/useAppSelector'
import { useGetMyLeadsQuery } from '../../leads/api/leadsApi'
import { formatCurrency } from '../../../shared/utils'
import Loader from '../../../shared/components/Loader'
import EmptyState from '../../../shared/components/EmptyState'

export default function BrokerDashboard() {
  const theme = useTheme()
  const navigation = useNavigation()
  const user = useAppSelector((state) => state.auth.user)
  const { data: leads = [], isLoading } = useGetMyLeadsQuery(
    { userId: user?.id || '', role: 'broker' },
    { skip: !user || user.role !== 'broker' }
  )

  const stats = {
    totalLeads: leads.length,
    hotLeads: leads.filter((l) => l.category === 'hot').length,
    warmLeads: leads.filter((l) => l.category === 'warm').length,
    coldLeads: leads.filter((l) => l.category === 'cold').length,
    newLeads: leads.filter((l) => l.status === 'new').length,
    closedLeads: leads.filter((l) => l.status === 'closed').length,
  }

  if (isLoading) {
    return <Loader fullScreen />
  }

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: theme.colors.text }]}>Broker Dashboard</Text>
        <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>
          Manage your leads and properties
        </Text>
      </View>

      <View style={styles.statsContainer}>
        <View style={[styles.statCard, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}>
          <Text style={[styles.statValue, { color: theme.colors.primary }]}>{stats.totalLeads}</Text>
          <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>Total Leads</Text>
        </View>
        <View style={[styles.statCard, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}>
          <Text style={[styles.statValue, { color: theme.colors.error }]}>{stats.hotLeads}</Text>
          <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>Hot Leads</Text>
        </View>
        <View style={[styles.statCard, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}>
          <Text style={[styles.statValue, { color: theme.colors.warning }]}>{stats.warmLeads}</Text>
          <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>Warm Leads</Text>
        </View>
        <View style={[styles.statCard, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}>
          <Text style={[styles.statValue, { color: theme.colors.success }]}>{stats.closedLeads}</Text>
          <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>Closed</Text>
        </View>
      </View>

      <View style={styles.actionsContainer}>
        <TouchableOpacity
          style={[styles.actionButton, { backgroundColor: theme.colors.primary }]}
          onPress={() => navigation.navigate('MyLeads' as never)}
        >
          <Text style={styles.actionButtonText}>View All Leads</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.actionButton, { backgroundColor: theme.colors.secondary }]}
          onPress={() => navigation.navigate('BuyLeadPacks' as never)}
        >
          <Text style={styles.actionButtonText}>Buy Lead Packs</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.actionButton, { backgroundColor: theme.colors.warning }]}
          onPress={() => navigation.navigate('AddListing' as never)}
        >
          <Text style={styles.actionButtonText}>Add Property</Text>
        </TouchableOpacity>
      </View>

      {stats.newLeads > 0 && (
        <View style={[styles.alertCard, { backgroundColor: theme.colors.info }]}>
          <Text style={styles.alertText}>
            You have {stats.newLeads} new lead{stats.newLeads > 1 ? 's' : ''} to follow up
          </Text>
          <TouchableOpacity
            style={styles.alertButton}
            onPress={() => navigation.navigate('MyLeads' as never)}
          >
            <Text style={styles.alertButtonText}>View Leads</Text>
          </TouchableOpacity>
        </View>
      )}
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    padding: 24,
    alignItems: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    textAlign: 'center',
  },
  statsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: 16,
    gap: 12,
  },
  statCard: {
    width: '47%',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 32,
    fontWeight: '700',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 14,
  },
  actionsContainer: {
    padding: 16,
    gap: 12,
  },
  actionButton: {
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  actionButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  alertCard: {
    margin: 16,
    padding: 16,
    borderRadius: 8,
  },
  alertText: {
    color: '#fff',
    fontSize: 16,
    marginBottom: 12,
  },
  alertButton: {
    backgroundColor: '#fff',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  alertButtonText: {
    color: '#2563eb',
    fontSize: 14,
    fontWeight: '600',
  },
})

