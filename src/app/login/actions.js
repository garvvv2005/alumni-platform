'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { getDashboardPath, getRoleSlug, normalizeRole, ROLES } from '@/lib/roles'

const PUBLIC_SIGNUP_ROLES = [ROLES.STUDENT, ROLES.ALUMNI, ROLES.FACULTY]
const LOGIN_ROLES = [...PUBLIC_SIGNUP_ROLES, ROLES.ADMIN]

function errorUrl(mode, roleSlug, message) {
  return `/${mode}${roleSlug ? `/${roleSlug}` : ''}?error=${encodeURIComponent(message)}`
}

export async function login(expectedRole, formData) {
  const role = normalizeRole(expectedRole)
  const roleSlug = getRoleSlug(role)

  if (!role || !LOGIN_ROLES.includes(role)) {
    redirect('/login?error=' + encodeURIComponent('Choose a valid account type to sign in.'))
  }

  const supabase = await createClient()

  const { data: authData, error } = await supabase.auth.signInWithPassword({
    email: String(formData.get('email') || '').trim(),
    password: formData.get('password'),
  })

  if (error) {
    redirect(errorUrl('login', roleSlug, error.message))
  }

  // Fetch the role from the profiles table (source of truth)
  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', authData.user.id)
    .maybeSingle()

  const actualRole = normalizeRole(profile?.role)
  if (profileError) {
    await supabase.auth.signOut()
    redirect(errorUrl('login', roleSlug, 'Supabase could not load your account profile. Please ask the platform team to check the profile setup.'))
  }

  if (!actualRole) {
    await supabase.auth.signOut()
    redirect(errorUrl('login', roleSlug, 'No valid Supabase profile was found for this account. Please ask the platform team to repair the profile setup.'))
  }

  if (actualRole !== role) {
    await supabase.auth.signOut()
    const actualRoleSlug = getRoleSlug(actualRole)
    const actualRoleLabel = actualRole.charAt(0) + actualRole.slice(1).toLowerCase()
    redirect(`/login/${actualRoleSlug}?notice=${encodeURIComponent(`This account is registered as ${actualRoleLabel}. Sign in here.`)}`)
  }

  const dashboard = getDashboardPath(actualRole)

  revalidatePath('/', 'layout')
  redirect(dashboard)
}

export async function signup(expectedRole, formData) {
  const role = normalizeRole(expectedRole)
  const roleSlug = getRoleSlug(role)

  if (!role || !PUBLIC_SIGNUP_ROLES.includes(role)) {
    redirect(errorUrl('signup', roleSlug, 'This account type cannot be registered here.'))
  }

  const supabase = await createClient()

  const email = String(formData.get('email') || '').trim()
  const full_name = String(formData.get('full_name') || '').trim() || email

  const { data: result, error } = await supabase.auth.signUp({
    email,
    password: formData.get('password'),
    options: {
      data: {
        role,
        full_name,
      }
    }
  })

  if (error) {
    redirect(errorUrl('signup', roleSlug, error.message))
  }

  revalidatePath('/', 'layout')

  if (result.session) {
    // Email confirmation is OFF — session returned immediately, redirect to dashboard
    redirect(getDashboardPath(role))
  } else {
    // Email confirmation is ON — user must verify before logging in
    redirect(`/login/${roleSlug}?notice=${encodeURIComponent('Account created. Check your email to verify it, then sign in.')}`)
  }
}

export async function logout() {
  const supabase = await createClient()
  await supabase.auth.signOut()

  revalidatePath('/', 'layout')
  redirect('/login')
}
