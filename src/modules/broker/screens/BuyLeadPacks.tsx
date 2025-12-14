import React, { useCallback, useState, useEffect } from 'react'
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native'
import { useNavigation } from '@react-navigation/native'
import { useTheme } from '../../../shared/theme'
import { useAppSelector } from '../../../shared/hooks/useAppSelector'
import { iapService } from '../../payments/services/iapService'
import { useCreatePaymentMutation } from '../../payments/api/paymentsApi'
import { LEAD_PACK_PRICES, LEAD_PACK_SIZES } from '../../../shared/constants'
import { formatCurrency } from '../../../shared/utils'
import Loader from '../../../shared/components/Loader'

export default function BuyLeadPacks() {
  const theme = useTheme()
  const navigation = useNavigation()
  const user = useAppSelector((state) => state.auth.user)
  const [createPayment] = useCreatePaymentMutation()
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
    async (packSize: 10 | 50 | 100) => {
      if (!user) {
        Alert.alert('Error', 'Please login to continue')
        return
      }

      setLoading(true)
      try {
        const productIds = iapService.getProductIds()
        let productId = ''

        switch (packSize) {
          case 10:
            productId = productIds.LEAD_PACK_10
            break
          case 50:
            productId = productIds.LEAD_PACK_50
            break
          case 100:
            productId = productIds.LEAD_PACK_100
            break
        }

        // Purchase via IAP
        await iapService.purchaseProduct(productId)

        // Create payment record
        await createPayment({
          userId: user.id,
          type: 'lead_pack',
          leadPackSize: packSize,
          amount: LEAD_PACK_PRICES[packSize],
          currency: 'INR',
          transactionId: `leadpack_${Date.now()}`,
          status: 'pending',
        }).unwrap()

        Alert.alert('Success', `Lead pack of ${packSize} leads purchased successfully`, [
          { text: 'OK', onPress: () => navigation.goBack() },
        ])
      } catch (error: any) {
        Alert.alert('Error', error?.message || 'Failed to purchase lead pack')
      } finally {
        setLoading(false)
      }
    },
    [user, createPayment, navigation]
  )

  const packs = [
    {
      size: 10,
      price: LEAD_PACK_PRICES[10],
      features: ['10 verified leads', 'Hot & Warm leads', 'Contact details included'],
    },
    {
      size: 50,
      price: LEAD_PACK_PRICES[50],
      features: ['50 verified leads', 'Hot & Warm leads', 'Contact details included', 'Priority support'],
      popular: true,
    },
    {
      size: 100,
      price: LEAD_PACK_PRICES[100],
      features: [
        '100 verified leads',
        'Hot & Warm leads',
        'Contact details included',
        'Priority support',
        'WhatsApp integration',
      ],
    },
  ]

  if (loading) {
    return <Loader fullScreen />
  }

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: theme.colors.text }]}>Buy Lead Packs</Text>
        <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>
          Get verified leads for your business
        </Text>
      </View>

      {packs.map((pack) => (
        <View
          key={pack.size}
          style={[
            styles.packCard,
            {
              backgroundColor: theme.colors.card,
              borderColor: pack.popular ? theme.colors.primary : theme.colors.border,
              borderWidth: pack.popular ? 2 : 1,
            },
          ]}
        >
          {pack.popular && (
            <View style={[styles.popularBadge, { backgroundColor: theme.colors.primary }]}>
              <Text style={styles.popularText}>POPULAR</Text>
            </View>
          )}
          <View style={styles.packHeader}>
            <Text style={[styles.packSize, { color: theme.colors.text }]}>{pack.size} Leads</Text>
            <Text style={[styles.packPrice, { color: theme.colors.primary }]}>
              {formatCurrency(pack.price)}
            </Text>
          </View>

          <View style={styles.features}>
            {pack.features.map((feature, index) => (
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
              { backgroundColor: pack.popular ? theme.colors.primary : theme.colors.secondary },
            ]}
            onPress={() => handlePurchase(pack.size as 10 | 50 | 100)}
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
  packCard: {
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
  packHeader: {
    alignItems: 'center',
    marginBottom: 20,
  },
  packSize: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 8,
  },
  packPrice: {
    fontSize: 32,
    fontWeight: '700',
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

