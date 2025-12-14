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
import Loader from '../../../shared/components/Loader'
import { useImagePicker } from '../../../shared/hooks/useImagePicker'
import { useCreateListingMutation, useUploadListingImageMutation } from '../api/listingsApi'
import { useAppSelector } from '../../../shared/hooks/useAppSelector'
import { AMENITIES, LISTING_TYPES, FURNISHING_TYPES } from '../../../shared/constants'
import type { ListingType, FurnishingType } from '../../../shared/types'

export default function AddListing() {
  const theme = useTheme()
  const navigation = useNavigation()
  const user = useAppSelector((state) => state.auth.user)
  const [createListing, { isLoading }] = useCreateListingMutation()
  const [uploadImage, { isLoading: uploading }] = useUploadListingImageMutation()
  const { pickImage } = useImagePicker()

  const [formData, setFormData] = useState({
    title: '',
    type: 'rent' as ListingType,
    bhk: '',
    price: '',
    deposit: '',
    description: '',
    locality: '',
    city: '',
    state: '',
    pincode: '',
    latitude: 0,
    longitude: 0,
    furnishing: 'unfurnished' as FurnishingType,
  })
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>([])
  const [photos, setPhotos] = useState<string[]>([])

  const handlePickImages = useCallback(async () => {
    try {
      const uris = await pickImage({ allowsMultiple: true })
      setPhotos((prev) => [...prev, ...uris])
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
      !formData.title ||
      !formData.bhk ||
      !formData.price ||
      !formData.description ||
      !formData.locality ||
      !formData.city ||
      photos.length === 0
    ) {
      Alert.alert('Validation Error', 'Please fill all required fields')
      return
    }

    try {
      let uploadedPhotos: string[] = []
      if (photos.length > 0) {
        const tempListingId = `temp_${Date.now()}`
        for (const uri of photos) {
          try {
            const result = await uploadImage({ uri, listingId: tempListingId }).unwrap()
            uploadedPhotos.push(result.url)
          } catch (error) {
            console.error('Upload error:', error)
          }
        }
      }

      const listingData = {
        userId: user.id,
        title: formData.title,
        type: formData.type,
        bhk: parseInt(formData.bhk, 10),
        price: parseFloat(formData.price),
        deposit: formData.deposit ? parseFloat(formData.deposit) : undefined,
        description: formData.description,
        amenities: selectedAmenities,
        locality: formData.locality,
        city: formData.city,
        state: formData.state || '',
        pincode: formData.pincode || '',
        latitude: formData.latitude,
        longitude: formData.longitude,
        photos: uploadedPhotos,
      }

      await createListing(listingData).unwrap()
      Alert.alert('Success', 'Listing created successfully', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ])
    } catch (error: any) {
      Alert.alert('Error', error?.data || 'Failed to create listing')
    }
  }, [formData, selectedAmenities, photos, user, createListing, uploadImage, navigation])

  const toggleAmenity = useCallback((amenity: string) => {
    setSelectedAmenities((prev) => (prev.includes(amenity) ? prev.filter((a) => a !== amenity) : [...prev, amenity]))
  }, [])

  const styles = createStyles(theme)

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: theme.colors.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <TextInput
          label="Title *"
          value={formData.title}
          onChangeText={(text) => setFormData((prev) => ({ ...prev, title: text }))}
          placeholder="e.g., 2 BHK Apartment for Rent"
        />

        <View style={styles.row}>
          <TouchableOpacity
            style={[
              styles.typeButton,
              formData.type === 'rent' && { backgroundColor: theme.colors.primary },
            ]}
            onPress={() => setFormData((prev) => ({ ...prev, type: 'rent' }))}
          >
            <Text style={[styles.typeButtonText, formData.type === 'rent' && { color: theme.colors.card }]}>Rent</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.typeButton,
              formData.type === 'sale' && { backgroundColor: theme.colors.primary },
            ]}
            onPress={() => setFormData((prev) => ({ ...prev, type: 'sale' }))}
          >
            <Text style={[styles.typeButtonText, formData.type === 'sale' && { color: theme.colors.card }]}>Sale</Text>
          </TouchableOpacity>
        </View>

        <TextInput
          label="BHK *"
          value={formData.bhk}
          onChangeText={(text) => setFormData((prev) => ({ ...prev, bhk: text }))}
          keyboardType="number-pad"
          placeholder="e.g., 2"
        />

        <TextInput
          label="Price (₹) *"
          value={formData.price}
          onChangeText={(text) => setFormData((prev) => ({ ...prev, price: text }))}
          keyboardType="numeric"
          placeholder="e.g., 25000"
        />

        {formData.type === 'rent' && (
          <TextInput
            label="Deposit (₹)"
            value={formData.deposit}
            onChangeText={(text) => setFormData((prev) => ({ ...prev, deposit: text }))}
            keyboardType="numeric"
            placeholder="e.g., 50000"
          />
        )}

        <TextInput
          label="Description *"
          value={formData.description}
          onChangeText={(text) => setFormData((prev) => ({ ...prev, description: text }))}
          placeholder="Describe your property..."
        />

        <TextInput
          label="Locality *"
          value={formData.locality}
          onChangeText={(text) => setFormData((prev) => ({ ...prev, locality: text }))}
          placeholder="e.g., Koramangala"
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
                    !selectedAmenities.includes(amenity) && { color: theme.colors.text },
                  ]}
                >
                  {amenity}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.photosContainer}>
          <Text style={[styles.label, { color: theme.colors.text }]}>Photos *</Text>
          <TouchableOpacity style={styles.addPhotoButton} onPress={handlePickImages}>
            <Text style={styles.addPhotoText}>+ Add Photos</Text>
          </TouchableOpacity>
          <View style={styles.photosGrid}>
            {photos.map((uri, index) => (
              <View key={index} style={styles.photoItem}>
                <Image source={{ uri }} style={styles.photo} />
                <TouchableOpacity
                  style={styles.removePhoto}
                  onPress={() => setPhotos((prev) => prev.filter((_, i) => i !== index))}
                >
                  <Text style={styles.removePhotoText}>×</Text>
                </TouchableOpacity>
              </View>
            ))}
          </View>
        </View>

        <Button
          title={isLoading || uploading ? 'Creating...' : 'Create Listing'}
          onPress={handleSubmit}
          disabled={isLoading || uploading}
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
  typeButton: {
    flex: 1,
    height: 44,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.borderRadius.md,
    justifyContent: 'center',
    alignItems: 'center',
  },
  typeButtonText: {
    ...theme.typography.bodyBold,
    color: theme.colors.text,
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
})

