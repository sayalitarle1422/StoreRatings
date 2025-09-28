import React, { useState } from 'react'
import axios from 'axios'
import { useAuth } from '../auth/AuthContext'

export default function PasswordUpdate(){
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const { user } = useAuth()

  async function handleSubmit(e){
    e.preventDefault()
    setMessage('')
    setError('')
    
    if (newPassword !== confirmPassword) {
      setError('New passwords do not match')
      return
    }
    
    try {
      await axios.put('/api/user/password', { currentPassword, newPassword }, { withCredentials: true })
      setMessage('Password updated successfully')
      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update password')
    }
  }

  return (
    <div className="card" style={{maxWidth:420, margin:'40px auto'}}>
      <div style={{textAlign:'center', marginBottom:24}}>
        <h2 style={{margin:0, color:'#333', fontSize:'28px', fontWeight:'700'}}>Update Password</h2>
        <p style={{color:'#666', margin:'8px 0 0 0'}}>Change your account password</p>
      </div>
      <form onSubmit={handleSubmit} style={{display:'grid', gap:16}}>
        <div>
          <label style={{display:'block', marginBottom:8, fontWeight:'600', color:'#333'}}>Current Password</label>
          <input 
            placeholder="Enter current password" 
            type="password" 
            value={currentPassword} 
            onChange={e=>setCurrentPassword(e.target.value)} 
            required 
            style={{width:'100%'}}
          />
        </div>
        <div>
          <label style={{display:'block', marginBottom:8, fontWeight:'600', color:'#333'}}>New Password</label>
          <input 
            placeholder="Enter new password" 
            type="password" 
            value={newPassword} 
            onChange={e=>setNewPassword(e.target.value)} 
            required 
            minLength={8} 
            maxLength={16} 
            style={{width:'100%'}}
          />
        </div>
        <div>
          <label style={{display:'block', marginBottom:8, fontWeight:'600', color:'#333'}}>Confirm New Password</label>
          <input 
            placeholder="Confirm new password" 
            type="password" 
            value={confirmPassword} 
            onChange={e=>setConfirmPassword(e.target.value)} 
            required 
            style={{width:'100%'}}
          />
        </div>
        {message && <div style={{color:'#4ecdc4', background:'#e8f8f5', padding:12, borderRadius:8, textAlign:'center'}}>{message}</div>}
        {error && <div style={{color:'#ff6b6b', background:'#ffe0e0', padding:12, borderRadius:8, textAlign:'center'}}>{error}</div>}
        <button className="btn-primary" style={{width:'100%', padding:14, fontSize:16, marginTop:8}}>
          Update Password
        </button>
      </form>
    </div>
  )
}
