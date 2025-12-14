import React, { useCallback } from 'react'
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Image, Alert } from 'react-native'
import { useNavigation } from '@react-navigation/native'
import { useTheme } from '../../../shared/theme'
import { useGetMyProjectsQuery, useDeleteProjectMutation } from '../api/builderApi'
import { useAppSelector } from '../../../shared/hooks/useAppSelector'
import Loader from '../../../shared/components/Loader'
import EmptyState from '../../../shared/components/EmptyState'
import { formatCurrency, formatDate } from '../../../shared/utils'
import type { BuilderProject } from '../../../shared/types'

export default function MyProjects() {
  const theme = useTheme()
  const navigation = useNavigation()
  const user = useAppSelector((state) => state.auth.user)
  const { data: projects = [], isLoading } = useGetMyProjectsQuery(user?.id || '', { skip: !user })
  const [deleteProject] = useDeleteProjectMutation()

  const handleDelete = useCallback(
    (id: string) => {
      Alert.alert('Delete Project', 'Are you sure you want to delete this project?', [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteProject(id).unwrap()
            } catch (error) {
              Alert.alert('Error', 'Failed to delete project')
            }
          },
        },
      ])
    },
    [deleteProject]
  )

  const handleEdit = useCallback(
    (project: BuilderProject) => {
      navigation.navigate('EditProject' as never, { project } as never)
    },
    [navigation]
  )

  const renderItem = useCallback(
    ({ item }: { item: BuilderProject }) => (
      <TouchableOpacity
        style={[styles.card, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}
        onPress={() => navigation.navigate('ProjectDetails' as never, { id: item.id } as never)}
      >
        {item.images.length > 0 && (
          <Image source={{ uri: item.images[0] }} style={styles.image} resizeMode="cover" />
        )}
        <View style={styles.cardContent}>
          <View style={styles.cardHeader}>
            <Text style={[styles.cardTitle, { color: theme.colors.text }]} numberOfLines={1}>
              {item.name}
            </Text>
            {item.featured && (
              <View style={[styles.statusBadge, { backgroundColor: theme.colors.warning }]}>
                <Text style={styles.statusText}>⭐ Featured</Text>
              </View>
            )}
          </View>
          <Text style={[styles.cardPrice, { color: theme.colors.primary }]}>
            {formatCurrency(item.priceRange.min)} - {formatCurrency(item.priceRange.max)}
          </Text>
          <Text style={[styles.cardLocation, { color: theme.colors.textSecondary }]}>
            {item.location.city}, {item.location.state}
          </Text>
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
              <Text style={styles.statusText}>{item.status.toUpperCase()}</Text>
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
          <Text style={[styles.date, { color: theme.colors.textSecondary }]}>
            {formatDate(item.createdAt)}
          </Text>
        </View>
      </TouchableOpacity>
    ),
    [theme, navigation, handleEdit, handleDelete]
  )

  const keyExtractor = useCallback((item: BuilderProject) => item.id, [])

  if (isLoading) {
    return <Loader fullScreen />
  }

  if (projects.length === 0) {
    return (
      <EmptyState
        title="No Projects"
        message="You haven't created any projects yet. Create your first project to get started!"
      />
    )
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <FlatList
        data={projects}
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
    overflow: 'hidden',
    borderWidth: 1,
    marginBottom: 8,
  },
  image: {
    width: '100%',
    height: 200,
  },
  cardContent: {
    padding: 16,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
    flex: 1,
  },
  cardPrice: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 4,
  },
  cardLocation: {
    fontSize: 14,
    marginBottom: 12,
  },
  statusRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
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
  actions: {
    flexDirection: 'row',
    gap: 12,
  },
  actionButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  actionText: {
    fontSize: 14,
    fontWeight: '600',
  },
  date: {
    fontSize: 12,
  },
})

