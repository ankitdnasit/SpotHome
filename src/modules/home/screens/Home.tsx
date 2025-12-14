import React, { useCallback, useMemo } from 'react'
import { View, Text, FlatList, TouchableOpacity, Image, StyleSheet } from 'react-native'
import { useNavigation } from '@react-navigation/native'
import { useTheme } from '../../../shared/theme'
import { useFeedQuery } from '../api/homeApi'
import type { PropertyListing } from '../../../shared/types'
import { formatCurrency } from '../../../shared/utils'
import Loader from '../../../shared/components/Loader'
import EmptyState from '../../../shared/components/EmptyState'

export default function Home() {
  const theme = useTheme()
  const navigation = useNavigation()
  const { data, isLoading, refetch } = useFeedQuery({ limit: 20 })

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
              <View style={[styles.boostedBadge, { backgroundColor: theme.colors.warning }]}>
                <Text style={[styles.boostedText, { color: theme.colors.card }]}>⭐</Text>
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
          <Text style={[styles.cardMeta, { color: theme.colors.textSecondary }]}>
            {item.bhk} BHK • {item.type}
          </Text>
        </View>
      </TouchableOpacity>
    ),
    [theme, navigation]
  )

  const keyExtractor = useCallback((item: PropertyListing) => item.id, [])

  const getItemLayout = useCallback(
    (_: any, index: number) => ({ length: 200, offset: 200 * index, index }),
    []
  )
  const styles = createStyles(theme)

  if (isLoading && !data) {
    return <Loader fullScreen />
  }

  if (!data || data.items.length === 0) {
    return <EmptyState title="No Listings" message="No properties available at the moment" />
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <FlatList
        data={data.items}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        getItemLayout={getItemLayout}
        removeClippedSubviews
        onEndReachedThreshold={0.6}
        onEndReached={() => {
          // Load more logic can be implemented with pagination
        }}
        onRefresh={refetch}
        refreshing={isLoading}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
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
  boostedBadge: {
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing.xs,
    borderRadius: theme.borderRadius.sm,
  },
  boostedText: {
    ...theme.typography.small,
  },
  cardPrice: {
    ...theme.typography.h2,
    fontSize: 22,
    marginBottom: theme.spacing.xs,
  },
  cardLocation: {
    ...theme.typography.caption,
    marginBottom: theme.spacing.xs,
  },
  cardMeta: {
    ...theme.typography.small,
  },
})
