import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { Button } from '../components/ui/button'
import { Input } from '../components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card'
import Logo from '../components/Logo'
import { MailCheck, ArrowLeft, User, BookOpen, Eye, EyeOff } from 'lucide-react'

type SignUpRole = 'student' | 'teacher'

export default function SignUpPage() {
  const [role, setRole] = useState<SignUpRole>('student')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [emailSent, setEmailSent] = useState(false)
  const navigate = useNavigate()

  const isTeacher = role === 'teacher'

  const themeColor = isTeacher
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

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    if (password !== confirmPassword) {
      setError('Passwords do not match.')
      setLoading(false)
      return
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters.')
      setLoading(false)
      return
    }

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { name, role }, 
        emailRedirectTo: `${window.location.origin}/auth/confirm`,
      },
    })

    if (error) {
      setError(error.message)
    } else if (data.session) {
      navigate('/browse')
    } else {
      setEmailSent(true)
    }
    setLoading(false)
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-background px-4 overflow-hidden">
      <div className={`pointer-events-none absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[500px] w-[500px] rounded-full blur-[120px] transition-colors duration-500 ${isTeacher ? 'bg-emerald-500/15' : 'bg-primary/15'}`} />

      <div className="relative z-10 w-full max-w-md space-y-6">
        <div className="flex flex-col items-center gap-3 text-center">
          <div className={`flex h-14 w-14 items-center justify-center rounded-2xl ring-1 transition-colors duration-300 ${themeColor.bg} ${themeColor.ring}`}>
            <Logo className={themeColor.text} size={26} />
          </div>
          <div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-foreground">
              Study Vault
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {emailSent ? 'One more step' : 'Create your account'}
            </p>
          </div>
        </div>

        <Card className={`transition-all duration-300 ${isTeacher ? 'border-emerald-500/20' : 'card-glow'}`}>
          {emailSent ? (
            <CardContent className="space-y-4 pt-6 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary/15">
                <MailCheck className="h-6 w-6 text-primary" />
              </div>
              <p className="text-sm text-muted-foreground">
                We sent a confirmation link to{' '}
                <span className="font-medium text-foreground">{email}</span>.
              </p>
              <Link to="/login" className="block">
                <Button variant="outline" className="w-full">
                  <ArrowLeft className="mr-2 h-4 w-4" /> Back to login
                </Button>
              </Link>
            </CardContent>
          ) : (
            <>
              <CardHeader>
                <CardTitle className="font-display text-lg">Sign Up</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="mb-5">
                  <div className="grid grid-cols-2 gap-1 rounded-lg border border-border bg-background/40 p-1">
                    <button
                      type="button"
                      onClick={() => setRole('student')}
                      className={`flex items-center justify-center gap-1.5 rounded-md py-2 text-sm font-medium transition-all ${role === 'student' ? 'bg-primary text-primary-foreground shadow-sm' : 'text-muted-foreground hover:bg-accent'}`}
                    >
                      <User size={14} /> Student
                    </button>
                    <button
                      type="button"
                      onClick={() => setRole('teacher')}
                      className={`flex items-center justify-center gap-1.5 rounded-md py-2 text-sm font-medium transition-all ${role === 'teacher' ? 'bg-emerald-500 text-emerald-950 shadow-sm' : 'text-muted-foreground hover:bg-accent'}`}
                    >
                      <BookOpen size={14} /> Teacher
                    </button>
                  </div>
                </div>

                <form onSubmit={handleSignUp} className="space-y-4">
                  <Input
                    placeholder="Full Name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    className={`bg-background/50 transition-colors duration-300 ${themeColor.input}`}
                  />
                  <Input
                    type="email"
                    placeholder="Email address"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className={`bg-background/50 transition-colors duration-300 ${themeColor.input}`}
                  />
                  
                  <div className="relative">
                    <Input
                      type={showPassword ? 'text' : 'password'}
                      placeholder="Password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      minLength={6}
                      className={`bg-background/50 pr-10 transition-colors duration-300 ${themeColor.input}`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground focus:outline-none"
                    >
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>

                  <div className="relative">
                    <Input
                      type={showPassword ? 'text' : 'password'}
                      placeholder="Confirm Password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      required
                      minLength={6}
                      className={`bg-background/50 pr-10 transition-colors duration-300 ${themeColor.input}`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground focus:outline-none"
                    >
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>

                  {error && (
                    <div className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
                      {error}
                    </div>
                  )}
                  
                  <Button type="submit" disabled={loading} className={`w-full transition-all duration-300 ${themeColor.btn}`}>
                    {loading ? 'Creating account…' : 'Sign Up'}
                  </Button>
                </form>
                
                <p className="mt-4 text-center text-sm text-muted-foreground">
                  Already have an account?{' '}
                  <Link to="/login" className={`font-medium hover:underline transition-colors ${themeColor.link}`}>
                    Log In
                  </Link>
                </p>
              </CardContent>
            </>
          )}
        </Card>
      </div>
    </div>
  )
}