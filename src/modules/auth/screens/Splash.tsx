import React, { useEffect } from 'react'
import { View, ActivityIndicator, StyleSheet } from 'react-native'
import { useNavigation } from '@react-navigation/native'
import { useTheme } from '../../../shared/theme'

export default function Splash() {
  const theme = useTheme()
  const nav = useNavigation()

  useEffect(() => {
    const t = setTimeout(() => {
      ;(nav as any).navigate('LoginOtp')
    }, 800)
    return () => clearTimeout(t)
  }, [nav])

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <ActivityIndicator size="large" color={theme.colors.primary} />
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
})
