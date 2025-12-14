import React, { useEffect, useRef } from 'react'
import { View, Text, StyleSheet, Animated, TouchableOpacity } from 'react-native'
import { useTheme } from '../theme'

export type ToastType = 'success' | 'error' | 'info' | 'warning'

interface ToastProps {
  message: string
  type?: ToastType
  visible: boolean
  duration?: number
  onHide: () => void
}

export default function Toast({ message, type = 'info', visible, duration = 3000, onHide }: ToastProps) {
  const theme = useTheme()
  const fadeAnim = useRef(new Animated.Value(0)).current
  const slideAnim = useRef(new Animated.Value(-100)).current

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.spring(slideAnim, {
          toValue: 0,
          useNativeDriver: true,
        }),
      ]).start()

      const timer = setTimeout(() => {
        hideToast()
      }, duration)

      return () => clearTimeout(timer)
    } else {
      hideToast()
    }
  }, [visible, duration])

  const hideToast = () => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: -100,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start(() => {
      onHide()
    })
  }

  if (!visible) return null

  const getBackgroundColor = () => {
    switch (type) {
      case 'success':
        return theme.colors.success
      case 'error':
        return theme.colors.error
      case 'warning':
        return theme.colors.warning
      default:
        return theme.colors.info
    }
  }

  return (
    <Animated.View
      style={[
        styles.container,
        {
          opacity: fadeAnim,
          transform: [{ translateY: slideAnim }],
        },
      ]}
      pointerEvents="box-none"
    >
      <View
        style={[
          styles.toast,
          {
            backgroundColor: getBackgroundColor(),
            shadowColor: '#000',
          },
        ]}
      >
        <Text style={styles.message}>{message}</Text>
        <TouchableOpacity onPress={hideToast} style={styles.closeButton}>
          <Text style={styles.closeText}>×</Text>
        </TouchableOpacity>
      </View>
    </Animated.View>
  )
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 60,
    left: 16,
    right: 16,
    zIndex: 9999,
  },
  toast: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  message: {
    flex: 1,
    color: '#fff',
    fontSize: 14,
    fontWeight: '500',
  },
  closeButton: {
    marginLeft: 12,
    padding: 4,
  },
  closeText: {
    color: '#fff',
    fontSize: 20,
    fontWeight: '700',
  },
})

// Toast Manager Hook
let toastQueue: Array<{ message: string; type: ToastType; id: string }> = []
let toastListeners: Array<(toast: { message: string; type: ToastType; id: string } | null) => void> = []

export const showToast = (message: string, type: ToastType = 'info') => {
  const id = Date.now().toString()
  toastQueue.push({ message, type, id })
  toastListeners.forEach((listener) => listener(toastQueue[0] || null))
}

export const useToast = () => {
  const [currentToast, setCurrentToast] = React.useState<{ message: string; type: ToastType; id: string } | null>(null)

  React.useEffect(() => {
    const listener = (toast: { message: string; type: ToastType; id: string } | null) => {
      setCurrentToast(toast)
    }
    toastListeners.push(listener)

    return () => {
      toastListeners = toastListeners.filter((l) => l !== listener)
    }
  }, [])

  const hideToast = () => {
    if (currentToast) {
      toastQueue = toastQueue.filter((t) => t.id !== currentToast.id)
      const nextToast = toastQueue[0] || null
      toastListeners.forEach((listener) => listener(nextToast))
      setCurrentToast(null)
    }
  }

  return {
    toast: currentToast,
    hideToast,
  }
}
