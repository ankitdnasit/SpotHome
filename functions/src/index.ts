import * as functions from 'firebase-functions'
import * as admin from 'firebase-admin'

admin.initializeApp()

const db = admin.firestore()
const messaging = admin.messaging()

// Lead Scoring Weights
const LEAD_SCORING_WEIGHTS = {
  PHONE_VALIDITY: 20,
  BUDGET_MATCH: 15,
  LOCATION_MATCH: 15,
  INTENT_SCORE: 20,
  ENGAGEMENT_SCORE: 10,
  BEHAVIOUR_SCORE: 10,
}

// Verify Payment and Activate Boost/Subscription
export const verifyPayment = functions.https.onCall(async (data, context) => {
  if (!context.auth) {
    throw new functions.https.HttpsError('unauthenticated', 'User must be authenticated')
  }

  const { paymentId, transactionId, type, plan, amount } = data

  try {
    // Verify with payment gateway (implement based on your payment provider)
    // For now, we'll just mark as completed

    const paymentRef = db.collection('payments').doc(paymentId)
    await paymentRef.update({
      status: 'completed',
      transactionId,
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    })

    const paymentDoc = await paymentRef.get()
    const payment = paymentDoc.data()

    if (type === 'boost') {
      const boostExpiry = Date.now() + getBoostDuration(plan) * 24 * 60 * 60 * 1000
      await db.collection('listings').doc(payment.listingId).update({
        boosted: true,
        boostExpiry,
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      })
    } else if (type === 'subscription') {
      const endDate = Date.now() + 30 * 24 * 60 * 60 * 1000 // 30 days
      await db.collection('subscriptions').add({
        userId: context.auth.uid,
        plan,
        startDate: Date.now(),
        endDate,
        autoRenew: true,
        status: 'active',
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      })
      await db.collection('users').doc(context.auth.uid).update({
        subscriptionPlan: plan,
        subscriptionExpiry: endDate,
      })
    } else if (type === 'lead_pack') {
      const leadCount = getLeadPackSize(plan)
      await db.collection('users').doc(context.auth.uid).update({
        purchasedLeadCount: admin.firestore.FieldValue.increment(leadCount),
      })
    }

    return { success: true }
  } catch (error: any) {
    throw new functions.https.HttpsError('internal', error.message)
  }
})

// Create Lead with Scoring
export const createLead = functions.https.onCall(async (data, context) => {
  if (!context.auth) {
    throw new functions.https.HttpsError('unauthenticated', 'User must be authenticated')
  }

  const { listingId, projectId, phone, name, email, budget, preferredLocation, bhk } = data

  try {
    // Calculate scores
    const phoneValidityScore = validatePhone(phone) ? LEAD_SCORING_WEIGHTS.PHONE_VALIDITY : 0
    const budgetMatch = calculateBudgetMatch(listingId, projectId, budget)
    const locationMatch = calculateLocationMatch(listingId, projectId, preferredLocation)
    const intentScore = LEAD_SCORING_WEIGHTS.INTENT_SCORE // Simplified
    const engagementScore = LEAD_SCORING_WEIGHTS.ENGAGEMENT_SCORE // Simplified
    const behaviourScore = LEAD_SCORING_WEIGHTS.BEHAVIOUR_SCORE // Simplified

    const totalScore = phoneValidityScore + budgetMatch + locationMatch + intentScore + engagementScore + behaviourScore

    let category: 'hot' | 'warm' | 'cold' = 'cold'
    if (totalScore >= 60) category = 'hot'
    else if (totalScore >= 40) category = 'warm'

    const leadData = {
      userId: context.auth.uid,
      listingId: listingId || null,
      projectId: projectId || null,
      phone,
      name: name || null,
      email: email || null,
      budget: budget || null,
      preferredLocation: preferredLocation || null,
      bhk: bhk || null,
      phoneValidityScore,
      budgetMatch,
      locationMatch,
      intentScore,
      engagementScore,
      behaviourScore,
      totalScore,
      category,
      status: 'new',
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    }

    const leadRef = await db.collection('leads').add(leadData)

    // Distribute lead
    await distributeLead(leadRef.id, leadData)

    return { success: true, leadId: leadRef.id }
  } catch (error: any) {
    throw new functions.https.HttpsError('internal', error.message)
  }
})

// Distribute Lead
async function distributeLead(leadId: string, leadData: any) {
  if (leadData.listingId) {
    const listingDoc = await db.collection('listings').doc(leadData.listingId).get()
    const listing = listingDoc.data()

    if (listing) {
      // Owner listing
      await db.collection('leads').doc(leadId).update({
        ownerId: listing.userId,
      })

      // Send notification to owner
      await sendPushNotification(listing.userId, 'New Lead', `You have a new lead for ${listing.title}`)
    }
  } else if (leadData.projectId) {
    const projectDoc = await db.collection('projects').doc(leadData.projectId).get()
    const project = projectDoc.data()

    if (project) {
      if (leadData.totalScore >= 60) {
        // Direct to builder
        await db.collection('leads').doc(leadId).update({
          builderId: project.builderId,
        })
        await sendPushNotification(project.builderId, 'New Lead', `You have a new hot lead for ${project.name}`)
      } else {
        // Human verification needed
        await db.collection('leads').doc(leadId).update({
          status: 'unverified',
        })
      }
    }
  }
}

// Score Lead
export const scoreLead = functions.https.onCall(async (data, context) => {
  if (!context.auth) {
    throw new functions.https.HttpsError('unauthenticated', 'User must be authenticated')
  }

  const { leadId } = data

  try {
    const leadDoc = await db.collection('leads').doc(leadId).get()
    const lead = leadDoc.data()

    if (!lead) {
      throw new functions.https.HttpsError('not-found', 'Lead not found')
    }

    // Recalculate scores
    const phoneValidityScore = validatePhone(lead.phone) ? LEAD_SCORING_WEIGHTS.PHONE_VALIDITY : 0
    const budgetMatch = await calculateBudgetMatch(lead.listingId, lead.projectId, lead.budget)
    const locationMatch = await calculateLocationMatch(lead.listingId, lead.projectId, lead.preferredLocation)

    const totalScore = phoneValidityScore + budgetMatch + locationMatch + lead.intentScore + lead.engagementScore + lead.behaviourScore

    let category: 'hot' | 'warm' | 'cold' = 'cold'
    if (totalScore >= 60) category = 'hot'
    else if (totalScore >= 40) category = 'warm'

    await db.collection('leads').doc(leadId).update({
      phoneValidityScore,
      budgetMatch,
      locationMatch,
      totalScore,
      category,
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    })

    return { success: true, totalScore, category }
  } catch (error: any) {
    throw new functions.https.HttpsError('internal', error.message)
  }
})

// Send Push Notification
export const sendPushNotification = functions.https.onCall(async (data, context) => {
  if (!context.auth) {
    throw new functions.https.HttpsError('unauthenticated', 'User must be authenticated')
  }

  const { userId, title, body, data: notificationData } = data

  try {
    const userDoc = await db.collection('users').doc(userId).get()
    const user = userDoc.data()

    if (!user || !user.fcmToken) {
      throw new functions.https.HttpsError('not-found', 'User or FCM token not found')
    }

    const message = {
      notification: {
        title,
        body,
      },
      data: notificationData || {},
      token: user.fcmToken,
    }

    await messaging.send(message)

    // Save to notifications collection
    await db.collection('notifications').add({
      userId,
      type: 'lead',
      title,
      body,
      data: notificationData || {},
      read: false,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    })

    return { success: true }
  } catch (error: any) {
    throw new functions.https.HttpsError('internal', error.message)
  }
})

// Expire Boosts Daily
export const expireBoostsDaily = functions.pubsub.schedule('every 24 hours').onRun(async (context) => {
  const now = Date.now()
  const snapshot = await db.collection('listings').where('boosted', '==', true).get()

  const batch = db.batch()
  let count = 0

  snapshot.docs.forEach((doc) => {
    const listing = doc.data()
    if (listing.boostExpiry && listing.boostExpiry < now) {
      batch.update(doc.ref, {
        boosted: false,
        boostExpiry: null,
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      })
      count++
    }
  })

  await batch.commit()
  console.log(`Expired ${count} boosts`)
  return null
})

// On User Created
export const onUserCreated = functions.auth.user().onCreate(async (user) => {
  await db.collection('users').doc(user.uid).set(
    {
      id: user.uid,
      phone: user.phoneNumber || '',
      role: 'tenant',
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    },
    { merge: true }
  )
})

// On Listing Created - Trigger Approval Process
export const onListingCreated = functions.firestore.document('listings/{listingId}').onCreate(async (snap, context) => {
  const listing = snap.data()

  // Auto-approve for now (can add admin approval logic)
  await snap.ref.update({
    status: 'approved',
    updatedAt: admin.firestore.FieldValue.serverTimestamp(),
  })
})

// Helper Functions
function getBoostDuration(plan: string): number {
  const durations: Record<string, number> = {
    basic: 7,
    super: 15,
    ultra: 30,
  }
  return durations[plan] || 7
}

function getLeadPackSize(plan: string): number {
  const sizes: Record<string, number> = {
    'lead_pack_10': 10,
    'lead_pack_50': 50,
    'lead_pack_100': 100,
  }
  return sizes[plan] || 0
}

function validatePhone(phone: string): boolean {
  const phoneRegex = /^[6-9]\d{9}$/
  return phoneRegex.test(phone.replace(/[^0-9]/g, ''))
}

async function calculateBudgetMatch(listingId: string | null, projectId: string | null, budget: number | null): Promise<number> {
  if (!budget) return 0

  if (listingId) {
    const listingDoc = await db.collection('listings').doc(listingId).get()
    const listing = listingDoc.data()
    if (listing && Math.abs(listing.price - budget) / listing.price < 0.2) {
      return LEAD_SCORING_WEIGHTS.BUDGET_MATCH
    }
  } else if (projectId) {
    const projectDoc = await db.collection('projects').doc(projectId).get()
    const project = projectDoc.data()
    if (project && budget >= project.priceRange.min && budget <= project.priceRange.max) {
      return LEAD_SCORING_WEIGHTS.BUDGET_MATCH
    }
  }

  return 0
}

async function calculateLocationMatch(listingId: string | null, projectId: string | null, preferredLocation: string | null): Promise<number> {
  if (!preferredLocation) return 0

  if (listingId) {
    const listingDoc = await db.collection('listings').doc(listingId).get()
    const listing = listingDoc.data()
    if (listing && listing.locality.toLowerCase().includes(preferredLocation.toLowerCase())) {
      return LEAD_SCORING_WEIGHTS.LOCATION_MATCH
    }
  } else if (projectId) {
    const projectDoc = await db.collection('projects').doc(projectId).get()
    const project = projectDoc.data()
    if (project && project.location.city.toLowerCase().includes(preferredLocation.toLowerCase())) {
      return LEAD_SCORING_WEIGHTS.LOCATION_MATCH
    }
  }

  return 0
}

