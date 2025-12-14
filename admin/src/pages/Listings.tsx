import React, { useEffect, useState } from 'react'
import {
  Box,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  Button,
  IconButton,
} from '@mui/material'
import { Check, Close, Visibility } from '@mui/icons-material'
import { collection, getDocs, doc, updateDoc, query, orderBy, limit } from 'firebase/firestore'
import { firebaseFirestore } from '../services/firebase'

interface Listing {
  id: string
  title: string
  userId: string
  status: string
  type: string
  price: number
  createdAt: any
}

export default function Listings() {
  const [listings, setListings] = useState<Listing[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadListings()
  }, [])

  const loadListings = async () => {
    const snapshot = await getDocs(
      query(collection(firebaseFirestore, 'listings'), orderBy('createdAt', 'desc'), limit(50))
    )
    setListings(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Listing)))
    setLoading(false)
  }

  const handleApprove = async (id: string) => {
    await updateDoc(doc(firebaseFirestore, 'listings', id), { status: 'approved' })
    loadListings()
  }

  const handleReject = async (id: string) => {
    await updateDoc(doc(firebaseFirestore, 'listings', id), { status: 'rejected' })
    loadListings()
  }

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" gutterBottom>
        Listings Management
      </Typography>
      <TableContainer component={Paper} sx={{ mt: 2 }}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Title</TableCell>
              <TableCell>Type</TableCell>
              <TableCell>Price</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {listings.map((listing) => (
              <TableRow key={listing.id}>
                <TableCell>{listing.title}</TableCell>
                <TableCell>{listing.type}</TableCell>
                <TableCell>₹{listing.price.toLocaleString()}</TableCell>
                <TableCell>
                  <Chip
                    label={listing.status}
                    color={listing.status === 'approved' ? 'success' : listing.status === 'pending' ? 'warning' : 'error'}
                  />
                </TableCell>
                <TableCell>
                  {listing.status === 'pending' && (
                    <>
                      <IconButton color="success" onClick={() => handleApprove(listing.id)}>
                        <Check />
                      </IconButton>
                      <IconButton color="error" onClick={() => handleReject(listing.id)}>
                        <Close />
                      </IconButton>
                    </>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  )
}

