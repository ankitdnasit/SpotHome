import React from 'react'
import { View, Text, StyleSheet } from 'react-native'
import { useTheme } from '../theme'

interface EmptyStateProps {
  title: string
  message?: string
  icon?: React.ReactNode
}

export default function EmptyState({ title, message, icon }: EmptyStateProps) {
  const theme = useTheme()

  return (
    <View style={styles.container}>
      {icon}
      <Text style={[styles.title, { color: theme.colors.text }]}>{title}</Text>
      {message && <Text style={[styles.message, { color: theme.colors.textSecondary }]}>{message}</Text>}
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  title: {
    fontSize: 20,
    fontWeight: '600',
    marginTop: 16,
    textAlign: 'center',
  },
  message: {
    fontSize: 16,
    marginTop: 8,
    textAlign: 'center',
  },
})

