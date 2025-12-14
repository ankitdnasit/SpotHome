import React, { useEffect } from 'react'
import { StatusBar, useColorScheme } from 'react-native'
import { SafeAreaProvider } from 'react-native-safe-area-context'
import { Provider } from 'react-redux'
import { ErrorBoundary } from './src/shared/components/ErrorBoundary'
import RootNavigation from './src/app/navigation'
import { store } from './src/app/store'
import { GestureHandlerRootView } from 'react-native-gesture-handler'
import { notificationHandler } from './src/modules/notifications/services/notificationHandler'
import { isSupabaseConfigured } from './src/shared/services/supabase'

export default function App() {
  const isDarkMode = useColorScheme() === 'dark'

  useEffect(() => {
    // Setup notification handlers (using mock handlers for now since Supabase doesn't have built-in messaging)
    if (isSupabaseConfigured()) {
      notificationHandler.setupForegroundHandler((remoteMessage) => {
        console.log('Foreground notification received:', remoteMessage)
      })

      notificationHandler.setupBackgroundHandler((remoteMessage) => {
        console.log('Background notification received:', remoteMessage)
      })

      notificationHandler.setupNotificationOpenedHandler((remoteMessage) => {
        console.log('Notification opened:', remoteMessage)
      })

      // Mock notification permission request for Supabase
      console.log('Notification system ready (Supabase)')
    }

    return () => {
      notificationHandler.cleanup()
    }
  }, [])

  return (
    <ErrorBoundary>
      <Provider store={store}>
        <SafeAreaProvider>
          <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />
          <GestureHandlerRootView style={{ flex: 1 }}>
            <RootNavigation />
          </GestureHandlerRootView>
        </SafeAreaProvider>
      </Provider>
    </ErrorBoundary>
  )
}
