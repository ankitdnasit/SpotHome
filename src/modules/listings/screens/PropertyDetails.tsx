import React, { useEffect, useCallback } from 'react'
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  Dimensions,
  Alert,
  Linking,
} from 'react-native'
import { useRoute, useNavigation } from '@react-navigation/native'
import { useTheme } from '../../../shared/theme'
import { useGetListingQuery, useIncrementViewsMutation } from '../api/listingsApi'
import Loader from '../../../shared/components/Loader'
import EmptyState from '../../../shared/components/EmptyState'
import { formatCurrency, formatDate } from '../../../shared/utils'
import { useAppSelector } from '../../../shared/hooks/useAppSelector'

const { width } = Dimensions.get('window')

export default function PropertyDetails() {
  const theme = useTheme()
  const route = useRoute()
  const navigation = useNavigation()
  const user = useAppSelector((state) => state.auth.user)
  const listingId = (route.params as any)?.id || ''
  const { data: listing, isLoading, error } = useGetListingQuery(listingId, { skip: !listingId })
  const [incrementViews] = useIncrementViewsMutation()

  useEffect(() => {
    if (listing && listing.id !== user?.id) {
      incrementViews(listing.id)
    }
  }, [listing, user, incrementViews])

  const handleCall = useCallback(() => {
    if (listing) {
      Linking.openURL(`tel:${listing.userId}`)
    }
  }, [listing])

  const handleWhatsApp = useCallback(() => {
    if (listing) {
      Linking.openURL(`whatsapp://send?phone=${listing.userId}&text=Hi, I'm interested in your property`)
    }
  }, [listing])

  if (isLoading) {
    return <Loader fullScreen />
  }

  if (error || !listing) {
    return <EmptyState title="Property not found" message="The property you're looking for doesn't exist" />
  }

  const styles = createStyles(theme)

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      {listing.photos.length > 0 && (
        <ScrollView horizontal pagingEnabled showsHorizontalScrollIndicator={false} style={styles.imageScroll}>
          {listing.photos.map((photo, index) => (
            <Image key={index} source={{ uri: photo }} style={styles.image} resizeMode="cover" />
          ))}
        </ScrollView>
      )}

      <View style={styles.content}>
        <View style={styles.header}>
          <View style={styles.titleContainer}>
            <Text style={[styles.title, { color: theme.colors.text }]}>{listing.title}</Text>
            <Text style={[styles.price, { color: theme.colors.primary }]}>
              {formatCurrency(listing.price)}
              {listing.type === 'rent' ? '/month' : ''}
            </Text>
          </View>
          {listing.boosted && (
            <View style={[styles.boostedBadge, { backgroundColor: theme.colors.warning }]}>
              <Text style={[styles.boostedText, { color: theme.colors.card }]}>⭐ Boosted</Text>
            </View>
          )}
        </View>

        <View style={styles.metaContainer}>
          <View style={styles.metaItem}>
            <Text style={[styles.metaLabel, { color: theme.colors.textSecondary }]}>BHK</Text>
            <Text style={[styles.metaValue, { color: theme.colors.text }]}>{listing.bhk}</Text>
          </View>
          <View style={styles.metaItem}>
            <Text style={[styles.metaLabel, { color: theme.colors.textSecondary }]}>Type</Text>
            <Text style={[styles.metaValue, { color: theme.colors.text }]}>{listing.type}</Text>
          </View>
          <View style={styles.metaItem}>
            <Text style={[styles.metaLabel, { color: theme.colors.textSecondary }]}>Views</Text>
            <Text style={[styles.metaValue, { color: theme.colors.text }]}>{listing.views}</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Location</Text>
          <Text style={[styles.sectionText, { color: theme.colors.textSecondary }]}>
            {listing.locality}, {listing.city}, {listing.state} - {listing.pincode}
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Description</Text>
          <Text style={[styles.sectionText, { color: theme.colors.textSecondary }]}>{listing.description}</Text>
        </View>

        {listing.amenities.length > 0 && (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Amenities</Text>
            <View style={styles.amenitiesContainer}>
              {listing.amenities.map((amenity, index) => (
                <View key={index} style={[styles.amenityTag, { backgroundColor: theme.colors.surface }]}>
                  <Text style={[styles.amenityText, { color: theme.colors.text }]}>{amenity}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {listing.deposit && listing.type === 'rent' && (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Deposit</Text>
            <Text style={[styles.sectionText, { color: theme.colors.textSecondary }]}>
              {formatCurrency(listing.deposit)}
            </Text>
          </View>
        )}

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Posted</Text>
          <Text style={[styles.sectionText, { color: theme.colors.textSecondary }]}>
            {formatDate(listing.createdAt)}
          </Text>
        </View>
      </View>

      <View style={[styles.actionBar, { backgroundColor: theme.colors.card, borderTopColor: theme.colors.border }]}>
        <TouchableOpacity style={[styles.actionButton, { backgroundColor: theme.colors.surface }]} onPress={handleCall}>
          <Text style={[styles.actionButtonText, { color: theme.colors.primary }]}>Call</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.actionButton, { backgroundColor: theme.colors.surface }]}
          onPress={handleWhatsApp}
        >
          <Text style={[styles.actionButtonText, { color: theme.colors.primary }]}>WhatsApp</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.actionButton, styles.primaryAction, { backgroundColor: theme.colors.primary }]}
        >
          <Text style={[styles.primaryActionText, { color: theme.colors.card }]}>Get Details</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  )
}

const createStyles = (theme: ReturnType<typeof useTheme>) => StyleSheet.create({
  container: {
    flex: 1,
  },
  imageScroll: {
    height: 300,
  },
  image: {
    width,
    height: 300,
  },
  content: {
    padding: theme.spacing.md,
  },
  header: {
    marginBottom: theme.spacing.md,
  },
  titleContainer: {
    marginBottom: theme.spacing.sm,
  },
  title: {
    ...theme.typography.h2,
    marginBottom: theme.spacing.xs,
  },
  price: {
    ...theme.typography.h1,
    fontSize: 28,
  },
  boostedBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing.xs,
    borderRadius: theme.borderRadius.lg,
    marginTop: theme.spacing.sm,
  },
  boostedText: {
    color: theme.colors.card,
    ...theme.typography.small,
    fontWeight: '600',
  },
  metaContainer: {
    flexDirection: 'row',
    gap: theme.spacing.lg,
    marginBottom: theme.spacing.lg,
    paddingBottom: theme.spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  metaItem: {
    alignItems: 'center',
  },
  metaLabel: {
    ...theme.typography.small,
    marginBottom: theme.spacing.xs,
  },
  metaValue: {
    ...theme.typography.bodyBold,
  },
  section: {
    marginBottom: theme.spacing.lg,
  },
  sectionTitle: {
    ...theme.typography.h3,
    marginBottom: theme.spacing.sm,
  },
  sectionText: {
    ...theme.typography.body,
  },
  amenitiesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.sm,
    marginTop: theme.spacing.sm,
  },
  amenityTag: {
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing.xs,
    borderRadius: theme.borderRadius.full,
  },
  amenityText: {
    ...theme.typography.caption,
  },
  actionBar: {
    flexDirection: 'row',
    padding: theme.spacing.md,
    borderTopWidth: 1,
    gap: theme.spacing.sm,
  },
  actionButton: {
    flex: 1,
    height: 48,
    borderRadius: theme.borderRadius.md,
    justifyContent: 'center',
    alignItems: 'center',
  },
  actionButtonText: {
    ...theme.typography.bodyBold,
  },
  primaryAction: {
    flex: 2,
  },
  primaryActionText: {
    color: theme.colors.card,
    ...theme.typography.bodyBold,
  },
})

