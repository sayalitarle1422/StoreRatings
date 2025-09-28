import React, { useEffect, useState } from 'react'

export default function Home(){
  const [stats, setStats] = useState(null)

  useEffect(() => {
    let alive = true
    ;(async () => {
      try{
        const res = await fetch('/api/public/stats')
        if (!alive) return
        if (res.ok) setStats(await res.json()); else setStats(null)
      }catch{
        if (alive) setStats(null)
      }
    })()
    return () => { alive = false }
  }, [])

  return (
    <div className="card" style={{padding:'32px 24px'}}>
      <div style={{textAlign:'center', marginBottom:24}}>
        <h2 style={{margin:0, color:'#333', fontSize:'32px', fontWeight:'700'}}>Store Directory</h2>
        <p style={{color:'#666', margin:'8px 0 0 0'}}>Discover and rate stores in your area</p>
      </div>

      {stats && (
        <div style={{display:'flex', gap:12, justifyContent:'center', marginBottom:16, flexWrap:'wrap'}}>
          <MiniStat label="Total Users" value={stats.totalUsers} />
          <MiniStat label="Total Stores" value={stats.totalStores} />
          <MiniStat label="Total Ratings" value={stats.totalRatings} />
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
