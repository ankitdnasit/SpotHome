import React from 'react'
import { ActivityIndicator, View, StyleSheet } from 'react-native'
import { useTheme } from '../theme'

interface LoaderProps {
  size?: 'small' | 'large'
  color?: string
  fullScreen?: boolean
}

export default function Loader({ size = 'large', color, fullScreen = false }: LoaderProps) {
  const theme = useTheme()
  const loaderColor = color || theme.colors.primary

  if (fullScreen) {
    return (
      <View
        style={[
          StyleSheet.absoluteFill,
          {
            justifyContent: 'center',
            alignItems: 'center',
            backgroundColor: theme.colors.background,
            opacity: 0.9,
          },
        ]}
      >
        <ActivityIndicator size={size} color={loaderColor} />
      </View>
    )
  }

  return <ActivityIndicator size={size} color={loaderColor} />
}

