import React, { useCallback, useMemo } from 'react'
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Image, Alert } from 'react-native'
import { useNavigation } from '@react-navigation/native'
import { useTheme } from '../../../shared/theme'
import { useGetMyListingsQuery, useDeleteListingMutation } from '../api/listingsApi'
import { useAppSelector } from '../../../shared/hooks/useAppSelector'
import Loader from '../../../shared/components/Loader'
import EmptyState from '../../../shared/components/EmptyState'
import { formatCurrency, formatDate } from '../../../shared/utils'
import type { PropertyListing } from '../../../shared/types'

export default function MyListings() {
  const theme = useTheme()
  const navigation = useNavigation()
  const user = useAppSelector((state) => state.auth.user)
  const { data: listings = [], isLoading } = useGetMyListingsQuery(user?.id || '', { skip: !user })
  const [deleteListing] = useDeleteListingMutation()

  const handleDelete = useCallback(
    (id: string) => {
      Alert.alert('Delete Listing', 'Are you sure you want to delete this listing?', [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteListing(id).unwrap()
            } catch (error) {
              Alert.alert('Error', 'Failed to delete listing')
            }
          },
        },
      ])
    },
    [deleteListing]
  )

  const handleEdit = useCallback(
    (listing: PropertyListing) => {
      navigation.navigate('EditListing' as never, { listing } as never)
    },
    [navigation]
  )

  const renderItem = useCallback(
    ({ item }: { item: PropertyListing }) => (
      <TouchableOpacity
        style={[styles.card, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}
        onPress={() => navigation.navigate('PropertyDetails' as never, { id: item.id } as never)}
      >
        {item.photos.length > 0 && (
          <Image source={{ uri: item.photos[0] }} style={styles.image} resizeMode="cover" />
        )}
        <View style={styles.cardContent}>
          <View style={styles.cardHeader}>
            <Text style={[styles.cardTitle, { color: theme.colors.text }]} numberOfLines={1}>
              {item.title}
            </Text>
            {item.boosted && (
              <View style={[styles.statusBadge, { backgroundColor: theme.colors.warning }]}>
                <Text style={[styles.statusText, { color: theme.colors.card }]}>⭐</Text>
              </View>
            )}
          </View>
          <Text style={[styles.cardPrice, { color: theme.colors.primary }]}>
            {formatCurrency(item.price)}
            {item.type === 'rent' ? '/month' : ''}
          </Text>
          <Text style={[styles.cardLocation, { color: theme.colors.textSecondary }]}>
            {item.locality}, {item.city}
          </Text>
          <View style={styles.cardMeta}>
            <Text style={[styles.cardMetaText, { color: theme.colors.textSecondary }]}>
              {item.bhk} BHK • {item.type}
            </Text>
            <Text style={[styles.cardMetaText, { color: theme.colors.textSecondary }]}>
              {formatDate(item.createdAt)}
            </Text>
          </View>
          <View style={styles.statusRow}>
            <View
              style={[
                styles.statusBadge,
                {
                  backgroundColor:
                    item.status === 'approved'
                      ? theme.colors.success
                      : item.status === 'pending'
                        ? theme.colors.warning
                        : theme.colors.error,
                },
              ]}
            >
              <Text style={[styles.statusText, { color: theme.colors.card }]}>{item.status.toUpperCase()}</Text>
            </View>
            <View style={styles.actions}>
              <TouchableOpacity
                style={styles.actionButton}
                onPress={() => handleEdit(item)}
              >
                <Text style={[styles.actionText, { color: theme.colors.primary }]}>Edit</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.actionButton}
                onPress={() => handleDelete(item.id)}
              >
                <Text style={[styles.actionText, { color: theme.colors.error }]}>Delete</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </TouchableOpacity>
    ),
    [theme, navigation, handleEdit, handleDelete]
  )

  const keyExtractor = useCallback((item: PropertyListing) => item.id, [])
  const styles = createStyles(theme)

  if (isLoading) {
    return <Loader fullScreen />
  }

  if (listings.length === 0) {
    return (
      <EmptyState
        title="No Listings"
        message="You haven't created any listings yet. Create your first listing to get started!"
      />
    )
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <FlatList
        data={listings}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        removeClippedSubviews
        getItemLayout={(data, index) => ({
          length: 200,
          offset: 200 * index,
          index,
        })}
      />
    </View>
  )
}

const createStyles = (theme: ReturnType<typeof useTheme>) => StyleSheet.create({
  container: {
    flex: 1,
  },
  listContent: {
    padding: theme.spacing.md,
    gap: theme.spacing.md,
  },
  card: {
    borderRadius: theme.borderRadius.lg,
    overflow: 'hidden',
    borderWidth: 1,
    marginBottom: theme.spacing.sm,
  },
  image: {
    width: '100%',
    height: 200,
  },
  cardContent: {
    padding: theme.spacing.md,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.sm,
  },
  cardTitle: {
    ...theme.typography.h3,
    flex: 1,
  },
  cardPrice: {
    ...theme.typography.h2,
    fontSize: 22,
    marginBottom: theme.spacing.xs,
  },
  cardLocation: {
    ...theme.typography.caption,
    marginBottom: theme.spacing.sm,
  },
  cardMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: theme.spacing.sm,
  },
  cardMetaText: {
    ...theme.typography.small,
  },
  statusRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  statusBadge: {
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing.xs,
    borderRadius: theme.borderRadius.sm,
  },
  statusText: {
    ...theme.typography.small,
    fontWeight: '600',
  },
  actions: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
  },
  actionButton: {
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing.xs,
  },
  actionText: {
    ...theme.typography.caption,
    fontWeight: '600',
  },
})

