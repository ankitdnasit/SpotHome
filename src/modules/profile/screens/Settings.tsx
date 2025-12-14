import React, { useCallback } from 'react'
import { View, Text, StyleSheet, ScrollView, Switch, TouchableOpacity, Alert } from 'react-native'
import { useNavigation } from '@react-navigation/native'
import { useTheme } from '../../../shared/theme'
import { useAppSelector } from '../../../shared/hooks/useAppSelector'
import { supabase } from '../../../shared/services/supabase'
import { storage } from '../../../shared/utils'
import { STORAGE_KEYS } from '../../../shared/constants'

export default function Settings() {
  const theme = useTheme()
  const navigation = useNavigation()
  const user = useAppSelector((state) => state.auth.user)
  const [darkMode, setDarkMode] = React.useState(false)
  const [notificationsEnabled, setNotificationsEnabled] = React.useState(true)

  React.useEffect(() => {
    loadSettings()
  }, [])

  const loadSettings = async () => {
    const savedTheme = await storage.get<string>(STORAGE_KEYS.THEME)
    setDarkMode(savedTheme === 'dark')
  }

  const handleToggleDarkMode = useCallback(async (value: boolean) => {
    setDarkMode(value)
    await storage.set(STORAGE_KEYS.THEME, value ? 'dark' : 'light')
    // Theme will be applied on next app restart or via theme provider
  }, [])

  const handleToggleNotifications = useCallback((value: boolean) => {
    setNotificationsEnabled(value)
    // Implement notification permission logic
  }, [])

  const handleDeleteAccount = useCallback(() => {
    Alert.alert(
      'Delete Account',
      'Are you sure you want to delete your account? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            // Implement account deletion
            Alert.alert('Info', 'Account deletion feature coming soon')
          },
        },
      ]
    )
  }, [])

  const handleLogout = useCallback(async () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Logout',
        style: 'destructive',
        onPress: async () => {
          try {
            await supabase.auth.signOut()
          } catch (error) {
            Alert.alert('Error', 'Failed to logout')
          }
        },
      },
    ])
  }, [])

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Preferences</Text>

        <View style={[styles.settingItem, { borderBottomColor: theme.colors.border }]}>
          <View style={styles.settingContent}>
            <Text style={[styles.settingLabel, { color: theme.colors.text }]}>Dark Mode</Text>
            <Text style={[styles.settingDescription, { color: theme.colors.textSecondary }]}>
              Enable dark theme
            </Text>
          </View>
          <Switch value={darkMode} onValueChange={handleToggleDarkMode} />
        </View>

        <View style={[styles.settingItem, { borderBottomColor: theme.colors.border }]}>
          <View style={styles.settingContent}>
            <Text style={[styles.settingLabel, { color: theme.colors.text }]}>Notifications</Text>
            <Text style={[styles.settingDescription, { color: theme.colors.textSecondary }]}>
              Receive push notifications
            </Text>
          </View>
          <Switch value={notificationsEnabled} onValueChange={handleToggleNotifications} />
        </View>
      </View>

      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Account</Text>

        <TouchableOpacity
          style={[styles.settingItem, { borderBottomColor: theme.colors.border }]}
          onPress={() => navigation.navigate('EditProfile' as never)}
        >
          <View style={styles.settingContent}>
            <Text style={[styles.settingLabel, { color: theme.colors.text }]}>Edit Profile</Text>
            <Text style={[styles.settingDescription, { color: theme.colors.textSecondary }]}>
              Update your personal information
            </Text>
          </View>
          <Text style={styles.arrow}>›</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.settingItem, { borderBottomColor: theme.colors.border }]}
          onPress={() => navigation.navigate('Payments' as never)}
        >
          <View style={styles.settingContent}>
            <Text style={[styles.settingLabel, { color: theme.colors.text }]}>Payment History</Text>
            <Text style={[styles.settingDescription, { color: theme.colors.textSecondary }]}>
              View your payment transactions
            </Text>
          </View>
          <Text style={styles.arrow}>›</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>About</Text>

        <View style={[styles.settingItem, { borderBottomColor: theme.colors.border }]}>
          <View style={styles.settingContent}>
            <Text style={[styles.settingLabel, { color: theme.colors.text }]}>Version</Text>
            <Text style={[styles.settingDescription, { color: theme.colors.textSecondary }]}>
              1.0.0
            </Text>
          </View>
        </View>

        <TouchableOpacity
          style={[styles.settingItem, { borderBottomColor: theme.colors.border }]}
          onPress={() => Alert.alert('Terms', 'Terms of Service content')}
        >
          <Text style={[styles.settingLabel, { color: theme.colors.text }]}>Terms of Service</Text>
          <Text style={styles.arrow}>›</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.settingItem, { borderBottomColor: theme.colors.border }]}
          onPress={() => Alert.alert('Privacy', 'Privacy Policy content')}
        >
          <Text style={[styles.settingLabel, { color: theme.colors.text }]}>Privacy Policy</Text>
          <Text style={styles.arrow}>›</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.section}>
        <TouchableOpacity
          style={[styles.dangerButton, { backgroundColor: theme.colors.error }]}
          onPress={handleDeleteAccount}
        >
          <Text style={styles.dangerButtonText}>Delete Account</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.logoutButton, { borderColor: theme.colors.border }]}
          onPress={handleLogout}
        >
          <Text style={[styles.logoutButtonText, { color: theme.colors.text }]}>Logout</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  section: {
    marginTop: 24,
    paddingHorizontal: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 12,
  },
  settingItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
  },
  settingContent: {
    flex: 1,
  },
  settingLabel: {
    fontSize: 16,
    marginBottom: 4,
  },
  settingDescription: {
    fontSize: 14,
  },
  arrow: {
    fontSize: 24,
    color: '#9ca3af',
    marginLeft: 16,
  },
  dangerButton: {
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 24,
  },
  dangerButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  logoutButton: {
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 12,
    borderWidth: 1,
  },
  logoutButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
})

