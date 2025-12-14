import React, { useEffect, useState } from 'react'
import { Box, Grid, Paper, Typography, Card, CardContent } from '@mui/material'
import { collection, getDocs, query, where } from 'firebase/firestore'
import { firebaseFirestore } from '../services/firebase'
import {
  TrendingUp,
  People,
  Home,
  AttachMoney,
  Assignment,
} from '@mui/icons-material'

export default function Dashboard() {
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalListings: 0,
    totalProjects: 0,
    totalLeads: 0,
    totalRevenue: 0,
    pendingListings: 0,
    pendingProjects: 0,
  })

  useEffect(() => {
    loadStats()
  }, [])

  const loadStats = async () => {
    const [users, listings, projects, leads, payments] = await Promise.all([
      getDocs(collection(firebaseFirestore, 'users')),
      getDocs(collection(firebaseFirestore, 'listings')),
      getDocs(collection(firebaseFirestore, 'projects')),
      getDocs(collection(firebaseFirestore, 'leads')),
      getDocs(query(collection(firebaseFirestore, 'payments'), where('status', '==', 'completed'))),
    ])

    const pendingListings = listings.docs.filter(doc => doc.data().status === 'pending').length
    const pendingProjects = projects.docs.filter(doc => doc.data().status === 'pending').length
    const revenue = payments.docs.reduce((sum, doc) => sum + (doc.data().amount || 0), 0)

    setStats({
      totalUsers: users.size,
      totalListings: listings.size,
      totalProjects: projects.size,
      totalLeads: leads.size,
      totalRevenue: revenue,
      pendingListings,
      pendingProjects,
    })
  }

  const statCards = [
    { title: 'Total Users', value: stats.totalUsers, icon: <People />, color: '#2563eb' },
    { title: 'Total Listings', value: stats.totalListings, icon: <Home />, color: '#10b981' },
    { title: 'Total Projects', value: stats.totalProjects, icon: <Home />, color: '#f59e0b' },
    { title: 'Total Leads', value: stats.totalLeads, icon: <Assignment />, color: '#8b5cf6' },
    { title: 'Total Revenue', value: `₹${stats.totalRevenue.toLocaleString()}`, icon: <AttachMoney />, color: '#ef4444' },
    { title: 'Pending Approvals', value: stats.pendingListings + stats.pendingProjects, icon: <TrendingUp />, color: '#f59e0b' },
  ]

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" gutterBottom>
        Dashboard
      </Typography>
      <Grid container spacing={3} sx={{ mt: 2 }}>
        {statCards.map((card, index) => (
          <Grid item xs={12} sm={6} md={4} key={index}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <Box sx={{ color: card.color, mr: 2 }}>{card.icon}</Box>
                  <Typography variant="h6">{card.title}</Typography>
                </Box>
                <Typography variant="h4" sx={{ color: card.color }}>
                  {card.value}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Box>
  )
}

