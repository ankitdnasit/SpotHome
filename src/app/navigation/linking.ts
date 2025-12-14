import { LinkingOptions } from '@react-navigation/native'
import type { RootStackParamList } from './index'

const linking: LinkingOptions<RootStackParamList> = {
  prefixes: ['spothome://', 'https://spothome.com', 'https://*.spothome.com'],
  config: {
    screens: {
      Splash: 'splash',
      LoginOtp: 'login',
      RoleSelection: 'role-selection',
      MainTabs: {
        screens: {
          Home: 'home',
          MyListings: 'my-listings',
          Profile: 'profile',
        },
      },
      PropertyDetails: 'property/:id',
      AddListing: 'add-listing',
      EditListing: 'edit-listing/:id',
      AddProject: 'add-project',
      ProjectDetails: 'project/:id',
      BrokerDashboard: 'broker/dashboard',
      MyLeads: 'my-leads',
      LeadDetail: 'lead/:id',
      Payments: 'payments',
      BoostPlans: 'boost-plans',
      SubscriptionPlans: 'subscription-plans',
      Notifications: 'notifications',
      Settings: 'settings',
      EditProfile: 'edit-profile',
    },
  },
  async getInitialURL() {
    const url = await Linking.getInitialURL()
    if (url != null) {
      return url
    }
  },
  subscribe(listener) {
    const onReceiveURL = ({ url }: { url: string }) => {
      listener(url)
    }
    const subscription = Linking.addEventListener('url', onReceiveURL)
    return () => {
      subscription.remove()
    }
  },
}

import { Linking } from 'react-native'
export default linking
