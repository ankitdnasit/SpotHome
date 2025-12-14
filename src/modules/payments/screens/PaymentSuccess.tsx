import React, { useEffect } from 'react'
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native'
import { useRoute, useNavigation } from '@react-navigation/native'
import { useTheme } from '../../../shared/theme'
import Button from '../../../shared/components/Button'

export default function PaymentSuccess() {
  const theme = useTheme()
  const route = useRoute()
  const navigation = useNavigation()
  const paymentId = (route.params as any)?.paymentId || ''

  useEffect(() => {
    // Track successful payment
    console.log('Payment successful:', paymentId)
  }, [paymentId])

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <View style={styles.content}>
        <View style={[styles.iconContainer, { backgroundColor: theme.colors.success }]}>
          <Text style={styles.checkmark}>✓</Text>
        </View>
        <Text style={[styles.title, { color: theme.colors.text }]}>Payment Successful!</Text>
        <Text style={[styles.message, { color: theme.colors.textSecondary }]}>
          Your payment has been processed successfully. You will receive a confirmation email shortly.
        </Text>
        {paymentId && (
          <Text style={[styles.paymentId, { color: theme.colors.textSecondary }]}>
            Transaction ID: {paymentId}
          </Text>
        )}
        <Button
          title="Continue"
          onPress={() => navigation.navigate('Home' as never)}
          style={styles.button}
        />
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  content: {
    alignItems: 'center',
    width: '100%',
  },
  iconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  checkmark: {
    fontSize: 48,
    color: '#fff',
    fontWeight: '700',
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    marginBottom: 12,
    textAlign: 'center',
  },
  message: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 24,
  },
  paymentId: {
    fontSize: 12,
    fontFamily: 'monospace',
    marginBottom: 32,
  },
  button: {
    width: '100%',
  },
})

