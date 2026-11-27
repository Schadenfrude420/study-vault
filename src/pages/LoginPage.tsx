import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { Button } from '../components/ui/button'
import { Input } from '../components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card'
import Logo from '../components/Logo'
import { User, ShieldCheck, BookOpen } from 'lucide-react'

type Role = 'student' | 'teacher' | 'admin'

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

    const GENERIC_ERROR = 'Invalid email, password, or role selection.'

    const { data, error: signInError } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (signInError) {
      setError(GENERIC_ERROR)
      setLoading(false)
      return
    }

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

      if (role !== profile.role) {
        await supabase.auth.signOut()
        setError(GENERIC_ERROR)
        setLoading(false)
        return
      }

      if (profile.role === 'admin') {
        navigate('/admin')
      } else {
        navigate('/browse')
      }
    }
    setLoading(false)
  }

  const isAdmin = role === 'admin'
  const isTeacher = role === 'teacher'

  const themeColor = isAdmin
    ? { 
        bg: 'bg-amber-500/15', ring: 'ring-amber-500/30', text: 'text-amber-500', 
        btn: 'bg-amber-500 text-amber-950 hover:bg-amber-500/90 shadow-[0_0_15px_rgba(245,158,11,0.4)]', 
        input: 'border-amber-500/30 focus-visible:border-amber-500 focus-visible:ring-amber-500/40', 
        link: 'text-amber-500 hover:text-amber-400' 
      }
    : isTeacher
    ? { 
        bg: 'bg-emerald-500/15', ring: 'ring-emerald-500/30', text: 'text-emerald-500', 
        btn: 'bg-emerald-500 text-emerald-950 hover:bg-emerald-500/90 shadow-[0_0_15px_rgba(16,185,129,0.4)]', 
        input: 'border-emerald-500/30 focus-visible:border-emerald-500 focus-visible:ring-emerald-500/40', 
        link: 'text-emerald-500 hover:text-emerald-400' 
      }
    : { 
        bg: 'bg-primary/15', ring: 'ring-primary/25', text: 'text-primary', 
        btn: '', 
        input: 'border-white/10 focus-visible:border-primary/50 focus-visible:ring-primary/20', 
        link: 'text-primary hover:text-primary/80' 
      }

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-background px-4 overflow-hidden">
      <div className={`pointer-events-none absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[500px] w-[500px] rounded-full blur-[120px] transition-colors duration-500 ${isAdmin ? 'bg-amber-500/15' : isTeacher ? 'bg-emerald-500/15' : 'bg-primary/15'}`} />

      <div className="relative z-10 w-full max-w-md space-y-6">
        <div className="flex flex-col items-center gap-3 text-center">
          <div className={`flex h-14 w-14 items-center justify-center rounded-2xl ring-1 transition-colors duration-300 ${themeColor.bg} ${themeColor.ring}`}>
            {isAdmin ? <ShieldCheck className={themeColor.text} size={26} /> :
             isTeacher ? <BookOpen className={themeColor.text} size={26} /> :
             <Logo className={themeColor.text} size={26} />}
          </div>
          <div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-foreground">
              Study Vault
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {isAdmin ? 'Admin Portal' : isTeacher ? 'Teacher Portal' : 'Student Login'}
            </p>
          </div>
        </div>

        <Card className={`transition-all duration-300 ${isAdmin ? 'border-amber-500/20' : isTeacher ? 'border-emerald-500/20' : 'card-glow'}`}>
          <CardHeader>
            <CardTitle className="font-display text-lg">Log In</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="mb-5">
              <div className="grid grid-cols-3 gap-1 rounded-lg border border-border bg-background/40 p-1">
                <button
                  type="button"
                  onClick={() => setRole('student')}
                  className={`flex flex-col items-center justify-center gap-1 rounded-md py-2 text-xs font-medium transition-all ${role === 'student' ? 'bg-primary text-primary-foreground shadow-sm' : 'text-muted-foreground hover:bg-accent'}`}
                >
                  <User size={16} /> Student
                </button>
                <button
                  type="button"
                  onClick={() => setRole('teacher')}
                  className={`flex flex-col items-center justify-center gap-1 rounded-md py-2 text-xs font-medium transition-all ${role === 'teacher' ? 'bg-emerald-500 text-emerald-950 shadow-sm' : 'text-muted-foreground hover:bg-accent'}`}
                >
                  <BookOpen size={16} /> Teacher
                </button>
                <button
                  type="button"
                  onClick={() => setRole('admin')}
                  className={`flex flex-col items-center justify-center gap-1 rounded-md py-2 text-xs font-medium transition-all ${role === 'admin' ? 'bg-amber-500 text-amber-950 shadow-sm' : 'text-muted-foreground hover:bg-accent'}`}
                >
                  <ShieldCheck size={16} /> Admin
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
                placeholder="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className={`bg-background/50 transition-colors duration-300 ${themeColor.input}`}
              />
              <Input
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className={`bg-background/50 transition-colors duration-300 ${themeColor.input}`}
              />
              {error && (
                <div className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
                  {error}
                </div>
              )}
              <Button type="submit" disabled={loading} className={`w-full transition-all duration-300 ${themeColor.btn}`}>
                {loading ? 'Signing in…' : 'Log In'}
              </Button>
            </form>

            <div className="mt-4 flex flex-col items-center gap-2 text-center text-sm">
              <Link to="/forgot-password" className="text-muted-foreground hover:text-foreground">
                Forgot password?
              </Link>
              <p className="text-muted-foreground">
                Don't have an account?{' '}
                <Link to="/signup" className={`font-medium hover:underline transition-colors ${themeColor.link}`}>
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