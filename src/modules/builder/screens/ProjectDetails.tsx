import React from 'react'
import { View, Text, StyleSheet, ScrollView, Image, TouchableOpacity, Linking } from 'react-native'
import { useRoute } from '@react-navigation/native'
import { useTheme } from '../../../shared/theme'
import { useGetProjectQuery } from '../api/builderApi'
import Loader from '../../../shared/components/Loader'
import EmptyState from '../../../shared/components/EmptyState'
import { formatCurrency, formatDate } from '../../../shared/utils'

export default function ProjectDetails() {
  const theme = useTheme()
  const route = useRoute()
  const projectId = (route.params as any)?.id || ''
  const { data: project, isLoading } = useGetProjectQuery(projectId, { skip: !projectId })

  if (isLoading) {
    return <Loader fullScreen />
  }

  if (!project) {
    return <EmptyState title="Project not found" message="The project you're looking for doesn't exist" />
  }

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      {project.images.length > 0 && (
        <ScrollView horizontal pagingEnabled showsHorizontalScrollIndicator={false} style={styles.imageScroll}>
          {project.images.map((image, index) => (
            <Image key={index} source={{ uri: image }} style={styles.image} resizeMode="cover" />
          ))}
        </ScrollView>
      )}

      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={[styles.title, { color: theme.colors.text }]}>{project.name}</Text>
          {project.featured && (
            <View style={[styles.featuredBadge, { backgroundColor: theme.colors.warning }]}>
              <Text style={styles.featuredText}>⭐ Featured</Text>
            </View>
          )}
        </View>

        <View style={styles.priceContainer}>
          <Text style={[styles.priceLabel, { color: theme.colors.textSecondary }]}>Price Range</Text>
          <Text style={[styles.price, { color: theme.colors.primary }]}>
            {formatCurrency(project.priceRange.min)} - {formatCurrency(project.priceRange.max)}
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Description</Text>
          <Text style={[styles.sectionText, { color: theme.colors.textSecondary }]}>{project.description}</Text>
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Location</Text>
          <Text style={[styles.sectionText, { color: theme.colors.textSecondary }]}>
            {project.location.address}, {project.location.city}, {project.location.state} -{' '}
            {project.location.pincode}
          </Text>
        </View>

        {project.amenities.length > 0 && (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Amenities</Text>
            <View style={styles.amenitiesContainer}>
              {project.amenities.map((amenity, index) => (
                <View key={index} style={[styles.amenityTag, { backgroundColor: theme.colors.surface }]}>
                  <Text style={[styles.amenityText, { color: theme.colors.text }]}>{amenity}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Status</Text>
          <View
            style={[
              styles.statusBadge,
              {
                backgroundColor:
                  project.status === 'approved'
                    ? theme.colors.success
                    : project.status === 'pending'
                      ? theme.colors.warning
                      : theme.colors.error,
              },
            ]}
          >
            <Text style={styles.statusText}>{project.status.toUpperCase()}</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Posted</Text>
          <Text style={[styles.sectionText, { color: theme.colors.textSecondary }]}>
            {formatDate(project.createdAt)}
          </Text>
        </View>

        {project.brochure && (
          <TouchableOpacity
            style={[styles.brochureButton, { backgroundColor: theme.colors.primary }]}
            onPress={() => Linking.openURL(project.brochure!)}
          >
            <Text style={styles.brochureButtonText}>Download Brochure</Text>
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
  imageScroll: {
    height: 300,
  },
  image: {
    width: 400,
    height: 300,
  },
  content: {
    padding: 16,
  },
  header: {
    marginBottom: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    marginBottom: 8,
  },
  featuredBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    marginTop: 8,
  },
  featuredText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  priceContainer: {
    marginBottom: 24,
    paddingBottom: 24,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  priceLabel: {
    fontSize: 14,
    marginBottom: 4,
  },
  price: {
    fontSize: 24,
    fontWeight: '700',
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
  },
  sectionText: {
    fontSize: 16,
    lineHeight: 24,
  },
  amenitiesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 8,
  },
  amenityTag: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  amenityText: {
    fontSize: 14,
  },
  statusBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  statusText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  brochureButton: {
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 16,
  },
  brochureButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
})

