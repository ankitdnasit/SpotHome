import React, { useCallback, useState, useEffect } from 'react'
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native'
import { useNavigation } from '@react-navigation/native'
import { useTheme } from '../../../shared/theme'
import { useAppSelector } from '../../../shared/hooks/useAppSelector'
import { iapService } from '../services/iapService'
import { useCreatePaymentMutation, useCreateSubscriptionMutation } from '../api/paymentsApi'
import { SUBSCRIPTION_PLAN_PRICES, SUBSCRIPTION_DURATION_DAYS } from '../../../shared/constants'
import { formatCurrency } from '../../../shared/utils'
import Loader from '../../../shared/components/Loader'

export default function SubscriptionPlans() {
  const theme = useTheme()
  const navigation = useNavigation()
  const user = useAppSelector((state) => state.auth.user)
  const [createPayment] = useCreatePaymentMutation()
  const [createSubscription] = useCreateSubscriptionMutation()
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
    async (plan: 'pro' | 'premium') => {
      if (!user) {
        Alert.alert('Error', 'Please login to continue')
        return
      }

      setLoading(true)
      try {
        const productIds = iapService.getProductIds()
        let productId = ''

        switch (plan) {
          case 'pro':
            productId = productIds.SUBSCRIPTION_PRO
            break
          case 'premium':
            productId = productIds.SUBSCRIPTION_PREMIUM
            break
        }

        // Purchase via IAP
        await iapService.purchaseProduct(productId)

        // Create payment record
        const payment = await createPayment({
          userId: user.id,
          type: 'subscription',
          plan,
          amount: SUBSCRIPTION_PLAN_PRICES[plan],
          currency: 'INR',
          transactionId: `subscription_${Date.now()}`,
          status: 'pending',
        }).unwrap()

        // Create subscription
        const endDate = Date.now() + SUBSCRIPTION_DURATION_DAYS[plan] * 24 * 60 * 60 * 1000
        await createSubscription({
          userId: user.id,
          plan,
          startDate: Date.now(),
          endDate,
          autoRenew: true,
          status: 'active',
        }).unwrap()

        Alert.alert('Success', 'Subscription activated successfully', [
          { text: 'OK', onPress: () => navigation.goBack() },
        ])
      } catch (error: any) {
        Alert.alert('Error', error?.message || 'Failed to purchase subscription')
      } finally {
        setLoading(false)
      }
    },
    [user, createPayment, createSubscription, navigation]
  )

  const plans = [
    {
      id: 'pro',
      name: 'Pro Plan',
      price: SUBSCRIPTION_PLAN_PRICES.pro,
      duration: SUBSCRIPTION_DURATION_DAYS.pro,
      features: [
        'Unlimited listings',
        'Priority support',
        'Advanced analytics',
        'Lead management tools',
        'Email support',
      ],
    },
    {
      id: 'premium',
      name: 'Premium Plan',
      price: SUBSCRIPTION_PLAN_PRICES.premium,
      duration: SUBSCRIPTION_DURATION_DAYS.premium,
      features: [
        'Everything in Pro',
        'Unlimited leads',
        '24/7 phone support',
        'Dedicated account manager',
        'Custom integrations',
        'API access',
        'White-label options',
      ],
      popular: true,
    },
  ]

  if (loading) {
    return <Loader fullScreen />
  }

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: theme.colors.text }]}>Subscription Plans</Text>
        <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>
          Choose a plan that works for you
        </Text>
      </View>

      {plans.map((plan) => (
        <View
          key={plan.id}
          style={[
            styles.planCard,
            {
              backgroundColor: theme.colors.card,
              borderColor: plan.popular ? theme.colors.primary : theme.colors.border,
              borderWidth: plan.popular ? 2 : 1,
            },
          ]}
        >
          {plan.popular && (
            <View style={[styles.popularBadge, { backgroundColor: theme.colors.primary }]}>
              <Text style={styles.popularText}>POPULAR</Text>
            </View>
          )}
          <View style={styles.planHeader}>
            <Text style={[styles.planName, { color: theme.colors.text }]}>{plan.name}</Text>
            <Text style={[styles.planPrice, { color: theme.colors.primary }]}>
              {formatCurrency(plan.price)}
            </Text>
            <Text style={[styles.planDuration, { color: theme.colors.textSecondary }]}>
              per month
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
            style={[
              styles.purchaseButton,
              { backgroundColor: plan.popular ? theme.colors.primary : theme.colors.secondary },
            ]}
            onPress={() => handlePurchase(plan.id as 'pro' | 'premium')}
          >
            <Text style={styles.purchaseButtonText}>Subscribe</Text>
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
    position: 'relative',
  },
  popularBadge: {
    position: 'absolute',
    top: -10,
    right: 20,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  popularText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '700',
  },
  planHeader: {
    alignItems: 'center',
    marginBottom: 20,
  },
  planName: {
    fontSize: 24,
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

