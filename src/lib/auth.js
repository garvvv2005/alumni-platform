import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { getDashboardPath, getRoleSlug, normalizeRole } from '@/lib/roles'

export async function requireRole(allowedRoles) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  const requestedRole = normalizeRole(allowedRoles[0])
  const loginPath = `/login/${getRoleSlug(requestedRole) || 'student'}`

  if (!user) {
    redirect(loginPath)
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .maybeSingle()

  const role = normalizeRole(profile?.role)
  if (!role) {
    redirect(`${loginPath}?error=${encodeURIComponent('Your Supabase profile is missing. Please ask the platform team to repair the profile setup.')}`)
  }

  if (!allowedRoles.map(normalizeRole).includes(role)) {
    redirect(getDashboardPath(role) || '/')
  }

  return role
}
