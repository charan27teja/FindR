import { NextResponse } from 'next/server'
import { db } from '@/lib/db/client'

export async function GET(request: Request) {
  const requestUrl = new URL(request.url)
  const code = requestUrl.searchParams.get('code')
  const destination = new URL('/', requestUrl)
  try {
    const next = new URL(requestUrl.searchParams.get('next') || '/', requestUrl.origin)
    if (next.origin === requestUrl.origin) {
      destination.pathname = next.pathname
      destination.search = next.search
    }
  } catch { /* Unreadable return paths go to the home page. */ }

  if (code) {
    const supabase = await db()
    const { data: { session }, error } = await supabase.auth.exchangeCodeForSession(code)
    
    if (!error && session?.user) {
      // Sync user with profiles table to ensure it's up to date
      await supabase.from('profiles').upsert({
        id: session.user.id,
        email: session.user.email,
        phone: session.user.phone,
        is_guest: session.user.email == null,
      }, {
        onConflict: 'id'
      })
      return NextResponse.redirect(destination)
    }
  }

  const retry = new URL('/login', requestUrl)
  retry.searchParams.set('error', 'signin')
  retry.searchParams.set('next', destination.pathname + destination.search)
  return NextResponse.redirect(retry)
}
