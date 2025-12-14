import React, { useCallback } from 'react'
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Linking, Alert } from 'react-native'
import { useRoute, useNavigation } from '@react-navigation/native'
import { useTheme } from '../../../shared/theme'
import { useGetLeadQuery, useUpdateLeadStatusMutation } from '../api/leadsApi'
import Loader from '../../../shared/components/Loader'
import EmptyState from '../../../shared/components/EmptyState'
import { formatCurrency, formatDateTime } from '../../../shared/utils'
import type { LeadStatus } from '../../../shared/types'

export default function LeadDetail() {
  const theme = useTheme()
  const route = useRoute()
  const navigation = useNavigation()
  const leadId = (route.params as any)?.id || ''
  const { data: lead, isLoading } = useGetLeadQuery(leadId, { skip: !leadId })
  const [updateStatus] = useUpdateLeadStatusMutation()

  const handleCall = useCallback(() => {
    if (lead) {
      Linking.openURL(`tel:${lead.phone}`)
    }
  }, [lead])

  const handleWhatsApp = useCallback(() => {
    if (lead) {
      Linking.openURL(`whatsapp://send?phone=${lead.phone}&text=Hi, I'm interested in your property inquiry`)
    }
  }, [lead])

  const handleEmail = useCallback(() => {
    if (lead?.email) {
      Linking.openURL(`mailto:${lead.email}`)
    }
  }, [lead])

  const handleStatusChange = useCallback(
    async (status: LeadStatus) => {
      if (!lead) return
      try {
        await updateStatus({ id: lead.id, status }).unwrap()
        Alert.alert('Success', 'Lead status updated')
      } catch (error) {
        Alert.alert('Error', 'Failed to update lead status')
      }
    },
    [lead, updateStatus]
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

  if (isLoading) {
    return <Loader fullScreen />
  }

  if (!lead) {
    return <EmptyState title="Lead not found" message="The lead you're looking for doesn't exist" />
  }

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <View style={[styles.header, { backgroundColor: theme.colors.card }]}>
        <View style={styles.scoreContainer}>
          <Text style={[styles.score, { color: getCategoryColor(lead.category) }]}>
            {lead.totalScore}
          </Text>
          <View style={[styles.categoryBadge, { backgroundColor: getCategoryColor(lead.category) }]}>
            <Text style={styles.categoryText}>{lead.category.toUpperCase()}</Text>
          </View>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: getStatusColor(lead.status) }]}>
          <Text style={styles.statusText}>{lead.status.toUpperCase()}</Text>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Contact Information</Text>
        <View style={[styles.infoCard, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}>
          <Text style={[styles.infoLabel, { color: theme.colors.textSecondary }]}>Phone</Text>
          <Text style={[styles.infoValue, { color: theme.colors.text }]}>{lead.phone}</Text>
        </View>
        {lead.name && (
          <View style={[styles.infoCard, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}>
            <Text style={[styles.infoLabel, { color: theme.colors.textSecondary }]}>Name</Text>
            <Text style={[styles.infoValue, { color: theme.colors.text }]}>{lead.name}</Text>
          </View>
        )}
        {lead.email && (
          <View style={[styles.infoCard, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}>
            <Text style={[styles.infoLabel, { color: theme.colors.textSecondary }]}>Email</Text>
            <Text style={[styles.infoValue, { color: theme.colors.text }]}>{lead.email}</Text>
          </View>
        )}
      </View>

      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Requirements</Text>
        {lead.budget && (
          <View style={[styles.infoCard, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}>
            <Text style={[styles.infoLabel, { color: theme.colors.textSecondary }]}>Budget</Text>
            <Text style={[styles.infoValue, { color: theme.colors.text }]}>{formatCurrency(lead.budget)}</Text>
          </View>
        )}
        {lead.preferredLocation && (
          <View style={[styles.infoCard, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}>
            <Text style={[styles.infoLabel, { color: theme.colors.textSecondary }]}>Preferred Location</Text>
            <Text style={[styles.infoValue, { color: theme.colors.text }]}>{lead.preferredLocation}</Text>
          </View>
        )}
        {lead.bhk && (
          <View style={[styles.infoCard, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}>
            <Text style={[styles.infoLabel, { color: theme.colors.textSecondary }]}>BHK</Text>
            <Text style={[styles.infoValue, { color: theme.colors.text }]}>{lead.bhk} BHK</Text>
          </View>
        )}
      </View>

      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Lead Scores</Text>
        <View style={[styles.scoresContainer, { backgroundColor: theme.colors.card }]}>
          <View style={styles.scoreItem}>
            <Text style={[styles.scoreLabel, { color: theme.colors.textSecondary }]}>Phone Validity</Text>
            <Text style={[styles.scoreValue, { color: theme.colors.text }]}>{lead.phoneValidityScore}/20</Text>
          </View>
          <View style={styles.scoreItem}>
            <Text style={[styles.scoreLabel, { color: theme.colors.textSecondary }]}>Budget Match</Text>
            <Text style={[styles.scoreValue, { color: theme.colors.text }]}>{lead.budgetMatch}/15</Text>
          </View>
          <View style={styles.scoreItem}>
            <Text style={[styles.scoreLabel, { color: theme.colors.textSecondary }]}>Location Match</Text>
            <Text style={[styles.scoreValue, { color: theme.colors.text }]}>{lead.locationMatch}/15</Text>
          </View>
          <View style={styles.scoreItem}>
            <Text style={[styles.scoreLabel, { color: theme.colors.textSecondary }]}>Intent Score</Text>
            <Text style={[styles.scoreValue, { color: theme.colors.text }]}>{lead.intentScore}/20</Text>
          </View>
          <View style={styles.scoreItem}>
            <Text style={[styles.scoreLabel, { color: theme.colors.textSecondary }]}>Engagement</Text>
            <Text style={[styles.scoreValue, { color: theme.colors.text }]}>{lead.engagementScore}/10</Text>
          </View>
          <View style={styles.scoreItem}>
            <Text style={[styles.scoreLabel, { color: theme.colors.textSecondary }]}>Behaviour</Text>
            <Text style={[styles.scoreValue, { color: theme.colors.text }]}>{lead.behaviourScore}/10</Text>
          </View>
        </View>
      </View>

      {lead.notes && (
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Notes</Text>
          <View style={[styles.notesCard, { backgroundColor: theme.colors.card }]}>
            <Text style={[styles.notesText, { color: theme.colors.text }]}>{lead.notes}</Text>
          </View>
        </View>
      )}

      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Timeline</Text>
        <View style={[styles.timelineCard, { backgroundColor: theme.colors.card }]}>
          <Text style={[styles.timelineText, { color: theme.colors.textSecondary }]}>
            Created: {formatDateTime(lead.createdAt)}
          </Text>
          {lead.contactedAt && (
            <Text style={[styles.timelineText, { color: theme.colors.textSecondary }]}>
              Contacted: {formatDateTime(lead.contactedAt)}
            </Text>
          )}
          {lead.visitedAt && (
            <Text style={[styles.timelineText, { color: theme.colors.textSecondary }]}>
              Visited: {formatDateTime(lead.visitedAt)}
            </Text>
          )}
          {lead.closedAt && (
            <Text style={[styles.timelineText, { color: theme.colors.textSecondary }]}>
              Closed: {formatDateTime(lead.closedAt)}
            </Text>
          )}
        </View>
      </View>

      <View style={styles.actionsContainer}>
        <TouchableOpacity
          style={[styles.actionButton, { backgroundColor: theme.colors.primary }]}
          onPress={handleCall}
        >
          <Text style={styles.actionButtonText}>Call</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.actionButton, { backgroundColor: theme.colors.success }]}
          onPress={handleWhatsApp}
        >
          <Text style={styles.actionButtonText}>WhatsApp</Text>
        </TouchableOpacity>
        {lead.email && (
          <TouchableOpacity
            style={[styles.actionButton, { backgroundColor: theme.colors.info }]}
            onPress={handleEmail}
          >
            <Text style={styles.actionButtonText}>Email</Text>
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.statusActions}>
        {lead.status === 'new' && (
          <TouchableOpacity
            style={[styles.statusButton, { backgroundColor: theme.colors.warning }]}
            onPress={() => handleStatusChange('contacted')}
          >
            <Text style={styles.statusButtonText}>Mark as Contacted</Text>
          </TouchableOpacity>
        )}
        {lead.status === 'contacted' && (
          <TouchableOpacity
            style={[styles.statusButton, { backgroundColor: theme.colors.primary }]}
            onPress={() => handleStatusChange('visited')}
          >
            <Text style={styles.statusButtonText}>Mark as Visited</Text>
          </TouchableOpacity>
        )}
        {lead.status === 'visited' && (
          <TouchableOpacity
            style={[styles.statusButton, { backgroundColor: theme.colors.success }]}
            onPress={() => handleStatusChange('closed')}
          >
            <Text style={styles.statusButtonText}>Mark as Closed</Text>
          </TouchableOpacity>
        )}
      </View>
    </ScrollView>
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
    padding: 20,
    marginBottom: 16,
  },
  scoreContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  score: {
    fontSize: 48,
    fontWeight: '700',
  },
  categoryBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  categoryText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '700',
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  statusText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '700',
  },
  section: {
    padding: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 12,
  },
  infoCard: {
    padding: 16,
    borderRadius: 8,
    borderWidth: 1,
    marginBottom: 8,
  },
  infoLabel: {
    fontSize: 12,
    marginBottom: 4,
  },
  infoValue: {
    fontSize: 16,
    fontWeight: '600',
  },
  scoresContainer: {
    padding: 16,
    borderRadius: 8,
  },
  scoreItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  scoreLabel: {
    fontSize: 14,
  },
  scoreValue: {
    fontSize: 14,
    fontWeight: '600',
  },
  notesCard: {
    padding: 16,
    borderRadius: 8,
  },
  notesText: {
    fontSize: 14,
    lineHeight: 20,
  },
  timelineCard: {
    padding: 16,
    borderRadius: 8,
  },
  timelineText: {
    fontSize: 14,
    marginBottom: 4,
  },
  actionsContainer: {
    flexDirection: 'row',
    padding: 16,
    gap: 12,
  },
  actionButton: {
    flex: 1,
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  actionButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  statusActions: {
    padding: 16,
  },
  statusButton: {
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  statusButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
})

