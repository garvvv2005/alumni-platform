'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { requireRole } from '@/lib/auth'
import { ROLES } from '@/lib/roles'
import { createClient } from '@/lib/supabase/server'

export async function updateAlumniVerification(formData) {
  await requireRole([ROLES.ADMIN])

  const profileId = String(formData.get('profile_id') || '').trim()
  const status = String(formData.get('status') || '').trim()
  if (!/^[0-9a-f-]{36}$/i.test(profileId) || !['PENDING', 'VERIFIED', 'REJECTED'].includes(status)) {
    redirect('/dashboard/admin/verifications?error=Invalid%20review%20request')
  }

  const supabase = await createClient()
  const { data, error } = await supabase
    .from('profiles')
    .update({ verification_status: status })
    .eq('id', profileId)
    .eq('role', 'ALUMNI')
    .select('id')
    .maybeSingle()

  if (error || !data) {
    redirect('/dashboard/admin/verifications?error=Could%20not%20save%20the%20review.%20Check%20the%20Supabase%20migration%20and%20admin%20access.')
  }

  revalidatePath('/dashboard/admin')
  revalidatePath('/dashboard/admin/verifications')
  revalidatePath('/dashboard/admin/users')
  redirect('/dashboard/admin/verifications?updated=1')
}
