import React, { useEffect, useMemo, useState } from 'react'
import axios from 'axios'
import { Link } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'

export default function Stores(){
  const { user } = useAuth()
  const [q, setQ] = useState('')
  const [stores, setStores] = useState([])
  const [sortKey, setSortKey] = useState('name')
  const [sortAsc, setSortAsc] = useState(true)
  const [stats, setStats] = useState(null)
  useEffect(() => {
    (async () => {
      try{
        const { data } = await axios.get('/api/public/stats')
        setStats(data)
      }catch{ setStats(null) }
    })()
  }, [])

  useEffect(() => { fetchStores() }, [q])

  async function fetchStores(){
    const { data } = await axios.get('/api/user/stores', { params: { q }, withCredentials: true })
    setStores(data)
  }

  

  const sorted = useMemo(() => {
    const arr = [...stores]
    arr.sort((a,b)=>{
      const v1 = a[sortKey] ?? ''
      const v2 = b[sortKey] ?? ''
      if (v1 < v2) return sortAsc ? -1 : 1
      if (v1 > v2) return sortAsc ? 1 : -1
      return 0
    })
    return arr
  }, [stores, sortKey, sortAsc])

  function setSort(key){
    if (key === sortKey) setSortAsc(!sortAsc); else { setSortKey(key); setSortAsc(true) }
  }

  const showUserRating = user?.role !== 'OWNER'
  const showDirectory = !!user
  const showStats = !user || user.role === 'ADMIN'

  return (
    <div className="card">
      <div style={{textAlign:'center', marginBottom:24}}>
        <h2 style={{margin:0, color:'#333', fontSize:'32px', fontWeight:'700'}}>Store Directory</h2>
        <p style={{color:'#666', margin:'8px 0 0 0'}}>Discover and rate stores in your area</p>
      </div>
      {showStats && stats && (
        <div style={{display:'flex', gap:12, justifyContent:'center', marginBottom:16, flexWrap:'wrap'}}>
          <MiniStat label="Total Users" value={stats.totalUsers} />
          <MiniStat label="Total Stores" value={stats.totalStores} />
          <MiniStat label="Total Ratings" value={stats.totalRatings} />
        </div>
      )}
      
      {showDirectory && (
        <div style={{marginBottom:24}}>
          <input 
            placeholder="Search by name or address..." 
            value={q} 
            onChange={e=>setQ(e.target.value)} 
            style={{
              width:'100%', 
              maxWidth:500, 
              padding:16, 
              fontSize:16,
              background:'rgba(255,255,255,0.9)',
              border:'2px solid #e1e5e9',
              borderRadius:25
            }} 
          />
        </div>
      )}
      
      {showDirectory && (
        <div style={{overflowX:'auto', background:'white', borderRadius:12, boxShadow:'0 2px 10px rgba(0,0,0,0.1)'}}>
          <table style={{width:'100%', borderCollapse:'collapse'}}>
          <thead>
            <tr style={{background:'linear-gradient(45deg, #667eea, #764ba2)', color:'white'}}>
              <th onClick={()=>setSort('name')} style={{cursor:'pointer', textAlign:'left', padding:16, fontWeight:'600'}}>Store Name</th>
              <th onClick={()=>setSort('email')} style={{cursor:'pointer', textAlign:'left', padding:16, fontWeight:'600'}}>Email</th>
              <th onClick={()=>setSort('address')} style={{cursor:'pointer', textAlign:'left', padding:16, fontWeight:'600'}}>Address</th>
              <th onClick={()=>setSort('average_rating')} style={{cursor:'pointer', textAlign:'left', padding:16, fontWeight:'600'}}>Avg Rating</th>
              {showUserRating && (<th style={{padding:16, fontWeight:'600'}}>Your Rating</th>)}
              <th style={{padding:16, fontWeight:'600'}}>Action</th>
            </tr>
          </thead>
          <tbody>
            {sorted.map(s=> (
              <tr key={s.id} style={{
                borderTop:'1px solid #f0f0f0',
                transition:'all 0.3s ease'
              }}
              onMouseEnter={(e) => e.target.parentElement.style.background='#f8f9fa'}
              onMouseLeave={(e) => e.target.parentElement.style.background='white'}
              >
                <td style={{padding:16, fontWeight:'600', color:'#333'}}>{s.name}</td>
                <td style={{padding:16, color:'#666'}}>{s.email}</td>
                <td style={{padding:16, color:'#666'}}>{s.address}</td>
                <td style={{padding:16, color:'#667eea', fontWeight:'600'}}>
                  {s.average_rating ? `${Number(s.average_rating).toFixed(1)}` : 'No ratings'}
                </td>
                {showUserRating && (
                  <td style={{padding:16, color:'#4ecdc4', fontWeight:'500'}}>
                    {s.user_rating ? `${s.user_rating}` : 'Not rated'}
                  </td>
                )}
                <td style={{padding:16}}>
                  <Link 
                    to={`/store/${s.id}`}
                    style={{
                      background:'linear-gradient(45deg, #667eea, #764ba2)',
                      color:'white',
                      padding:'8px 16px',
                      borderRadius:20,
                      fontWeight:'600',
                      fontSize:'14px'
                    }}
                  >
                    View Details
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
          </table>
        </div>
      )}

    </div>
  )
}

function MiniStat({ label, value }){
  return (
    <div style={{border:'1px solid #eee', background:'#fff', padding:'8px 12px', borderRadius:10, minWidth:140, textAlign:'center'}}>
      <div style={{fontSize:12, color:'#666'}}>{label}</div>
      <div style={{fontSize:18, fontWeight:700}}>{value ?? '-'}</div>
    </div>
  )
}
