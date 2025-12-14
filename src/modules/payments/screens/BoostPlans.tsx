import React, { useCallback, useState, useEffect } from 'react'
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native'
import { useNavigation } from '@react-navigation/native'
import { useTheme } from '../../../shared/theme'
import { useAppSelector } from '../../../shared/hooks/useAppSelector'
import { iapService } from '../services/iapService'
import { useCreatePaymentMutation, useBoostListingMutation } from '../../listings/api/listingsApi'
import { BOOST_PLAN_PRICES, BOOST_DURATION_DAYS } from '../../../shared/constants'
import { formatCurrency } from '../../../shared/utils'
import Loader from '../../../shared/components/Loader'

export default function BoostPlans() {
  const theme = useTheme()
  const navigation = useNavigation()
  const user = useAppSelector((state) => state.auth.user)
  const [createPayment] = useCreatePaymentMutation()
  const [boostListing] = useBoostListingMutation()
  const [loading, setLoading] = useState(false)
  const [products, setProducts] = useState<any[]>([])

  useEffect(() => {
    loadProducts()
  }, [])

  const loadProducts = async () => {
    try {
      await iapService.initialize()
      const availableProducts = await iapService.getAvailableProducts()
      setProducts(availableProducts)
    } catch (error) {
      console.error('Error loading products:', error)
    }
  }

  const handlePurchase = useCallback(
    async (plan: 'basic' | 'super' | 'ultra', listingId?: string) => {
      if (!user) {
        Alert.alert('Error', 'Please login to continue')
        return
      }

      setLoading(true)
      try {
        const productIds = iapService.getProductIds()
        let productId = ''

        switch (plan) {
          case 'basic':
            productId = productIds.BOOST_BASIC
            break
          case 'super':
            productId = productIds.BOOST_SUPER
            break
          case 'ultra':
            productId = productIds.BOOST_ULTRA
            break
        }

        // Purchase via IAP
        await iapService.purchaseProduct(productId)

        // Create payment record
        const payment = await createPayment({
          userId: user.id,
          type: 'boost',
          plan,
          amount: BOOST_PLAN_PRICES[plan],
          currency: 'INR',
          transactionId: `boost_${Date.now()}`,
          status: 'pending',
        }).unwrap()

        // If listing ID provided, boost it
        if (listingId) {
          const boostExpiry = Date.now() + BOOST_DURATION_DAYS[plan] * 24 * 60 * 60 * 1000
          await boostListing({ id: listingId, boostExpiry }).unwrap()
        }

        Alert.alert('Success', 'Boost plan activated successfully', [
          { text: 'OK', onPress: () => navigation.goBack() },
        ])
      } catch (error: any) {
        Alert.alert('Error', error?.message || 'Failed to purchase boost plan')
      } finally {
        setLoading(false)
      }
    },
    [user, createPayment, boostListing, navigation]
  )

  const plans = [
    {
      id: 'basic',
      name: 'Basic Boost',
      price: BOOST_PLAN_PRICES.basic,
      duration: BOOST_DURATION_DAYS.basic,
      features: ['7 days visibility', 'Standard placement', 'Basic analytics'],
    },
    {
      id: 'super',
      name: 'Super Boost',
      price: BOOST_PLAN_PRICES.super,
      duration: BOOST_DURATION_DAYS.super,
      features: ['15 days visibility', 'Priority placement', 'Advanced analytics', 'Featured badge'],
    },
    {
      id: 'ultra',
      name: 'Ultra Boost',
      price: BOOST_PLAN_PRICES.ultra,
      duration: BOOST_DURATION_DAYS.ultra,
      features: ['30 days visibility', 'Top placement', 'Premium analytics', 'Featured badge', 'WhatsApp integration'],
    },
  ]

  if (loading) {
    return <Loader fullScreen />
  }

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: theme.colors.text }]}>Boost Your Listing</Text>
        <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>
          Increase visibility and get more leads
        </Text>
      </View>

      {plans.map((plan) => (
        <View
          key={plan.id}
          style={[styles.planCard, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}
        >
          <View style={styles.planHeader}>
            <Text style={[styles.planName, { color: theme.colors.text }]}>{plan.name}</Text>
            <Text style={[styles.planPrice, { color: theme.colors.primary }]}>
              {formatCurrency(plan.price)}
            </Text>
            <Text style={[styles.planDuration, { color: theme.colors.textSecondary }]}>
              {plan.duration} days
            </Text>
          </View>

          <View style={styles.features}>
            {plan.features.map((feature, index) => (
              <View key={index} style={styles.featureItem}>
                <Text style={styles.featureIcon}>✓</Text>
                <Text style={[styles.featureText, { color: theme.colors.textSecondary }]}>
                  {feature}
                </Text>
              </View>
            ))}
          </View>

          <TouchableOpacity
            style={[styles.purchaseButton, { backgroundColor: theme.colors.primary }]}
            onPress={() => handlePurchase(plan.id as 'basic' | 'super' | 'ultra')}
          >
            <Text style={styles.purchaseButtonText}>Purchase</Text>
          </TouchableOpacity>
        </View>
      ))}
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    padding: 24,
    alignItems: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    textAlign: 'center',
  },
  planCard: {
    margin: 16,
    padding: 20,
    borderRadius: 12,
    borderWidth: 1,
  },
  planHeader: {
    alignItems: 'center',
    marginBottom: 20,
  },
  planName: {
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 8,
  },
  planPrice: {
    fontSize: 32,
    fontWeight: '700',
    marginBottom: 4,
  },
  planDuration: {
    fontSize: 14,
  },
  features: {
    marginBottom: 20,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  featureIcon: {
    fontSize: 16,
    color: '#10b981',
    marginRight: 8,
  },
  featureText: {
    fontSize: 14,
  },
  purchaseButton: {
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  purchaseButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
})

