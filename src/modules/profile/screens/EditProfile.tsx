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
import { useAppSelector } from '../../../shared/hooks/useAppSelector'
import { useUpdateProfileMutation, useUploadProfilePhotoMutation } from '../api/profileApi'
import { getInitials } from '../../../shared/utils'

export default function EditProfile() {
  const theme = useTheme()
  const navigation = useNavigation()
  const user = useAppSelector((state) => state.auth.user)
  const [updateProfile, { isLoading }] = useUpdateProfileMutation()
  const [uploadPhoto, { isLoading: uploading }] = useUploadProfilePhotoMutation()
  const { pickImage } = useImagePicker()

  const [formData, setFormData] = useState({
    displayName: user?.displayName || '',
    email: user?.email || '',
    address: user?.address || '',
    city: user?.city || '',
    state: user?.state || '',
    pincode: user?.pincode || '',
  })

  const handlePickPhoto = useCallback(async () => {
    if (!user) return
    try {
      const uris = await pickImage({ allowsMultiple: false })
      if (uris.length > 0) {
        await uploadPhoto({ uri: uris[0], userId: user.id }).unwrap()
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to upload photo')
    }
  }, [user, pickImage, uploadPhoto])

  const handleSubmit = useCallback(async () => {
    if (!user) {
      Alert.alert('Error', 'Please login to continue')
      return
    }

    try {
      await updateProfile({
        id: user.id,
        ...formData,
      }).unwrap()
      Alert.alert('Success', 'Profile updated successfully', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ])
    } catch (error: any) {
      Alert.alert('Error', error?.data || 'Failed to update profile')
    }
  }, [formData, user, updateProfile, navigation])

  if (!user) {
    return (
      <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
        <Text style={[styles.errorText, { color: theme.colors.text }]}>Please login to continue</Text>
      </View>
    )
  }

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: theme.colors.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.photoSection}>
          <TouchableOpacity onPress={handlePickPhoto} disabled={uploading}>
            {user.photoURL ? (
              <Image source={{ uri: user.photoURL }} style={styles.avatar} />
            ) : (
              <View style={[styles.avatarPlaceholder, { backgroundColor: theme.colors.primary }]}>
                <Text style={styles.avatarText}>{getInitials(user.displayName)}</Text>
              </View>
            )}
          </TouchableOpacity>
          <Text style={[styles.photoHint, { color: theme.colors.textSecondary }]}>
            Tap to change photo
          </Text>
        </View>

        <TextInput
          label="Display Name"
          value={formData.displayName}
          onChangeText={(text) => setFormData((prev) => ({ ...prev, displayName: text }))}
          placeholder="Enter your name"
        />

        <TextInput
          label="Email"
          value={formData.email}
          onChangeText={(text) => setFormData((prev) => ({ ...prev, email: text }))}
          keyboardType="email-address"
          placeholder="Enter your email"
        />

        <TextInput
          label="Address"
          value={formData.address}
          onChangeText={(text) => setFormData((prev) => ({ ...prev, address: text }))}
          placeholder="Enter your address"
        />

        <TextInput
          label="City"
          value={formData.city}
          onChangeText={(text) => setFormData((prev) => ({ ...prev, city: text }))}
          placeholder="Enter your city"
        />

        <TextInput
          label="State"
          value={formData.state}
          onChangeText={(text) => setFormData((prev) => ({ ...prev, state: text }))}
          placeholder="Enter your state"
        />

        <TextInput
          label="Pincode"
          value={formData.pincode}
          onChangeText={(text) => setFormData((prev) => ({ ...prev, pincode: text }))}
          keyboardType="number-pad"
          placeholder="Enter pincode"
        />

        <Button
          title={isLoading || uploading ? 'Updating...' : 'Update Profile'}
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
  photoSection: {
    alignItems: 'center',
    marginBottom: 24,
  },
  avatar: {
    width: 120,
    height: 120,
    borderRadius: 60,
    marginBottom: 8,
  },
  avatarPlaceholder: {
    width: 120,
    height: 120,
    borderRadius: 60,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  avatarText: {
    fontSize: 48,
    fontWeight: '700',
    color: '#fff',
  },
  photoHint: {
    fontSize: 14,
  },
  submitButton: {
    marginTop: 24,
  },
  errorText: {
    fontSize: 16,
    textAlign: 'center',
    marginTop: 32,
  },
})

