import { useState, useEffect, useCallback } from 'react'
import { createClient } from '@supabase/supabase-js'

// Fase 0 bevis-skive: ÆGTE origin (Vercel), DEFAULT Supabase-config.
// Ingen storage-override, ingen window-eksponering, ingen fragment-fangst, ingen null-CORS-hack.
const SUPABASE_URL = 'https://vakumjnnmfyqkcoxqcra.supabase.co'
const SUPABASE_ANON =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZha3Vtam5ubWZ5cWtjb3hxY3JhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODE3MDYwMTQsImV4cCI6MjA5NzI4MjAxNH0.uuQo0LEy6yDzkLIMg-vEhyevAbvaVCGPCh569h0SzFk'

// Default config — supabase-js persisterer session i localStorage paa aegte origin.
const supabase = createClient(SUPABASE_URL, SUPABASE_ANON)

const box = { fontFamily: 'system-ui, sans-serif', maxWidth: 640, margin: '40px auto', padding: '0 16px', color: '#0A0D12' }
const card = { background: '#fff', border: '1px solid #e4e4e4', borderRadius: 14, padding: 20, marginBottom: 16, boxShadow: '0 4px 20px rgba(0,0,0,.05)' }
const input = { width: '100%', boxSizing: 'border-box', border: '1px solid #ddd', borderRadius: 9, padding: 11, fontSize: 14, marginBottom: 10 }
const btn = { border: 'none', background: '#0066FF', color: '#fff', borderRadius: 9, padding: '11px 16px', fontSize: 14, fontWeight: 700, cursor: 'pointer' }
const mono = { fontFamily: 'ui-monospace, monospace', fontSize: 12, wordBreak: 'break-all' }

function lsAuthKeys() {
  try {
    return Object.keys(localStorage).filter((k) => k.includes('auth-token'))
  } catch (e) {
    return ['(localStorage utilgaengelig: ' + e.message + ')']
  }
}

export default function App() {
  const [session, setSession] = useState(null)
  const [email, setEmail] = useState('william@casafood.dk')
  const [password, setPassword] = useState('')
  const [status, setStatus] = useState('')
  const [rpcData, setRpcData] = useState(null)
  const [rpcName, setRpcName] = useState('dashboard_data')
  const [lsKeys, setLsKeys] = useState([])

  const refreshLs = useCallback(() => setLsKeys(lsAuthKeys()), [])

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => { setSession(data.session); refreshLs() })
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => { setSession(s); refreshLs() })
    return () => sub.subscription.unsubscribe()
  }, [refreshLs])

  async function login() {
    setStatus('Logger ind …')
    setRpcData(null)
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) { setStatus('Login-fejl: ' + error.message); return }
    setStatus('Logget ind ✓')
    refreshLs()
  }

  async function callRpc() {
    setStatus('Kalder ' + rpcName + ' …')
    const { data, error } = await supabase.rpc(rpcName)
    if (error) { setStatus('RPC-fejl: ' + error.message); setRpcData(null); return }
    setStatus('RPC ok ✓')
    setRpcData(data)
  }

  async function logout() {
    await supabase.auth.signOut()
    setSession(null); setRpcData(null); setStatus('Logget ud.'); refreshLs()
  }

  const origin = typeof window !== 'undefined' ? window.location.origin : '(?)'

  return (
    <div style={box}>
      <h1 style={{ fontSize: 22, marginBottom: 4 }}>Enzo — Fase 0 bevis-skive</h1>
      <p style={{ color: '#667085', marginTop: 0, fontSize: 14 }}>
        Ægte origin + default Supabase-config. Beviser at n8n-hackene ikke er nødvendige.
      </p>

      <div style={card}>
        <div style={{ fontWeight: 700, marginBottom: 8 }}>Miljø-indikatorer</div>
        <div style={{ fontSize: 13, lineHeight: 1.7 }}>
          <div><b>origin:</b> <span style={mono}>{origin}</span> {origin === 'null' ? '❌ (null!)' : '✓ (ægte)'}</div>
          <div><b>localStorage auth-token:</b>{' '}
            {lsKeys.length ? <span style={{ color: '#15803d' }}>✓ {lsKeys.map((k) => <span key={k} style={mono}>{k}</span>)}</span>
              : <span style={{ color: '#991b1b' }}>(ingen — endnu ikke logget ind, eller ikke persisteret)</span>}
          </div>
          <div><b>session:</b> {session ? <span style={{ color: '#15803d' }}>{session.user.email} ✓</span> : '(ingen)'}</div>
        </div>
      </div>

      {!session ? (
        <div style={card}>
          <div style={{ fontWeight: 700, marginBottom: 10 }}>Login</div>
          <input style={input} value={email} onChange={(e) => setEmail(e.target.value)} placeholder="email" autoComplete="username" />
          <input style={input} type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="adgangskode" autoComplete="current-password" />
          <button style={btn} onClick={login}>Log ind</button>
        </div>
      ) : (
        <div style={card}>
          <div style={{ fontWeight: 700, marginBottom: 10 }}>RPC-test (ægte data uden hack)</div>
          <div style={{ display: 'flex', gap: 8, marginBottom: 10 }}>
            <select style={{ ...input, marginBottom: 0, width: 'auto', flex: 1 }} value={rpcName} onChange={(e) => setRpcName(e.target.value)}>
              <option value="dashboard_data">dashboard_data</option>
              <option value="admin_data">admin_data</option>
              <option value="er_admin">er_admin</option>
            </select>
            <button style={btn} onClick={callRpc}>Kald</button>
            <button style={{ ...btn, background: '#eef0f2', color: '#334155' }} onClick={logout}>Log ud</button>
          </div>
          {rpcData !== null && (
            <pre style={{ ...mono, background: '#0A0D12', color: '#8ee6a0', padding: 12, borderRadius: 9, maxHeight: 320, overflow: 'auto' }}>
              {JSON.stringify(rpcData, null, 2)}
            </pre>
          )}
        </div>
      )}

      {status && <div style={{ fontSize: 14, padding: 12, background: '#f4f6f8', borderRadius: 9 }}>{status}</div>}
    </div>
  )
}
