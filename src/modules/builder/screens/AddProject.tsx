import React, { useState, useCallback } from 'react'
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
import { useNavigation } from '@react-navigation/native'
import { useTheme } from '../../../shared/theme'
import TextInput from '../../../shared/components/TextInput'
import Button from '../../../shared/components/Button'
import { useImagePicker } from '../../../shared/hooks/useImagePicker'
import { useCreateProjectMutation, useUploadProjectImageMutation } from '../api/builderApi'
import { useAppSelector } from '../../../shared/hooks/useAppSelector'
import { AMENITIES } from '../../../shared/constants'

export default function AddProject() {
  const theme = useTheme()
  const navigation = useNavigation()
  const user = useAppSelector((state) => state.auth.user)
  const [createProject, { isLoading }] = useCreateProjectMutation()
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

  const handlePickImages = useCallback(async () => {
    try {
      const uris = await pickImage({ allowsMultiple: true })
      setImages((prev) => [...prev, ...uris])
    } catch (error) {
      console.error('Image picker error:', error)
    }
  }, [pickImage])

  const handleSubmit = useCallback(async () => {
    if (!user) {
      Alert.alert('Error', 'Please login to continue')
      return
    }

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
      let uploadedImages: string[] = []
      if (images.length > 0) {
        const tempProjectId = `temp_${Date.now()}`
        for (const uri of images) {
          try {
            const result = await uploadImage({ uri, projectId: tempProjectId }).unwrap()
            uploadedImages.push(result.url)
          } catch (error) {
            console.error('Upload error:', error)
          }
        }
      }

      const projectData = {
        builderId: user.id,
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

      await createProject(projectData).unwrap()
      Alert.alert('Success', 'Project created successfully', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ])
    } catch (error: any) {
      Alert.alert('Error', error?.data || 'Failed to create project')
    }
  }, [formData, selectedAmenities, images, user, createProject, uploadImage, navigation])

  const toggleAmenity = useCallback((amenity: string) => {
    setSelectedAmenities((prev) => (prev.includes(amenity) ? prev.filter((a) => a !== amenity) : [...prev, amenity]))
  }, [])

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
                  <Text style={[styles.removePhotoText, { color: theme.colors.card }]}>×</Text>
                </TouchableOpacity>
              </View>
            ))}
          </View>
        </View>

        <Button
          title={isLoading || uploading ? 'Creating...' : 'Create Project'}
          onPress={handleSubmit}
          disabled={isLoading || uploading}
          style={styles.submitButton}
        />
      </ScrollView>
    </KeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    gap: 16,
  },
  row: {
    flexDirection: 'row',
    gap: 12,
  },
  halfInput: {
    flex: 1,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  amenitiesContainer: {
    marginTop: 8,
  },
  amenitiesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  amenityChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#d1d5db',
    backgroundColor: '#f9fafb',
  },
  amenityText: {
    fontSize: 14,
    color: '#374151',
  },
  photosContainer: {
    marginTop: 8,
  },
  addPhotoButton: {
    height: 100,
    borderWidth: 2,
    borderColor: '#d1d5db',
    borderStyle: 'dashed',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  addPhotoText: {
    fontSize: 16,
    color: '#6b7280',
  },
  photosGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  photoItem: {
    width: 100,
    height: 100,
    borderRadius: 8,
    overflow: 'hidden',
    position: 'relative',
  },
  photo: {
    width: '100%',
    height: '100%',
  },
  removePhoto: {
    position: 'absolute',
    top: 4,
    right: 4,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  removePhotoText: {
    fontSize: 18,
    fontWeight: '700',
  },
  submitButton: {
    marginTop: 24,
  },
})
