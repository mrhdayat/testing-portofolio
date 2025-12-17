'use client'
import { useState } from 'react'
import { createClient } from '@/lib/supabase'
import { useRouter } from 'next/navigation'
import { ArrowRight, Hexagon } from 'lucide-react'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()
  const supabase = createClient()

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) alert(error.message)
    else router.push('/admin/dashboard')
    setLoading(false)
  }

  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <div className="w-full max-w-md card-brutal relative overflow-hidden">
        {/* Dekorasi estetik */}
        <div className="absolute top-0 right-0 p-4 opacity-10">
          <Hexagon size={100} strokeWidth={1} />
        </div>

        <div className="mb-8">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-4 h-4 bg-black"></div>
            <span className="font-mono text-xs font-bold uppercase tracking-widest text-gray-500">Admin Access</span>
          </div>
          <h1 className="text-4xl font-bold tracking-tight">Welcome back.</h1>
          <p className="text-gray-500 mt-2">Enter your credentials to manage content.</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase mb-1 font-mono">Email</label>
            <input
              type="email"
              className="input-brutal"
              placeholder="name@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase mb-1 font-mono">Password</label>
            <input
              type="password"
              className="input-brutal"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          
          <button type="submit" disabled={loading} className="btn-brutal w-full flex justify-between items-center mt-6 group">
            {loading ? 'Authenticating...' : 'Sign In Dashboard'}
            {!loading && <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />}
          </button>
        </form>
      </div>
    </div>
  )
}