import { Platform } from 'react-native'
import {
  initConnection,
  purchaseUpdatedListener,
  purchaseErrorListener,
  finishTransaction,
  getProducts,
  requestPurchase,
  getAvailablePurchases,
  endConnection,
  Product,
  Purchase,
} from 'react-native-iap'
import { BOOST_PLAN_PRICES, SUBSCRIPTION_PLAN_PRICES, LEAD_PACK_PRICES } from '../../../shared/constants'

// Product IDs - These should match your App Store Connect / Play Console SKUs
const PRODUCT_IDS = {
  // Boost Plans
  BOOST_BASIC: Platform.select({ ios: 'boost_basic', android: 'boost_basic' }) || 'boost_basic',
  BOOST_SUPER: Platform.select({ ios: 'boost_super', android: 'boost_super' }) || 'boost_super',
  BOOST_ULTRA: Platform.select({ ios: 'boost_ultra', android: 'boost_ultra' }) || 'boost_ultra',
  // Subscriptions
  SUBSCRIPTION_PRO: Platform.select({ ios: 'subscription_pro', android: 'subscription_pro' }) || 'subscription_pro',
  SUBSCRIPTION_PREMIUM:
    Platform.select({ ios: 'subscription_premium', android: 'subscription_premium' }) || 'subscription_premium',
  // Lead Packs
  LEAD_PACK_10: Platform.select({ ios: 'lead_pack_10', android: 'lead_pack_10' }) || 'lead_pack_10',
  LEAD_PACK_50: Platform.select({ ios: 'lead_pack_50', android: 'lead_pack_50' }) || 'lead_pack_50',
  LEAD_PACK_100: Platform.select({ ios: 'lead_pack_100', android: 'lead_pack_100' }) || 'lead_pack_100',
}

class IAPService {
  private purchaseUpdateSubscription: any = null
  private purchaseErrorSubscription: any = null
  private isInitialized = false

  async initialize() {
    if (this.isInitialized) return

    try {
      await initConnection()
      this.isInitialized = true

      // Set up purchase listeners
      this.purchaseUpdateSubscription = purchaseUpdatedListener((purchase: Purchase) => {
        this.handlePurchaseUpdate(purchase)
      })

      this.purchaseErrorSubscription = purchaseErrorListener((error) => {
        console.error('Purchase error:', error)
      })
    } catch (error) {
      console.error('IAP initialization error:', error)
      throw error
    }
  }

  async getAvailableProducts(): Promise<Product[]> {
    try {
      const productIds = Object.values(PRODUCT_IDS)
      const products = await getProducts({ skus: productIds })
      return products
    } catch (error) {
      console.error('Error fetching products:', error)
      throw error
    }
  }

  async purchaseProduct(productId: string): Promise<Purchase> {
    try {
      await requestPurchase({ sku: productId })
      // The actual purchase result will come through purchaseUpdatedListener
      return {} as Purchase
    } catch (error) {
      console.error('Purchase error:', error)
      throw error
    }
  }

  async restorePurchases(): Promise<Purchase[]> {
    try {
      const purchases = await getAvailablePurchases()
      return purchases
    } catch (error) {
      console.error('Restore purchases error:', error)
      throw error
    }
  }

  private async handlePurchaseUpdate(purchase: Purchase) {
    try {
      // Verify receipt with your backend
      // Then finish the transaction
      await finishTransaction({ purchase })
    } catch (error) {
      console.error('Error handling purchase update:', error)
    }
  }

  async disconnect() {
    if (this.purchaseUpdateSubscription) {
      this.purchaseUpdateSubscription.remove()
    }
    if (this.purchaseErrorSubscription) {
      this.purchaseErrorSubscription.remove()
    }
    await endConnection()
    this.isInitialized = false
  }

  getProductIds() {
    return PRODUCT_IDS
  }
}

export const iapService = new IAPService()

