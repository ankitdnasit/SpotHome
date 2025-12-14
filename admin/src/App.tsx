import React from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { ThemeProvider, createTheme } from '@mui/material/styles'
import CssBaseline from '@mui/material/CssBaseline'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Listings from './pages/Listings'
import Projects from './pages/Projects'
import Leads from './pages/Leads'
import Payments from './pages/Payments'
import Users from './pages/Users'
import Layout from './components/Layout'

const darkTheme = createTheme({
  palette: {
    mode: 'dark',
    primary: {
      main: '#2563eb',
    },
  },
})

function App() {
  const [isAuthenticated, setIsAuthenticated] = React.useState(false)

  React.useEffect(() => {
    // Check admin authentication
    const adminToken = localStorage.getItem('adminToken')
    setIsAuthenticated(!!adminToken)
  }, [])

  return (
    <ThemeProvider theme={darkTheme}>
      <CssBaseline />
      <Router>
        <Routes>
          <Route path="/login" element={<Login onLogin={() => setIsAuthenticated(true)} />} />
          {isAuthenticated ? (
            <Route element={<Layout onLogout={() => setIsAuthenticated(false)} />}>
              <Route path="/" element={<Navigate to="/dashboard" replace />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/listings" element={<Listings />} />
              <Route path="/projects" element={<Projects />} />
              <Route path="/leads" element={<Leads />} />
              <Route path="/payments" element={<Payments />} />
              <Route path="/users" element={<Users />} />
            </Route>
          ) : (
            <Route path="*" element={<Navigate to="/login" replace />} />
          )}
        </Routes>
      </Router>
    </ThemeProvider>
  )
}

export default App

