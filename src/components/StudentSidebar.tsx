import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import { Bookmark, Star, BookOpen } from 'lucide-react'

export default function StudentSidebar() {
  const { user } = useAuth()
  const location = useLocation()
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState({
    saved: 0,
    ratings: 0,
    topCategory: 'None',
  })

  useEffect(() => {
    if (!user) return
    let cancelled = false

    const load = async () => {
      // 1. Fetch bookmarks (for count and top category)
      const { data: bookmarks } = await supabase
        .from('bookmarks')
        .select('resources(category)')
        .eq('user_id', user.id)

      // 2. Fetch ratings count
      const { count: ratingsCount } = await supabase
        .from('ratings')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', user.id)

      if (cancelled) return

      // Calculate Top Category
      let topCat = 'None'
      if (bookmarks && bookmarks.length > 0) {
        const counts: Record<string, number> = {}
        bookmarks.forEach((b: any) => {
          const cat = b.resources?.category
          if (cat) counts[cat] = (counts[cat] || 0) + 1
        })
        const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1])
        if (sorted.length > 0) topCat = sorted[0][0]
      }

      setStats({
        saved: bookmarks?.length || 0,
        ratings: ratingsCount || 0,
        topCategory: topCat,
      })

      setLoading(false)
    }

    load()

    // Listen for data changes
    const handleUpdate = () => load()
    window.addEventListener('sv-data-changed', handleUpdate)

    return () => {
      cancelled = true
      window.removeEventListener('sv-data-changed', handleUpdate)
    }
  }, [user, location.pathname])

  if (loading) {
    return (
      <div className="h-32 w-full animate-pulse rounded-xl border border-border bg-card/60" />
    )
  }

  return (
    <div className="w-full space-y-3">
      <div className="overflow-hidden rounded-xl border border-border bg-gradient-to-br from-card to-card/40 p-2.5">
        <p className="mb-2 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
          Your Library
        </p>
        
        <div className="grid grid-cols-2 gap-1.5">
          <div className="rounded-lg border border-border/60 bg-background/40 p-2">
            <div className="flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
              <Bookmark size={11} className="text-blue-400" />
              Saved
            </div>
            <p className="mt-1 text-lg font-bold leading-none text-foreground">
              {stats.saved}
            </p>
          </div>
          
          <div className="rounded-lg border border-border/60 bg-background/40 p-2">
            <div className="flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
              <Star size={11} className="text-yellow-400" />
              Rated
            </div>
            <p className="mt-1 text-lg font-bold leading-none text-foreground">
              {stats.ratings}
            </p>
          </div>
        </div>

        {stats.topCategory !== 'None' && (
          <div className="mt-1.5 flex items-center justify-between rounded-lg border border-border/60 bg-background/40 px-2 py-1.5">
            <div className="flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
              <BookOpen size={11} className="text-emerald-400" />
              Top Category
            </div>
            <span className="text-[11px] font-bold text-foreground">
              {stats.topCategory}
            </span>
          </div>
        )}
      </div>
    </div>
  )
}