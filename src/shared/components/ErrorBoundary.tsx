import React, { Component, ErrorInfo } from 'react'
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native'

// Static theme to avoid hook issues in ErrorBoundary
const staticTheme = {
  colors: {
    text: '#111827',
    textSecondary: '#6b7280',
    primary: '#2563eb',
    background: '#ffffff',
    card: '#ffffff'
  },
  spacing: { md: 16, sm: 8 },
  borderRadius: { md: 8 },
  typography: { h2: { fontSize: 24, fontWeight: '700' }, body: { fontSize: 16 } }
}

interface Props {
  children: React.ReactNode
  fallback?: React.ReactNode
}

interface State {
  hasError: boolean
  error?: Error
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error }
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo)
  }

  resetError = () => {
    this.setState({ hasError: false, error: undefined })
  }

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return <>{this.props.fallback}</>
      }
      
      return (
        <View style={[styles.container, { backgroundColor: staticTheme.colors.background }]}>
          <Text style={[styles.title, { color: staticTheme.colors.text }]}>Something went wrong</Text>
          <Text style={[styles.message, { color: staticTheme.colors.textSecondary }]}>
            {this.state.error?.message || 'An unexpected error occurred'}
          </Text>
          <TouchableOpacity
            style={[styles.button, {
              backgroundColor: staticTheme.colors.primary,
              borderRadius: staticTheme.borderRadius.md,
              paddingHorizontal: staticTheme.spacing.md,
              paddingVertical: staticTheme.spacing.sm
            }]}
            onPress={this.resetError}
          >
            <Text style={[styles.buttonText, { color: '#fff' }]}>Try Again</Text>
          </TouchableOpacity>
        </View>
      )
    }

    return this.props.children
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 8,
  },
  message: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 24,
  },
  button: {
    paddingHorizontal: 24,
    paddingVertical: 12,
  },
  buttonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
})

