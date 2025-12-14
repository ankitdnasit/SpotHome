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
import { useGetListingQuery, useUpdateListingMutation, useUploadListingImageMutation } from '../api/listingsApi'
import { AMENITIES, LISTING_TYPES, FURNISHING_TYPES } from '../../../shared/constants'
import type { ListingType, FurnishingType } from '../../../shared/types'

export default function EditListing() {
  const theme = useTheme()
  const route = useRoute()
  const navigation = useNavigation()
  const listingId = (route.params as any)?.listing?.id || ''
  const { data: listing, isLoading } = useGetListingQuery(listingId, { skip: !listingId })
  const [updateListing, { isLoading: updating }] = useUpdateListingMutation()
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

  useEffect(() => {
    if (listing) {
      setFormData({
        title: listing.title,
        type: listing.type,
        bhk: listing.bhk.toString(),
        price: listing.price.toString(),
        deposit: listing.deposit?.toString() || '',
        description: listing.description,
        locality: listing.locality,
        city: listing.city,
        state: listing.state,
        pincode: listing.pincode,
        latitude: listing.latitude,
        longitude: listing.longitude,
        furnishing: 'unfurnished',
      })
      setSelectedAmenities(listing.amenities || [])
      setPhotos(listing.photos || [])
    }
  }, [listing])

  const handlePickImages = useCallback(async () => {
    try {
      const uris = await pickImage({ allowsMultiple: true })
      setPhotos((prev) => [...prev, ...uris])
    } catch (error) {
      console.error('Image picker error:', error)
    }
  }, [pickImage])

  const handleSubmit = useCallback(async () => {
    if (!listing) return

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
      let uploadedPhotos = [...photos.filter((p) => p.startsWith('http'))]
      const newPhotos = photos.filter((p) => !p.startsWith('http'))

      if (newPhotos.length > 0) {
        for (const uri of newPhotos) {
          try {
            const result = await uploadImage({ uri, listingId: listing.id }).unwrap()
            uploadedPhotos.push(result.url)
          } catch (error) {
            console.error('Upload error:', error)
          }
        }
      }

      const updateData = {
        id: listing.id,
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

      await updateListing(updateData).unwrap()
      Alert.alert('Success', 'Listing updated successfully', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ])
    } catch (error: any) {
      Alert.alert('Error', error?.data || 'Failed to update listing')
    }
  }, [formData, selectedAmenities, photos, listing, updateListing, uploadImage, navigation])

  const toggleAmenity = useCallback((amenity: string) => {
    setSelectedAmenities((prev) => (prev.includes(amenity) ? prev.filter((a) => a !== amenity) : [...prev, amenity]))
  }, [])

  const styles = createStyles(theme)

  if (isLoading) {
    return <Loader fullScreen />
  }

  if (!listing) {
    return (
      <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
        <Text style={[styles.errorText, { color: theme.colors.text }]}>Listing not found</Text>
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
          title={updating || uploading ? 'Updating...' : 'Update Listing'}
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
  errorText: {
    ...theme.typography.body,
    textAlign: 'center',
    marginTop: theme.spacing.xl,
    color: theme.colors.error,
  },
})

