import React from 'react'
import { TextInput as RNTextInput, StyleSheet, View, Text } from 'react-native'
import { useTheme } from '../theme'

type Props = {
  label?: string
  value: string
  onChangeText: (t: string) => void
  keyboardType?: 'default' | 'number-pad' | 'numeric' | 'phone-pad'
  placeholder?: string
  style?: any
}

export default function TextInput({ label, value, onChangeText, keyboardType, placeholder, style }: Props) {
  const theme = useTheme()

  return (
    <View style={[styles.wrapper, { gap: theme.spacing.xs }]}>
      {label ? (
        <Text style={[theme.typography.caption, { color: theme.colors.textSecondary }]}>{label}</Text>
      ) : null}
      <RNTextInput
        value={value}
        onChangeText={onChangeText}
        keyboardType={keyboardType}
        placeholder={placeholder}
        placeholderTextColor={theme.colors.textSecondary}
        style={[
          {
            height: 44,
            borderWidth: 1,
            borderColor: theme.colors.border,
            borderRadius: theme.borderRadius.md,
            paddingHorizontal: theme.spacing.sm,
            ...theme.typography.body,
            color: theme.colors.text,
            backgroundColor: theme.colors.card,
          },
          style,
        ]}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  wrapper: {},
})
