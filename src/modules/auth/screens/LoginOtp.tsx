import React, { useState } from 'react'
import { View, Text, StyleSheet, Alert } from 'react-native'
import { useSendOtpMutation, useVerifyOtpMutation } from '../api/authApi'
import TextInput from '../../../shared/components/TextInput'
import Button from '../../../shared/components/Button'
import { useNavigation } from '@react-navigation/native'
import { useTheme } from '../../../shared/theme'

export default function LoginOtp() {
  const theme = useTheme()
  const [phone, setPhone] = useState('')
  const [code, setCode] = useState('')
  const [sendOtp, { isLoading: sending }] = useSendOtpMutation()
  const [verifyOtp, { isLoading: verifying }] = useVerifyOtpMutation()
  const nav = useNavigation()

  const onSend = async () => {
    if (!phone) {
      Alert.alert('Error', 'Please enter a phone number')
      return
    }

    // Basic phone number validation for Indian numbers
    const phoneRegex = /^\+91[6-9]\d{9}$/
    if (!phoneRegex.test(phone)) {
      Alert.alert('Error', 'Please enter a valid Indian phone number (e.g., +919876543210)')
      return
    }

    try {
      await sendOtp({ phone }).unwrap()
      Alert.alert('Success', 'OTP sent successfully!')
    } catch (error: any) {
      console.error('OTP send error:', error)
      Alert.alert('Error', error?.data || 'Failed to send OTP. Please try again.')
    }
  }

  const onVerify = async () => {
    if (!phone || !code) return
    try {
      const res = await verifyOtp({ phone, token: code }).unwrap()
      if (res?.user) {
        // @ts-ignore
        nav.navigate('RoleSelection')
      }
    } catch (error: any) {
      console.error('OTP verify error:', error)
      Alert.alert('Error', error?.data || 'Invalid OTP. Please try again.')
    }
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background, padding: theme.spacing.md, gap: theme.spacing.md }]}>
      <Text style={[theme.typography.h2, { color: theme.colors.text }]}>Login</Text>
      <TextInput label="Phone" value={phone} onChangeText={setPhone} keyboardType="phone-pad" placeholder="+91..." />
      <Button title={sending ? 'Sending...' : 'Send OTP'} onPress={onSend} disabled={sending} />
      <TextInput label="OTP" value={code} onChangeText={setCode} keyboardType="number-pad" placeholder="123456" />
      <Button title={verifying ? 'Verifying...' : 'Verify'} onPress={onVerify} disabled={verifying} />
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
})
