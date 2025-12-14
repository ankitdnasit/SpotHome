import React from 'react'
import { Pressable, Text, StyleSheet, ViewStyle } from 'react-native'
import { useTheme } from '../theme'

type Props = {
  title: string
  onPress: () => void
  disabled?: boolean
  style?: ViewStyle
  variant?: 'primary' | 'secondary' | 'danger'
}

export default function Button({ title, onPress, disabled, style, variant = 'primary' }: Props) {
  const theme = useTheme()

  const getBackgroundColor = () => {
    if (disabled) return theme.colors.textSecondary
    switch (variant) {
      case 'secondary':
        return theme.colors.secondary
      case 'danger':
        return theme.colors.error
      default:
        return theme.colors.primary
    }
  }

  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        {
          height: 48,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: getBackgroundColor(),
          borderRadius: theme.borderRadius.md,
          paddingHorizontal: theme.spacing.md,
        },
        pressed && { opacity: 0.85 },
        style,
      ]}
    >
      <Text style={[theme.typography.bodyBold, { color: '#fff' }]}>{title}</Text>
    </Pressable>
  )
}
