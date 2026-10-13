import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { Button } from '../components/ui/button'
import { Input } from '../components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card'
import Logo from '../components/Logo'
import { User, ShieldCheck } from 'lucide-react'

type Role = 'student' | 'admin'

export default function LoginPage() {
  const [role, setRole] = useState<Role>('student')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [banReason, setBanReason] = useState<string | null>(null)
  const navigate = useNavigate()

  useEffect(() => {
    const reason = localStorage.getItem('sv_banned_reason')
    if (reason) {
      setBanReason(reason)
      localStorage.removeItem('sv_banned_reason')
    }
  }, [])

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    setBanReason(null)

    // Generic message used for every role/password mismatch so nothing leaks
    const GENERIC_ERROR = 'Invalid email, password, or role.'

    // 1. Sign in with Supabase
    const { data, error: signInError } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (signInError) {
      setError(GENERIC_ERROR)
      setLoading(false)
      return
    }

    // 2. Fetch user's role from the users table
    if (data.user) {
      const { data: profile, error: profileError } = await supabase
        .from('users')
        .select('role, is_banned, banned_reason')
        .eq('user_id', data.user.id)
        .single()

      if (profileError || !profile) {
        await supabase.auth.signOut()
        setError(GENERIC_ERROR)
        setLoading(false)
        return
      }

      if (profile.is_banned) {
        await supabase.auth.signOut()
        setError(profile.banned_reason || 'Your account has been suspended.')
        setLoading(false)
        return
      }

      // 3. Enforce role match — BOTH ways, same message
      if (role === 'admin' && profile.role !== 'admin') {
        await supabase.auth.signOut()
        setError(GENERIC_ERROR)
        setLoading(false)
        return
      }

      if (role === 'student' && profile.role === 'admin') {
        await supabase.auth.signOut()
        setError(GENERIC_ERROR)
        setLoading(false)
        return
      }

      // 4. Redirect based on role
      if (profile.role === 'admin') {
        navigate('/admin')
      } else {
        navigate('/browse')
      }
    }
    setLoading(false)
  }

  const isAdmin = role === 'admin'

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-background px-4 overflow-hidden">
      {/* Ambient glow — changes color based on selected role */}
      <div
        className={`pointer-events-none absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[500px] w-[500px] rounded-full blur-[120px] transition-colors duration-500 ${
          isAdmin ? 'bg-amber-500/15' : 'bg-primary/15'
        }`}
      />

      <div className="relative z-10 w-full max-w-md space-y-6">
        <div className="flex flex-col items-center gap-3 text-center">
          <div
            className={`flex h-14 w-14 items-center justify-center rounded-2xl ring-1 transition-colors duration-300 ${
              isAdmin
                ? 'bg-amber-500/15 ring-amber-500/30'
                : 'bg-primary/15 ring-primary/25'
            }`}
          >
            {isAdmin ? (
              <ShieldCheck className="text-amber-500" size={26} />
            ) : (
              <Logo className="text-primary" size={26} />
            )}
          </div>
          <div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-foreground">
              Study Vault
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {isAdmin ? 'Sign in to the admin panel' : 'Sign in to continue'}
            </p>
          </div>
        </div>

        <Card
          className={`transition-all duration-300 ${
            isAdmin
              ? 'border-amber-500/20 shadow-[0_0_40px_-15px_rgba(245,158,11,0.35)]'
              : 'card-glow'
          }`}
        >
          <CardHeader>
            <CardTitle className="font-display text-lg">
              {isAdmin ? 'Admin Login' : 'Log In'}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {/* Role selector */}
            <div className="mb-5">
              <p className="mb-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                I am signing in as
              </p>
              <div className="grid grid-cols-2 gap-2 rounded-lg border border-border bg-background/40 p-1">
                <button
                  type="button"
                  onClick={() => setRole('student')}
                  className={`flex items-center justify-center gap-1.5 rounded-md px-3 py-2 text-sm font-medium transition-all ${
                    role === 'student'
                      ? 'bg-primary text-primary-foreground shadow-sm'
                      : 'text-muted-foreground hover:bg-accent hover:text-foreground'
                  }`}
                >
                  <User size={14} />
                  Student
                </button>
                <button
                  type="button"
                  onClick={() => setRole('admin')}
                  className={`flex items-center justify-center gap-1.5 rounded-md px-3 py-2 text-sm font-medium transition-all ${
                    role === 'admin'
                      ? 'bg-amber-500 text-amber-950 shadow-sm'
                      : 'text-muted-foreground hover:bg-accent hover:text-foreground'
                  }`}
                >
                  <ShieldCheck size={14} />
                  Admin
                </button>
              </div>
            </div>

            {banReason && (
              <div className="mb-4 rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
                <p className="font-medium">Account suspended</p>
                <p className="mt-0.5 text-xs opacity-90">{banReason}</p>
              </div>
            )}

            <form onSubmit={handleLogin} className="space-y-4">
              <Input
                type="email"
                placeholder={isAdmin ? 'Admin email' : 'Email'}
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
                className={`w-full transition-all duration-300 ${
                  isAdmin
                    ? 'bg-amber-500 text-amber-950 hover:bg-amber-500/90 shadow-[0_0_15px_rgba(245,158,11,0.4)]'
                    : ''
                }`}
              >
                {loading
                  ? 'Signing in…'
                  : isAdmin
                  ? 'Sign in as Admin'
                  : 'Log In'}
              </Button>
            </form>

            <div className="mt-4 flex flex-col items-center gap-2 text-center text-sm">
              <Link
                to="/forgot-password"
                className="text-muted-foreground hover:text-foreground"
              >
                Forgot password?
              </Link>
              <p className="text-muted-foreground">
                Don't have an account?{' '}
                <Link to="/signup" className="font-medium text-primary hover:underline">
                  Sign Up
                </Link>
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}