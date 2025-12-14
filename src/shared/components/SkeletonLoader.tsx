import React, { useEffect, useRef } from 'react'
import { View, StyleSheet, Animated } from 'react-native'
import { useTheme } from '../theme'

interface SkeletonLoaderProps {
  width?: number | string
  height?: number
  borderRadius?: number
  style?: any
}

export default function SkeletonLoader({
  width = '100%',
  height = 20,
  borderRadius = 4,
  style,
}: SkeletonLoaderProps) {
  const theme = useTheme()
  const shimmerAnim = useRef(new Animated.Value(0)).current

  useEffect(() => {
    const shimmer = Animated.loop(
      Animated.sequence([
        Animated.timing(shimmerAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(shimmerAnim, {
          toValue: 0,
          duration: 1000,
          useNativeDriver: true,
        }),
      ])
    )
    shimmer.start()
    return () => shimmer.stop()
  }, [])

  const opacity = shimmerAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.3, 0.7],
  })

  return (
    <Animated.View
      style={[
        styles.skeleton,
        {
          width,
          height,
          borderRadius,
          backgroundColor: theme.colors.border,
          opacity,
        },
        style,
      ]}
    />
  )
}

// Pre-built skeleton components
export function PropertyCardSkeleton() {
  return (
    <View style={styles.cardSkeleton}>
      <SkeletonLoader width="100%" height={200} borderRadius={0} />
      <View style={styles.cardContent}>
        <SkeletonLoader width="80%" height={20} style={styles.marginBottom} />
        <SkeletonLoader width="60%" height={16} style={styles.marginBottom} />
        <SkeletonLoader width="40%" height={14} />
      </View>
    </View>
  )
}

export function ListSkeleton({ count = 3 }: { count?: number }) {
  return (
    <View>
      {Array.from({ length: count }).map((_, index) => (
        <View key={index} style={styles.listItem}>
          <SkeletonLoader width={60} height={60} borderRadius={30} />
          <View style={styles.listContent}>
            <SkeletonLoader width="70%" height={16} style={styles.marginBottom} />
            <SkeletonLoader width="50%" height={14} />
          </View>
        </View>
      ))}
    </View>
  )
}

const styles = StyleSheet.create({
  skeleton: {
    overflow: 'hidden',
  },
  cardSkeleton: {
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 16,
  },
  cardContent: {
    padding: 16,
  },
  marginBottom: {
    marginBottom: 8,
  },
  listItem: {
    flexDirection: 'row',
    padding: 16,
    marginBottom: 12,
  },
  listContent: {
    flex: 1,
    marginLeft: 12,
    justifyContent: 'center',
  },
})

