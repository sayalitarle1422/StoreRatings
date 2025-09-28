import React, { useState } from 'react'
import axios from 'axios'

export default function Register(){
  const [form, setForm] = useState({ name:'', email:'', address:'', password:'', role:'USER' })
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  function setField(key, value){ setForm({ ...form, [key]: value }) }

  async function submit(e){
    e.preventDefault(); setMessage(''); setError('')
    try{
      await axios.post('/api/auth/register', form)
      setMessage('Registered, you can login now')
    }catch(err){
      setError(err.response?.data?.message || 'Registration failed')
    }
  }

  return (
    <div className="card" style={{maxWidth:520, margin:'40px auto'}}>
      <div style={{textAlign:'center', marginBottom:24}}>
        <h2 style={{margin:0, color:'#333', fontSize:'28px', fontWeight:'700'}}>Join Us</h2>
        <p style={{color:'#666', margin:'8px 0 0 0'}}>Create your account to get started</p>
      </div>
      <form onSubmit={submit} style={{display:'grid', gap:16}}>
        <div>
          <label style={{display:'block', marginBottom:8, fontWeight:'600', color:'#333'}}>Full Name</label>
          <input 
            placeholder="Enter your full name" 
            value={form.name} 
            onChange={e=>setField('name', e.target.value)} 
            required 
            minLength={2} 
            maxLength={60} 
            style={{width:'100%'}}
          />
        </div>
        <div>
          <label style={{display:'block', marginBottom:8, fontWeight:'600', color:'#333'}}>Email</label>
          <input 
            placeholder="Enter your email" 
            value={form.email} 
            onChange={e=>setField('email', e.target.value)} 
            required 
            type="email" 
            style={{width:'100%'}}
          />
        </div>
        <div>
          <label style={{display:'block', marginBottom:8, fontWeight:'600', color:'#333'}}>Address</label>
          <textarea 
            placeholder="Enter your address" 
            value={form.address} 
            onChange={e=>setField('address', e.target.value)} 
            maxLength={400} 
            style={{width:'100%', minHeight:80, resize:'vertical'}}
          />
        </div>
        <div>
          <label style={{display:'block', marginBottom:8, fontWeight:'600', color:'#333'}}>Password</label>
          <input 
            placeholder="Create a strong password" 
            type="password" 
            value={form.password} 
            onChange={e=>setField('password', e.target.value)} 
            required 
            minLength={8} 
            maxLength={16} 
            style={{width:'100%'}}
          />
        </div>
        <div>
          <label style={{display:'block', marginBottom:8, fontWeight:'600', color:'#333'}}>Role</label>
          <select 
            value={form.role} 
            onChange={e=>setField('role', e.target.value)}
            style={{width:'100%'}}
          >
            <option value="USER">Normal User</option>
            <option value="OWNER">Store Owner</option>
          </select>
        </div>
        {message && <div style={{color:'#4ecdc4', background:'#e8f8f5', padding:12, borderRadius:8, textAlign:'center'}}>{message}</div>}
        {error && <div style={{color:'#ff6b6b', background:'#ffe0e0', padding:12, borderRadius:8, textAlign:'center'}}>{error}</div>}
        <button className="btn-primary" style={{width:'100%', padding:14, fontSize:16, marginTop:8}}>
          Create Account
        </button>
      </form>
    </div>
  )
}


