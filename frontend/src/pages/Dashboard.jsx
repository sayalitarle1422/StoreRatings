import React, { useEffect, useMemo, useState } from 'react'
import axios from 'axios'
import { useAuth } from '../auth/AuthContext'

export default function Dashboard({ owner }){
  const { user } = useAuth()
  const [stats, setStats] = useState(null)
  const [users, setUsers] = useState([])
  const [stores, setStores] = useState([])
  const [form, setForm] = useState({ name:'', address:'', email:'' })
  const [userForm, setUserForm] = useState({ name:'', email:'', address:'', password:'', role:'USER' })
  const [filters, setFilters] = useState({ name:'', email:'', address:'', role:'' })
  const [storeFilters, setStoreFilters] = useState({ name:'', email:'', address:'' })
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')

  const [selectedUser, setSelectedUser] = useState(null)
  const [detailsLoading, setDetailsLoading] = useState(false)

  useEffect(()=>{ load() }, [])

  async function load(){
    if (owner){
      const { data } = await axios.get('/api/owner/my-store', { withCredentials: true })
      setStats({ ownerView: true, average: data.average })
      setStores(data.store ? [data.store] : [])
      setUsers(data.ratings || [])
      return
    }
    const [s1, s2, s3] = await Promise.all([
      axios.get('/api/admin/stats', { withCredentials: true }),
      axios.get('/api/admin/users', { params: filters, withCredentials: true }),
      axios.get('/api/admin/stores', { params: storeFilters, withCredentials: true })
    ])
    setStats(s1.data)
    setUsers(s2.data)
    setStores(s3.data)
  }

  async function createStore(e){
    e.preventDefault()
    setLoading(true)
    setMessage('')
    console.log('Creating store:', form)
    try {
      const endpoint = owner ? '/api/owner/my-store' : '/api/admin/stores'
      console.log('Using endpoint:', endpoint)
      const response = await axios.post(endpoint, form, { withCredentials: true })
      console.log('Store created:', response.data)
      setForm({ name:'', address:'', email:'' })
      setMessage('Store created successfully!')
      await load()
    } catch (error) {
      console.error('Store creation failed:', error)
      setMessage('Failed to create store: ' + (error.response?.data?.message || error.message))
    } finally {
      setLoading(false)
    }
  }

  async function createUser(e){
    e.preventDefault()
    await axios.post('/api/admin/users', userForm, { withCredentials: true })
    setUserForm({ name:'', email:'', address:'', password:'', role:'USER' })
    await load()
  }

  async function openUserDetails(u){
    setDetailsLoading(true)
    try{
      const { data } = await axios.get(`/api/admin/users/${u.id}`, { withCredentials: true })
      setSelectedUser(data)
    }catch(err){
      setSelectedUser({ error: err.response?.data?.message || 'Failed to load user' })
    }finally{
      setDetailsLoading(false)
    }
  }

  function closeUserDetails(){ setSelectedUser(null) }

  function setFilter(key, value) {
    setFilters({...filters, [key]: value})
  }

  function setStoreFilter(key, value) {
    setStoreFilters({...storeFilters, [key]: value})
  }

  return (
    <div>
      <h2>{owner ? 'Owner Dashboard' : 'Admin Dashboard'}</h2>
      {stats && !owner && (
        <div style={{display:'flex', gap:12}}>
          <Card title="Total Users" value={stats.totalUsers} />
          <Card title="Total Stores" value={stats.totalStores} />
          <Card title="Total Ratings" value={stats.totalRatings} />
        </div>
      )}
      {owner && (
        <div style={{marginBottom:12}}>Average rating of your store: {stats?.average ? Number(stats.average).toFixed(2) : '-'}</div>
      )}

      <section style={{marginTop:16}}>
        <h3>{owner ? 'Create Your Store' : 'Create Store'}</h3>
        <form onSubmit={createStore} style={{display:'grid', gap:8, maxWidth:520}}>
          <input placeholder="Store Name" value={form.name} onChange={e=>setForm({...form, name:e.target.value})} required minLength={2} maxLength={60} />
          <input placeholder="Store Email" type="email" value={form.email} onChange={e=>setForm({...form, email:e.target.value})} required />
          <textarea placeholder="Store Address" value={form.address} onChange={e=>setForm({...form, address:e.target.value})} maxLength={400} />
          <button disabled={loading} style={{opacity: loading ? 0.6 : 1}}>
            {loading ? 'Creating...' : (owner ? 'Create My Store' : 'Create Store')}
          </button>
          {message && (
            <div style={{
              color: message.includes('Failed') ? '#ff6b6b' : '#4ecdc4',
              background: message.includes('Failed') ? '#ffe0e0' : '#e8f8f5',
              padding: 12,
              borderRadius: 8,
              textAlign: 'center'
            }}>
              {message}
            </div>
          )}
        </form>
      </section>

      {!owner && (
        <>

          <section style={{marginTop:16}}>
            <h3>Create User</h3>
            <form onSubmit={createUser} style={{display:'grid', gap:8, maxWidth:520}}>
              <input placeholder="Name" value={userForm.name} onChange={e=>setUserForm({...userForm, name:e.target.value})} required minLength={2} maxLength={60} />
              <input placeholder="Email" type="email" value={userForm.email} onChange={e=>setUserForm({...userForm, email:e.target.value})} required />
              <textarea placeholder="Address" value={userForm.address} onChange={e=>setUserForm({...userForm, address:e.target.value})} maxLength={400} />
              <input placeholder="Password" type="password" value={userForm.password} onChange={e=>setUserForm({...userForm, password:e.target.value})} required minLength={8} maxLength={16} />
              <select value={userForm.role} onChange={e=>setUserForm({...userForm, role:e.target.value})}>
                <option value="USER">Normal User</option>
                <option value="ADMIN">Admin</option>
                <option value="OWNER">Store Owner</option>
              </select>
              <button>Create User</button>
            </form>
          </section>
        </>
      )}

      <section style={{marginTop:16}}>
        <h3>{owner ? 'My Store' : 'Stores'}</h3>
        {!owner && (
          <div style={{marginBottom:12, display:'flex', gap:8, flexWrap:'wrap'}}>
            <input placeholder="Filter by name" value={storeFilters.name} onChange={e=>setStoreFilter('name', e.target.value)} />
            <input placeholder="Filter by email" value={storeFilters.email} onChange={e=>setStoreFilter('email', e.target.value)} />
            <input placeholder="Filter by address" value={storeFilters.address} onChange={e=>setStoreFilter('address', e.target.value)} />
            <button onClick={load}>Apply Filters</button>
          </div>
        )}
        <SimpleTable rows={stores} columns={[{k:'name',h:'Name'},{k:'email',h:'Email'},{k:'address',h:'Address'},{k:'average_rating',h:'Avg'}]} />
      </section>

      {!owner && (
        <section style={{marginTop:16}}>
          <h3>Users</h3>
          <div style={{marginBottom:12, display:'flex', gap:8, flexWrap:'wrap'}}>
            <input placeholder="Filter by name" value={filters.name} onChange={e=>setFilter('name', e.target.value)} />
            <input placeholder="Filter by email" value={filters.email} onChange={e=>setFilter('email', e.target.value)} />
            <input placeholder="Filter by address" value={filters.address} onChange={e=>setFilter('address', e.target.value)} />
            <select value={filters.role} onChange={e=>setFilter('role', e.target.value)}>
              <option value="">All Roles</option>
              <option value="USER">User</option>
              <option value="ADMIN">Admin</option>
              <option value="OWNER">Owner</option>
            </select>
            <button onClick={load}>Apply Filters</button>
          </div>
          <SimpleTable onRowClick={openUserDetails} rows={users} columns={[{k:'name',h:'Name'},{k:'email',h:'Email'},{k:'address',h:'Address'},{k:'role',h:'Role'}]} />

          {selectedUser && (
            <div style={{
              position:'fixed', inset:0, background:'rgba(0,0,0,0.4)', display:'flex', alignItems:'center', justifyContent:'center', zIndex:1000
            }} onClick={closeUserDetails}>
              <div className="card" style={{minWidth:360, maxWidth:520}} onClick={e=>e.stopPropagation()}>
                <h3 style={{marginTop:0}}>User Details</h3>
                {detailsLoading ? (
                  <div>Loading...</div>
                ) : selectedUser.error ? (
                  <div style={{color:'#ff6b6b'}}>{selectedUser.error}</div>
                ) : (
                  <div style={{display:'grid', gap:8}}>
                    <div><b>Name:</b> {selectedUser.name}</div>
                    <div><b>Email:</b> {selectedUser.email}</div>
                    <div><b>Address:</b> {selectedUser.address || '-'}</div>
                    <div><b>Role:</b> {selectedUser.role}</div>
                    {selectedUser.role === 'OWNER' && (
                      <div style={{marginTop:8, paddingTop:8, borderTop:'1px solid #eee'}}>
                        <div style={{fontWeight:600, marginBottom:6}}>Owner Store</div>
                        <div><b>Store:</b> {selectedUser.owner?.store ? selectedUser.owner.store.name : 'No store'}</div>
                        <div><b>Avg Rating:</b> {selectedUser.owner?.average_rating ? Number(selectedUser.owner.average_rating).toFixed(2) : '-'}</div>
                      </div>
                    )}
                  </div>
                )}
                <div style={{marginTop:16, textAlign:'right'}}>
                  <button onClick={closeUserDetails}>Close</button>
                </div>
              </div>
            </div>
          )}
        </section>
      )}
    </div>
  )
}

function Card({ title, value }){
  return (
    <div style={{border:'1px solid #eee', padding:12, borderRadius:6, minWidth:140}}>
      <div style={{fontSize:12, color:'#555'}}>{title}</div>
      <div style={{fontSize:22, fontWeight:600}}>{value}</div>
    </div>
  )
}

function SimpleTable({ rows, columns, onRowClick }){
  const [sortKey, setSortKey] = useState(columns[0]?.k)
  const [asc, setAsc] = useState(true)

  const sorted = useMemo(()=>{
    const arr = [...rows]
    arr.sort((a,b)=>{
      const v1 = a[sortKey] ?? ''
      const v2 = b[sortKey] ?? ''
      if (v1 < v2) return asc ? -1 : 1
      if (v1 > v2) return asc ? 1 : -1
      return 0
    })
    return arr
  }, [rows, sortKey, asc])

  function setSort(k){ if (k===sortKey) setAsc(!asc); else { setSortKey(k); setAsc(true) } }

  return (
    <div style={{overflowX:'auto'}}>
      <table style={{width:'100%', borderCollapse:'collapse'}}>
        <thead>
          <tr>
            {columns.map(c => (
              <th key={c.k} onClick={()=>setSort(c.k)} style={{textAlign:'left', cursor:'pointer'}}>{c.h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {sorted.map((r,i)=> (
            <tr key={i} style={{borderTop:'1px solid #eee', cursor: onRowClick ? 'pointer' : 'default'}} onClick={()=> onRowClick && onRowClick(r)}>
              {columns.map(c => (<td key={c.k}>{r[c.k] ?? (c.k==='average_rating' && r[c.k]!==undefined ? '-' : '')}</td>))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}


