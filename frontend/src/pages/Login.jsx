import React, { useState } from 'react'
import axios from 'axios'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'

export default function Login(){
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const navigate = useNavigate()
  const { login } = useAuth()

  async function handleSubmit(e){
    e.preventDefault()
    setError('')
    try{
      const { data } = await axios.post("http://localhost:4000/api/auth/login", { email, password }, { withCredentials: true })
      login(data.user)
      navigate('/')
    }catch(err){
      setError(err.response?.data?.message || 'Login failed')
    }
  }

  return (
    <div className="card" style={{maxWidth:420, margin:'40px auto'}}>
      <div style={{textAlign:'center', marginBottom:24}}>
        <h2 style={{margin:0, color:'#333', fontSize:'28px', fontWeight:'700'}}>Welcome Back</h2>
        <p style={{color:'#666', margin:'8px 0 0 0'}}>Sign in to your account</p>
      </div>
      <form onSubmit={handleSubmit} style={{display:'grid', gap:16}}>
        <div>
          <label style={{display:'block', marginBottom:8, fontWeight:'600', color:'#333'}}>Email</label>
          <input 
            placeholder="Enter your email" 
            value={email} 
            onChange={e=>setEmail(e.target.value)} 
            required 
            style={{width:'100%'}}
          />
        </div>
        <div>
          <label style={{display:'block', marginBottom:8, fontWeight:'600', color:'#333'}}>Password</label>
          <input 
            placeholder="Enter your password" 
            type="password" 
            value={password} 
            onChange={e=>setPassword(e.target.value)} 
            required 
            style={{width:'100%'}}
          />
        </div>
        {error && <div style={{color:'#ff6b6b', background:'#ffe0e0', padding:12, borderRadius:8, textAlign:'center'}}>{error}</div>}
        <button className="btn-primary" style={{width:'100%', padding:14, fontSize:16, marginTop:8}}>
          Login
        </button>
      </form>
    </div>
  )
}


