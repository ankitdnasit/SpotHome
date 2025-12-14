import React, { useCallback } from 'react'
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image, Alert } from 'react-native'
import { useNavigation } from '@react-navigation/native'
import { useTheme } from '../../../shared/theme'
import { useAppSelector } from '../../../shared/hooks/useAppSelector'
import { useImagePicker } from '../../../shared/hooks/useImagePicker'
import { useUploadProfilePhotoMutation } from '../api/profileApi'
import { getInitials } from '../../../shared/utils'
import Button from '../../../shared/components/Button'
import { supabase } from '../../../shared/services/supabase'

export default function Profile() {
  const theme = useTheme()
  const navigation = useNavigation()
  const user = useAppSelector((state) => state.auth.user)
  const [uploadPhoto, { isLoading: uploading }] = useUploadProfilePhotoMutation()
  const { pickImage } = useImagePicker()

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

  const handleLogout = useCallback(async () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Logout',
        style: 'destructive',
        onPress: async () => {
          try {
            await supabase.auth.signOut()
            // Navigation will be handled by auth state listener
          } catch (error) {
            Alert.alert('Error', 'Failed to logout')
          }
        },
      },
    ])
  }, [])

  if (!user) {
    return (
      <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
        <Text style={[styles.errorText, { color: theme.colors.text }]}>Please login to view profile</Text>
      </View>
    )
  }

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={handlePickPhoto} disabled={uploading}>
          {user.photoURL ? (
            <Image source={{ uri: user.photoURL }} style={styles.avatar} />
          ) : (
            <View style={[styles.avatarPlaceholder, { backgroundColor: theme.colors.primary }]}>
              <Text style={styles.avatarText}>{getInitials(user.displayName)}</Text>
            </View>
          )}
        </TouchableOpacity>
        <Text style={[styles.name, { color: theme.colors.text }]}>
          {user.displayName || 'User'}
        </Text>
        <Text style={[styles.phone, { color: theme.colors.textSecondary }]}>{user.phone}</Text>
        <Text style={[styles.role, { color: theme.colors.primary }]}>{user.role.toUpperCase()}</Text>
      </View>

      <View style={styles.section}>
        <TouchableOpacity
          style={[styles.menuItem, { borderBottomColor: theme.colors.border }]}
          onPress={() => navigation.navigate('EditProfile' as never)}
        >
          <Text style={[styles.menuText, { color: theme.colors.text }]}>Edit Profile</Text>
          <Text style={styles.menuArrow}>›</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.menuItem, { borderBottomColor: theme.colors.border }]}
          onPress={() => navigation.navigate('MyListings' as never)}
        >
          <Text style={[styles.menuText, { color: theme.colors.text }]}>My Listings</Text>
          <Text style={styles.menuArrow}>›</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.menuItem, { borderBottomColor: theme.colors.border }]}
          onPress={() => navigation.navigate('MyLeads' as never)}
        >
          <Text style={[styles.menuText, { color: theme.colors.text }]}>My Leads</Text>
          <Text style={styles.menuArrow}>›</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.menuItem, { borderBottomColor: theme.colors.border }]}
          onPress={() => navigation.navigate('Payments' as never)}
        >
          <Text style={[styles.menuText, { color: theme.colors.text }]}>Payments</Text>
          <Text style={styles.menuArrow}>›</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.menuItem, { borderBottomColor: theme.colors.border }]}
          onPress={() => navigation.navigate('Notifications' as never)}
        >
          <Text style={[styles.menuText, { color: theme.colors.text }]}>Notifications</Text>
          <Text style={styles.menuArrow}>›</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.menuItem, { borderBottomColor: theme.colors.border }]}
          onPress={() => navigation.navigate('Settings' as never)}
        >
          <Text style={[styles.menuText, { color: theme.colors.text }]}>Settings</Text>
          <Text style={styles.menuArrow}>›</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.logoutSection}>
        <Button title="Logout" onPress={handleLogout} style={styles.logoutButton} />
      </View>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    alignItems: 'center',
    padding: 32,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    marginBottom: 16,
  },
  avatarPlaceholder: {
    width: 100,
    height: 100,
    borderRadius: 50,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  avatarText: {
    fontSize: 36,
    fontWeight: '700',
    color: '#fff',
  },
  name: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 4,
  },
  phone: {
    fontSize: 16,
    marginBottom: 4,
  },
  role: {
    fontSize: 14,
    fontWeight: '600',
  },
  section: {
    marginTop: 16,
  },
  menuItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
  },
  menuText: {
    fontSize: 16,
  },
  menuArrow: {
    fontSize: 24,
    color: '#9ca3af',
  },
  logoutSection: {
    padding: 16,
    marginTop: 32,
  },
  logoutButton: {
    backgroundColor: '#ef4444',
  },
  errorText: {
    fontSize: 16,
    textAlign: 'center',
    marginTop: 32,
  },
})

