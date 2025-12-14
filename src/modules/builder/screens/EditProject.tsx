import React, { useState, useEffect, useCallback } from 'react'
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Alert,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
  Image,
} from 'react-native'
import { useRoute, useNavigation } from '@react-navigation/native'
import { useTheme } from '../../../shared/theme'
import TextInput from '../../../shared/components/TextInput'
import Button from '../../../shared/components/Button'
import Loader from '../../../shared/components/Loader'
import { useImagePicker } from '../../../shared/hooks/useImagePicker'
import { useGetProjectQuery, useUpdateProjectMutation, useUploadProjectImageMutation } from '../api/builderApi'
import { AMENITIES } from '../../../shared/constants'

export default function EditProject() {
  const theme = useTheme()
  const route = useRoute()
  const navigation = useNavigation()
  const projectId = (route.params as any)?.project?.id || ''
  const { data: project, isLoading } = useGetProjectQuery(projectId, { skip: !projectId })
  const [updateProject, { isLoading: updating }] = useUpdateProjectMutation()
  const [uploadImage, { isLoading: uploading }] = useUploadProjectImageMutation()
  const { pickImage } = useImagePicker()

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    minPrice: '',
    maxPrice: '',
    address: '',
    city: '',
    state: '',
    pincode: '',
    latitude: 0,
    longitude: 0,
    featured: false,
  })
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>([])
  const [images, setImages] = useState<string[]>([])

  useEffect(() => {
    if (project) {
      setFormData({
        name: project.name,
        description: project.description,
        minPrice: project.priceRange.min.toString(),
        maxPrice: project.priceRange.max.toString(),
        address: project.location.address,
        city: project.location.city,
        state: project.location.state,
        pincode: project.location.pincode,
        latitude: project.location.latitude,
        longitude: project.location.longitude,
        featured: project.featured,
      })
      setSelectedAmenities(project.amenities || [])
      setImages(project.images || [])
    }
  }, [project])

  const handlePickImages = useCallback(async () => {
    try {
      const uris = await pickImage({ allowsMultiple: true })
      setImages((prev) => [...prev, ...uris])
    } catch (error) {
      console.error('Image picker error:', error)
    }
  }, [pickImage])

  const handleSubmit = useCallback(async () => {
    if (!project) return

    if (
      !formData.name ||
      !formData.description ||
      !formData.minPrice ||
      !formData.maxPrice ||
      !formData.address ||
      !formData.city ||
      images.length === 0
    ) {
      Alert.alert('Validation Error', 'Please fill all required fields')
      return
    }

    try {
      let uploadedImages = [...images.filter((img) => img.startsWith('http'))]
      const newImages = images.filter((img) => !img.startsWith('http'))

      if (newImages.length > 0) {
        for (const uri of newImages) {
          try {
            const result = await uploadImage({ uri, projectId: project.id }).unwrap()
            uploadedImages.push(result.url)
          } catch (error) {
            console.error('Upload error:', error)
          }
        }
      }

      const updateData = {
        id: project.id,
        name: formData.name,
        description: formData.description,
        priceRange: {
          min: parseFloat(formData.minPrice),
          max: parseFloat(formData.maxPrice),
        },
        amenities: selectedAmenities,
        location: {
          address: formData.address,
          city: formData.city,
          state: formData.state || '',
          pincode: formData.pincode || '',
          latitude: formData.latitude,
          longitude: formData.longitude,
        },
        images: uploadedImages,
        featured: formData.featured,
      }

      await updateProject(updateData).unwrap()
      Alert.alert('Success', 'Project updated successfully', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ])
    } catch (error: any) {
      Alert.alert('Error', error?.data || 'Failed to update project')
    }
  }, [formData, selectedAmenities, images, project, updateProject, uploadImage, navigation])

  const toggleAmenity = useCallback((amenity: string) => {
    setSelectedAmenities((prev) => (prev.includes(amenity) ? prev.filter((a) => a !== amenity) : [...prev, amenity]))
  }, [])

  const styles = createStyles(theme)

  if (isLoading) {
    return <Loader fullScreen />
  }

  if (!project) {
    return (
      <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
        <Text style={[styles.errorText, { color: theme.colors.text }]}>Project not found</Text>
      </View>
    )
  }

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: theme.colors.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <TextInput
          label="Project Name *"
          value={formData.name}
          onChangeText={(text) => setFormData((prev) => ({ ...prev, name: text }))}
          placeholder="e.g., Green Valley Apartments"
        />

        <TextInput
          label="Description *"
          value={formData.description}
          onChangeText={(text) => setFormData((prev) => ({ ...prev, description: text }))}
          placeholder="Describe your project..."
        />

        <View style={styles.row}>
          <TextInput
            label="Min Price (₹) *"
            value={formData.minPrice}
            onChangeText={(text) => setFormData((prev) => ({ ...prev, minPrice: text }))}
            keyboardType="numeric"
            placeholder="e.g., 5000000"
            style={styles.halfInput}
          />
          <TextInput
            label="Max Price (₹) *"
            value={formData.maxPrice}
            onChangeText={(text) => setFormData((prev) => ({ ...prev, maxPrice: text }))}
            keyboardType="numeric"
            placeholder="e.g., 10000000"
            style={styles.halfInput}
          />
        </View>

        <TextInput
          label="Address *"
          value={formData.address}
          onChangeText={(text) => setFormData((prev) => ({ ...prev, address: text }))}
          placeholder="Full address"
        />

        <TextInput
          label="City *"
          value={formData.city}
          onChangeText={(text) => setFormData((prev) => ({ ...prev, city: text }))}
          placeholder="e.g., Bangalore"
        />

        <View style={styles.amenitiesContainer}>
          <Text style={[styles.label, { color: theme.colors.text }]}>Amenities</Text>
          <View style={styles.amenitiesGrid}>
            {AMENITIES.map((amenity) => (
              <TouchableOpacity
                key={amenity}
                style={[
                  styles.amenityChip,
                  selectedAmenities.includes(amenity) && { backgroundColor: theme.colors.primary },
                ]}
                onPress={() => toggleAmenity(amenity)}
              >
                <Text
                  style={[
                    styles.amenityText,
                    selectedAmenities.includes(amenity) && { color: theme.colors.card },
                  ]}
                >
                  {amenity}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.photosContainer}>
          <Text style={[styles.label, { color: theme.colors.text }]}>Images *</Text>
          <TouchableOpacity style={styles.addPhotoButton} onPress={handlePickImages}>
            <Text style={styles.addPhotoText}>+ Add Images</Text>
          </TouchableOpacity>
          <View style={styles.photosGrid}>
            {images.map((uri, index) => (
              <View key={index} style={styles.photoItem}>
                <Image source={{ uri }} style={styles.photo} />
                <TouchableOpacity
                  style={styles.removePhoto}
                  onPress={() => setImages((prev) => prev.filter((_, i) => i !== index))}
                >
                  <Text style={styles.removePhotoText}>×</Text>
                </TouchableOpacity>
              </View>
            ))}
          </View>
        </View>

        <Button
          title={updating || uploading ? 'Updating...' : 'Update Project'}
          onPress={handleSubmit}
          disabled={updating || uploading}
          style={styles.submitButton}
        />
      </ScrollView>
    </KeyboardAvoidingView>
  )
}

const createStyles = (theme: ReturnType<typeof useTheme>) => StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    padding: theme.spacing.md,
    gap: theme.spacing.md,
  },
  row: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
  },
  halfInput: {
    flex: 1,
  },
  label: {
    ...theme.typography.caption,
    fontWeight: '600',
    marginBottom: theme.spacing.sm,
  },
  amenitiesContainer: {
    marginTop: theme.spacing.sm,
  },
  amenitiesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.sm,
  },
  amenityChip: {
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing.xs,
    borderRadius: theme.borderRadius.full,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.surface,
  },
  amenityText: {
    ...theme.typography.caption,
    color: theme.colors.text,
  },
  photosContainer: {
    marginTop: theme.spacing.sm,
  },
  addPhotoButton: {
    height: 100,
    borderWidth: 2,
    borderColor: theme.colors.border,
    borderStyle: 'dashed',
    borderRadius: theme.borderRadius.md,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: theme.spacing.sm,
  },
  addPhotoText: {
    ...theme.typography.body,
    color: theme.colors.textSecondary,
  },
  photosGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.sm,
  },
  photoItem: {
    width: 100,
    height: 100,
    borderRadius: theme.borderRadius.md,
    overflow: 'hidden',
    position: 'relative',
  },
  photo: {
    width: '100%',
    height: '100%',
  },
  removePhoto: {
    position: 'absolute',
    top: theme.spacing.xs,
    right: theme.spacing.xs,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: theme.colors.shadow + '99',
    justifyContent: 'center',
    alignItems: 'center',
  },
  removePhotoText: {
    color: theme.colors.card,
    fontSize: 18,
    fontWeight: '700',
  },
  submitButton: {
    marginTop: theme.spacing.lg,
  },
  errorText: {
    ...theme.typography.body,
    textAlign: 'center',
    marginTop: theme.spacing.xl,
    color: theme.colors.error,
  },
})

