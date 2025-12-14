import React from 'react'
import { View, Text, StyleSheet } from 'react-native'
import Button from '../../../shared/components/Button'
import { useCreateUserMutation } from '../api/authApi'
import { supabase } from '../../../shared/services/supabase'
import { useNavigation } from '@react-navigation/native'
import { useTheme } from '../../../shared/theme'

export default function RoleSelection() {
  const theme = useTheme()
  const [createUser, { isLoading }] = useCreateUserMutation()
  const nav = useNavigation()

  const setRole = async (role: 'owner' | 'broker' | 'builder' | 'tenant') => {
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      const profile = await createUser({ phone: user.phone || '', role }).unwrap().catch(() => undefined)
      if (profile) {
        // @ts-ignore
        nav.reset({ index: 0, routes: [{ name: 'Home' }] })
      }
    } catch (error) {
      console.error('Error setting role:', error)
    }
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background, padding: theme.spacing.md, gap: theme.spacing.sm }]}>
      <Text style={[theme.typography.h2, { color: theme.colors.text }]}>Select Role</Text>
      <Button title={isLoading ? '...' : 'Owner'} onPress={() => setRole('owner')} disabled={isLoading} />
      <Button title={isLoading ? '...' : 'Broker'} onPress={() => setRole('broker')} disabled={isLoading} />
      <Button title={isLoading ? '...' : 'Builder'} onPress={() => setRole('builder')} disabled={isLoading} />
      <Button title={isLoading ? '...' : 'Tenant/Buyer'} onPress={() => setRole('tenant')} disabled={isLoading} />
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
})
