import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { Button } from '../components/ui/button'
import { Input } from '../components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card'
import Logo from '../components/Logo'
import { ShieldCheck, Lock } from 'lucide-react'

export default function AdminLoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const navigate = useNavigate()

  useEffect(() => {
    const reason = localStorage.getItem('sv_banned_reason')
    if (reason) {
      setError(`Account suspended: ${reason}`)
      localStorage.removeItem('sv_banned_reason')
    }
  }, [])

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    // 1. Sign in with Supabase
    const { data, error: signInError } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (signInError) {
      setError(signInError.message)
      setLoading(false)
      return
    }

    // 2. Verify the user actually has admin role
    if (data.user) {
      const { data: profile, error: profileError } = await supabase
        .from('users')
        .select('role, is_banned')
        .eq('user_id', data.user.id)
        .single()

      if (profileError || !profile) {
        await supabase.auth.signOut()
        setError('Could not verify your account.')
        setLoading(false)
        return
      }

      if (profile.is_banned) {
        await supabase.auth.signOut()
        setError('This account has been suspended.')
        setLoading(false)
        return
      }

      if (profile.role !== 'admin') {
        await supabase.auth.signOut()
        setError('This account does not have admin access.')
        setLoading(false)
        return
      }
    }

    navigate('/admin')
    setLoading(false)
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-background px-4 overflow-hidden">
      {/* Amber/red glow to visually distinguish from regular login */}
      <div className="pointer-events-none absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[500px] w-[500px] rounded-full bg-amber-500/10 blur-[120px]" />

      <div className="relative z-10 w-full max-w-md space-y-6">
        <div className="flex flex-col items-center gap-3 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-500/15 ring-1 ring-amber-500/30">
            <ShieldCheck className="text-amber-500" size={26} />
          </div>
          <div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-foreground">
              Admin Access
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Restricted to authorized administrators
            </p>
          </div>
        </div>

        <Card className="border-amber-500/20 shadow-[0_0_40px_-15px_rgba(245,158,11,0.4)]">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 font-display text-lg">
              <Lock size={16} className="text-amber-500" />
              Admin Login
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleLogin} className="space-y-4">
              <Input
                type="email"
                placeholder="Admin email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
                className="bg-background/50"
              />
              <Input
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoComplete="current-password"
                className="bg-background/50"
              />
              {error && (
                <div className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
                  {error}
                </div>
              )}
              <Button
                type="submit"
                disabled={loading}
                className="w-full bg-amber-500 text-amber-950 hover:bg-amber-500/90 shadow-[0_0_15px_rgba(245,158,11,0.4)]"
              >
                {loading ? 'Verifying…' : 'Sign in as Admin'}
              </Button>
            </form>

            <div className="mt-4 text-center text-sm">
              <Link
                to="/login"
                className="text-muted-foreground hover:text-foreground"
              >
                ← Back to regular login
              </Link>
            </div>
          </CardContent>
        </Card>

        <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
          <Logo size={14} className="text-amber-500/60" />
          <span>Study Vault · Admin Portal</span>
        </div>
      </div>
    </div>
  )
}