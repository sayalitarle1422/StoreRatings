import React, { useEffect, useState } from 'react'
import { Routes, Route, Link, Navigate, useNavigate, useLocation } from 'react-router-dom'
import { AuthProvider, useAuth } from './auth/AuthContext'
import Login from './pages/Login'
import Register from './pages/Register'
import Stores from './pages/Stores'
import StoreDetails from './pages/StoreDetails'
import Dashboard from './pages/Dashboard'
import PasswordUpdate from './pages/PasswordUpdate'

function Layout({ children }) {
  const { user, logout } = useAuth()
  const location = useLocation()
  const isHome = location.pathname === '/'
  const [publicStats, setPublicStats] = useState(null)

  useEffect(() => {
    let alive = true
    if (isHome) {
      ;(async () => {
        try {
          const res = await fetch('/api/public/stats')
          if (!alive) return
          if (res.ok) setPublicStats(await res.json()); else setPublicStats(null)
        } catch {
          if (alive) setPublicStats(null)
        }
      })()
    } else {
      setPublicStats(null)
    }
    return () => { alive = false }
  }, [isHome])

  return (
    <div>
      
      <header style={{
        background: 'rgba(255,255,255,0.95)', 
        backdropFilter: 'blur(10px)',
        display:'flex',
        justifyContent:'space-between',
        padding:'16px 24px',
        borderBottom:'1px solid rgba(255,255,255,0.2)',
        boxShadow: '0 2px 20px rgba(0,0,0,0.1)'
      }}> 
        <nav style={{display:'flex',gap:20, alignItems:'center'}}>
          <Link to="/" style={{
            background: 'linear-gradient(45deg, #667eea, #764ba2)',
            color: 'white',
            padding: '8px 16px',
            borderRadius: '20px',
            fontWeight: '600',
            fontSize: '14px'
          }}>Stores</Link>
          {user?.role === 'ADMIN' && <Link to="/admin" style={{
            background: 'linear-gradient(45deg, #ff6b6b, #ee5a24)',
            color: 'white',
            padding: '8px 16px',
            borderRadius: '20px',
            fontWeight: '600',
            fontSize: '14px'
          }}>Admin</Link>}
          {user?.role === 'OWNER' && <Link to="/owner" style={{
            background: 'linear-gradient(45deg, #4ecdc4, #44a08d)',
            color: 'white',
            padding: '8px 16px',
            borderRadius: '20px',
            fontWeight: '600',
            fontSize: '14px'
          }}>My Store</Link>}
          {user && <Link to="/password" style={{
            background: 'linear-gradient(45deg, #a8edea, #fed6e3)',
            color: '#333',
            padding: '8px 16px',
            borderRadius: '20px',
            fontWeight: '600',
            fontSize: '14px'
          }}>Password</Link>}
        </nav>
        <div>
          {user ? (
            <span style={{display:'flex',gap:16,alignItems:'center'}}>
              <div style={{
                background: 'linear-gradient(45deg, #667eea, #764ba2)',
                color: 'white',
                padding: '8px 16px',
                borderRadius: '20px',
                fontSize: '14px',
                fontWeight: '500'
              }}>
                {user.name} ({user.role})
              </div>
              <button 
                onClick={async ()=>{ await fetch('/api/auth/logout',{ method:'POST', credentials:'include' }); logout(); }}
                style={{
                  background: 'linear-gradient(45deg, #ff6b6b, #ee5a24)',
                  color: 'white',
                  border: 'none',
                  padding: '8px 16px',
                  borderRadius: '20px',
                  cursor: 'pointer',
                  fontWeight: '600',
                  fontSize: '14px'
                }}
              >
                Logout
              </button>
            </span>
          ) : (
            <span style={{display:'flex',gap:12}}>
              <Link to="/login" style={{
                background: 'linear-gradient(45deg, #667eea, #764ba2)',
                color: 'white',
                padding: '10px 20px',
                borderRadius: '25px',
                fontWeight: '600',
                fontSize: '14px'
              }}>Login</Link>
              <Link to="/register" style={{
                background: 'linear-gradient(45deg, #4ecdc4, #44a08d)',
                color: 'white',
                padding: '10px 20px',
                borderRadius: '25px',
                fontWeight: '600',
                fontSize: '14px'
              }}>Register</Link>
            </span>
          )}
        </div>
      </header>
      <main style={{padding:24, maxWidth: 1200, margin:'0 auto'}}>{children}</main>
    </div>
  )
}

function Protected({ roles, children }) {
  const { user } = useAuth()
  if (!user) return <Navigate to="/login" replace />
  if (roles && !roles.includes(user.role)) return <Navigate to="/" replace />
  return children
}

export default function App() {
  return (
    <AuthProvider>
      <Layout>
        <Routes>
          <Route path="/" element={<Stores />} />
          <Route path="/store/:id" element={<StoreDetails />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/admin" element={<Protected roles={["ADMIN"]}><Dashboard /></Protected>} />
          <Route path="/owner" element={<Protected roles={["OWNER"]}><Dashboard owner /></Protected>} />
          <Route path="/password" element={<Protected><PasswordUpdate /></Protected>} />
        </Routes>
      </Layout>
    </AuthProvider>
  )
}

function MiniStat({ label, value }){
  return (
    <div style={{
      padding: '2px 8px',
      borderRadius: 8,
      minWidth: 110,
      textAlign: 'center',
      color: '#fff'
    }}>
      <div style={{fontSize: 11, opacity: 0.9}}>{label}</div>
      <div style={{fontSize: 16, fontWeight: 800}}>{value ?? '-'}</div>
    </div>
  )
}


