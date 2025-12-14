import React, { useEffect } from 'react'
import { NavigationContainer, DefaultTheme, DarkTheme } from '@react-navigation/native'
import { createNativeStackNavigator } from '@react-navigation/native-stack'
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs'
import { useColorScheme } from 'react-native'
import { useAppSelector, useAppDispatch } from '../hooks'
import { setUser } from '../../modules/auth/slice/authSlice'
import { supabase } from '../../shared/services/supabase'
import { useTheme } from '../../shared/theme'
import linking from './linking'

// Auth Screens
import Splash from '../../modules/auth/screens/Splash'
import LoginOtp from '../../modules/auth/screens/LoginOtp'
import RoleSelection from '../../modules/auth/screens/RoleSelection'

// Home Screens
import Home from '../../modules/home/screens/Home'

// Listing Screens
import AddListing from '../../modules/listings/screens/AddListing'
import PropertyDetails from '../../modules/listings/screens/PropertyDetails'
import MyListings from '../../modules/listings/screens/MyListings'

// Builder Screens
import AddProject from '../../modules/builder/screens/AddProject'
import ProjectDetails from '../../modules/builder/screens/ProjectDetails'

// Broker Screens
import BrokerDashboard from '../../modules/broker/screens/BrokerDashboard'
import BuyLeadPacks from '../../modules/broker/screens/BuyLeadPacks'

// Leads Screens
import LeadDetail from '../../modules/leads/screens/LeadDetail'

// Profile Screens
import Profile from '../../modules/profile/screens/Profile'

export type RootStackParamList = {
  // Auth
  Splash: undefined
  LoginOtp: undefined
  RoleSelection: undefined
  // Main Tabs
  MainTabs: undefined
  // Home
  Home: undefined
  // Listings
  AddListing: undefined
  EditListing: { listing: any }
  PropertyDetails: { id: string }
  MyListings: undefined
  // Builder
  AddProject: undefined
  EditProject: { project: any }
  ProjectDetails: { id: string }
  MyProjects: undefined
  // Broker
  BrokerDashboard: undefined
  BuyLeadPacks: undefined
  MyLeads: undefined
  // Leads
  LeadList: undefined
  LeadDetail: { id: string }
  // Payments
  Payments: undefined
  BoostPlans: undefined
  SubscriptionPlans: undefined
  PaymentSuccess: { paymentId: string }
  // Profile
  Profile: undefined
  EditProfile: undefined
  Settings: undefined
  // Notifications
  Notifications: undefined
}

const Stack = createNativeStackNavigator<RootStackParamList>()
const Tab = createBottomTabNavigator()

function MainTabs() {
  const appTheme = useTheme()
  const scheme = useColorScheme()
  const navTheme = scheme === 'dark' ? DarkTheme : DefaultTheme

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: appTheme.colors.primary,
        tabBarInactiveTintColor: appTheme.colors.textSecondary,
        tabBarStyle: {
          backgroundColor: appTheme.colors.card,
          borderTopColor: appTheme.colors.border,
        },
      }}
    >
      <Tab.Screen name="Home" component={Home} />
      <Tab.Screen name="MyListings" component={MyListings} />
      <Tab.Screen name="Profile" component={Profile} />
    </Tab.Navigator>
  )
}

export default function RootNavigation() {
  const scheme = useColorScheme()
  const dispatch = useAppDispatch()
  const user = useAppSelector((state) => state.auth.user)

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (_event: any, session: any) => {
      try {
        if (session?.user) {
          const { data, error } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', session.user.id)
            .single()
          if (!error && data) {
            dispatch(setUser(data as any))
          } else {
            dispatch(setUser(undefined))
          }
        } else {
          dispatch(setUser(undefined))
        }
      } catch {
        dispatch(setUser(undefined))
      }
    })
    return () => subscription?.unsubscribe()
  }, [dispatch])

  // user state is managed via Supabase auth subscription above

  const navigationTheme = scheme === 'dark' ? DarkTheme : DefaultTheme

  return (
    <NavigationContainer theme={navigationTheme} linking={linking}>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {!user ? (
          <>
            <Stack.Screen name="Splash" component={Splash} />
            <Stack.Screen name="LoginOtp" component={LoginOtp} options={{ headerShown: true, title: 'Login' }} />
            <Stack.Screen
              name="RoleSelection"
              component={RoleSelection}
              options={{ headerShown: true, title: 'Select Role' }}
            />
          </>
        ) : (
          <>
            <Stack.Screen name="MainTabs" component={MainTabs} />
            <Stack.Screen
              name="AddListing"
              component={AddListing}
              options={{ headerShown: true, title: 'Add Listing' }}
            />
            <Stack.Screen
              name="PropertyDetails"
              component={PropertyDetails}
              options={{ headerShown: true, title: 'Property Details' }}
            />
            <Stack.Screen
              name="AddProject"
              component={AddProject}
              options={{ headerShown: true, title: 'Add Project' }}
            />
            <Stack.Screen
              name="EditListing"
              component={require('../../modules/listings/screens/EditListing').default}
              options={{ headerShown: true, title: 'Edit Listing' }}
            />
            <Stack.Screen
              name="EditProfile"
              component={require('../../modules/profile/screens/EditProfile').default}
              options={{ headerShown: true, title: 'Edit Profile' }}
            />
            <Stack.Screen
              name="Settings"
              component={require('../../modules/profile/screens/Settings').default}
              options={{ headerShown: true, title: 'Settings' }}
            />
            <Stack.Screen
              name="MyLeads"
              component={require('../../modules/leads/screens/MyLeads').default}
              options={{ headerShown: true, title: 'My Leads' }}
            />
            <Stack.Screen
              name="BoostPlans"
              component={require('../../modules/payments/screens/BoostPlans').default}
              options={{ headerShown: true, title: 'Boost Plans' }}
            />
            <Stack.Screen
              name="Notifications"
              component={require('../../modules/notifications/screens/Notifications').default}
              options={{ headerShown: true, title: 'Notifications' }}
            />
            <Stack.Screen
              name="Payments"
              component={require('../../modules/payments/screens/Payments').default}
              options={{ headerShown: true, title: 'Payments' }}
            />
            <Stack.Screen
              name="BrokerDashboard"
              component={BrokerDashboard}
              options={{ headerShown: true, title: 'Broker Dashboard' }}
            />
            <Stack.Screen
              name="BuyLeadPacks"
              component={BuyLeadPacks}
              options={{ headerShown: true, title: 'Buy Lead Packs' }}
            />
            <Stack.Screen
              name="ProjectDetails"
              component={ProjectDetails}
              options={{ headerShown: true, title: 'Project Details' }}
            />
            <Stack.Screen
              name="LeadDetail"
              component={LeadDetail}
              options={{ headerShown: true, title: 'Lead Details' }}
            />
            <Stack.Screen
              name="SubscriptionPlans"
              component={require('../../modules/payments/screens/SubscriptionPlans').default}
              options={{ headerShown: true, title: 'Subscription Plans' }}
            />
            <Stack.Screen
              name="PaymentSuccess"
              component={require('../../modules/payments/screens/PaymentSuccess').default}
              options={{ headerShown: true, title: 'Payment Success' }}
            />
            <Stack.Screen
              name="EditProject"
              component={require('../../modules/builder/screens/EditProject').default}
              options={{ headerShown: true, title: 'Edit Project' }}
            />
            <Stack.Screen
              name="MyProjects"
              component={require('../../modules/builder/screens/MyProjects').default}
              options={{ headerShown: true, title: 'My Projects' }}
            />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  )
}
