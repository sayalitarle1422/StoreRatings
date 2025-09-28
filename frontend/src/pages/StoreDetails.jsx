import React, { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import axios from 'axios'
import { withCredentials } from '../auth/AuthContext'

export default function StoreDetails(){
  const { id } = useParams()
  const [data, setData] = useState(null)
  const [rating, setRating] = useState(5)
  const [comment, setComment] = useState('')
  const [msg, setMsg] = useState('')

  useEffect(()=>{ load() }, [id])

  async function load(){
    const { data } = await axios.get(`/api/user/stores/${id}`, { withCredentials: true })
    setData(data)
  }

  async function submit(){
    setMsg('')
    await axios.post(`/api/user/stores/${id}/ratings`, { rating, comment }, { withCredentials: true })
    setMsg('Rating submitted')
    await load()
  }

  if (!data) return <div>Loading...</div>

  const { store, ratings, average } = data

  return (
    <div className="card">
      <div style={{textAlign:'center', marginBottom:32}}>
        <h2 style={{margin:0, color:'#333', fontSize:'32px', fontWeight:'700'}}>{store.name}</h2>
        <p style={{color:'#666', margin:'8px 0 0 0', fontSize:18}}>{store.address}</p>
        <p style={{color:'#667eea', margin:'4px 0 0 0', fontSize:16}}>{store.email}</p>
        <div style={{
          background:'linear-gradient(45deg, #667eea, #764ba2)',
          color:'white',
          padding:'12px 24px',
          borderRadius:25,
          display:'inline-block',
          marginTop:16,
          fontWeight:'600'
        }}>
          Average Rating: {average ? Number(average).toFixed(2) : 'No ratings yet'}
        </div>
      </div>

      <div className="card" style={{background:'linear-gradient(135deg, #f8f9fa, #e9ecef)', margin:'24px 0'}}>
        <h3 style={{margin:'0 0 16px 0', color:'#333', fontSize:20}}>Rate This Store</h3>
        <div style={{display:'flex', gap:12, alignItems:'center', flexWrap:'wrap'}}>
          <select 
            value={rating} 
            onChange={e=>setRating(Number(e.target.value))}
            style={{minWidth:80, padding:12}}
          >
            {[1,2,3,4,5].map(n=> <option key={n} value={n}>{n}</option>)}
          </select>
          <input 
            placeholder="Add a comment (optional)" 
            value={comment} 
            onChange={e=>setComment(e.target.value)} 
            maxLength={400} 
            style={{flex:1, minWidth:200}} 
          />
          <button 
            onClick={submit}
            className="btn-primary"
            style={{padding:12, fontSize:14}}
          >
            Save Rating
          </button>
        </div>
        {msg && <div style={{color:'#4ecdc4', background:'#e8f8f5', padding:12, borderRadius:8, textAlign:'center', marginTop:12}}>{msg}</div>}
      </div>

      <div>
        <h3 style={{color:'#333', fontSize:24, marginBottom:16}}>Customer Reviews</h3>
        <div style={{display:'grid', gap:16}}>
          {ratings.map(r => (
            <div key={r.id} style={{
              background:'white',
              padding:20,
              borderRadius:12,
              boxShadow:'0 2px 8px rgba(0,0,0,0.1)',
              borderLeft:'4px solid #667eea'
            }}>
              <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:8}}>
                <strong style={{color:'#333', fontSize:16}}>{r.user_name}</strong>
                <span style={{
                  background:'linear-gradient(45deg, #667eea, #764ba2)',
                  color:'white',
                  padding:'4px 12px',
                  borderRadius:15,
                  fontSize:14,
                  fontWeight:'600'
                }}>
                  {r.rating}
                </span>
              </div>
              {r.comment && <p style={{color:'#666', margin:0, fontStyle:'italic'}}>"{r.comment}"</p>}
            </div>
          ))}
          {ratings.length === 0 && (
            <div style={{
              textAlign:'center',
              padding:40,
              color:'#999',
              background:'#f8f9fa',
              borderRadius:12
            }}>
              No reviews yet. Be the first to rate this store!
            </div>
          )}
        </div>
      </div>
    </div>
  )
}


