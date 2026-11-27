import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import { Upload, Eye, Star } from 'lucide-react'

interface Stats {
  uploads: number
  views: number
  avg_rating: number
  total_ratings: number
}

export default function SidebarStats() {
  const { user } = useAuth()
  const location = useLocation()
  const [stats, setStats] = useState<Stats | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user) return
    let cancelled = false

    const load = async () => {
      const { data, error } = await supabase.rpc('get_teacher_stats', { uid: user.id })
      if (cancelled) return
      if (!error && data) setStats(data)
      else setStats({ uploads: 0, views: 0, avg_rating: 0, total_ratings: 0 })
      setLoading(false)
    }

    load()
    const handleUpdate = () => load()
    window.addEventListener('sv-data-changed', handleUpdate)

    return () => {
      cancelled = true
      window.removeEventListener('sv-data-changed', handleUpdate)
    }
  }, [user, location.pathname])

  if (loading || !stats) {
    return (
      <div className="w-full rounded-xl border border-border bg-card/60 p-2">
        <div className="h-3 w-16 animate-pulse rounded bg-muted" />
        <div className="mt-2 grid grid-cols-2 gap-1.5">
          <div className="h-12 animate-pulse rounded-lg bg-muted/60" />
          <div className="h-12 animate-pulse rounded-lg bg-muted/60" />
        </div>
        <div className="mt-1.5 h-10 animate-pulse rounded-lg bg-muted/60" />
      </div>
    )
  }

  const hasRatings = stats.total_ratings > 0

  return (
    <div className="w-full overflow-hidden rounded-xl border border-border bg-gradient-to-br from-card to-card/40 p-2">
      <div className="mb-1.5 flex items-center justify-between">
        <p className="text-[9px] font-bold uppercase tracking-wider text-muted-foreground">
          Activity
        </p>
        <span className="rounded-full bg-primary/10 px-1 py-0.5 text-[8px] font-semibold uppercase tracking-wide text-primary">
          All time
        </span>
      </div>

      {/* Uploads & Views */}
      <div className="grid w-full grid-cols-2 gap-1.5">
        <div className="relative min-w-0 overflow-hidden rounded-lg border border-blue-500/20 bg-blue-500/[0.06] p-1.5">
          <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-blue-500/80 to-blue-400/40" />
          <Upload size={10} className="text-blue-400" />
          <p className="mt-1 truncate text-sm font-bold leading-none text-foreground">
            {stats.uploads}
          </p>
          <p className="mt-0.5 truncate text-[8px] font-medium uppercase tracking-wide text-muted-foreground">
            Uploads
          </p>
        </div>

        <div className="relative min-w-0 overflow-hidden rounded-lg border border-emerald-500/20 bg-emerald-500/[0.06] p-1.5">
          <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-emerald-500/80 to-emerald-400/40" />
          <Eye size={10} className="text-emerald-400" />
          <p className="mt-1 truncate text-sm font-bold leading-none text-foreground">
            {stats.views.toLocaleString()}
          </p>
          <p className="mt-0.5 truncate text-[8px] font-medium uppercase tracking-wide text-muted-foreground">
            Views
          </p>
        </div>
      </div>

      {/* Rating */}
      <div className="relative mt-1.5 flex w-full items-center justify-between overflow-hidden rounded-lg border border-yellow-500/20 bg-yellow-500/[0.06] p-1.5">
        <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-yellow-500/80 to-yellow-400/40" />
        
        <div className="flex items-center gap-1">
          <Star size={10} className={hasRatings ? 'text-yellow-400' : 'text-muted-foreground'} fill={hasRatings ? 'currentColor' : 'none'} />
          <span className="truncate text-[9px] font-medium uppercase tracking-wide text-muted-foreground">
            Rating
          </span>
        </div>
        
        {hasRatings ? (
          <div className="flex shrink-0 items-baseline gap-0.5">
            <span className="text-xs font-bold leading-none text-foreground">
              {stats.avg_rating.toFixed(1)}
            </span>
            <span className="text-[8px] text-muted-foreground">
              ({stats.total_ratings})
            </span>
          </div>
        ) : (
          <span className="truncate text-[9px] text-muted-foreground">None</span>
        )}
      </div>
    </div>
  )
}