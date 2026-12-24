'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { requireRole } from '@/lib/auth'
import { ROLES } from '@/lib/roles'
import { createClient } from '@/lib/supabase/server'

function formText(formData, field, maxLength) {
  return String(formData.get(field) || '').trim().slice(0, maxLength)
}

function postError(message) {
  redirect(`/dashboard/alumni/jobs/new?error=${encodeURIComponent(message)}`)
}

export async function createJobPost(formData) {
  await requireRole([ROLES.ALUMNI, ROLES.FACULTY])

  const title = formText(formData, 'title', 120)
  const company = formText(formData, 'company', 120)
  const description = formText(formData, 'description', 4000)
  const location = formText(formData, 'location', 160)
  const jobType = formText(formData, 'job_type', 30).toUpperCase()
  const requiredSkills = formText(formData, 'required_skills', 1000)
    .split(',').map((skill) => skill.trim()).filter(Boolean).slice(0, 20)
  const deadline = formText(formData, 'application_deadline', 10)
  const allowedJobTypes = ['INTERNSHIP', 'FULL_TIME', 'PART_TIME', 'CONTRACT']

  if (title.length < 3) postError('Enter a job title with at least 3 characters.')
  if (company.length < 2) postError('Enter the company or organization name.')
  if (description.length < 30) postError('Add a description with at least 30 characters.')
  if (!allowedJobTypes.includes(jobType)) postError('Choose a valid opportunity type.')
  if (deadline) {
    const parsedDeadline = new Date(`${deadline}T00:00:00.000Z`)
    if (!/^\d{4}-\d{2}-\d{2}$/.test(deadline) || Number.isNaN(parsedDeadline.getTime()) || parsedDeadline.toISOString().slice(0, 10) !== deadline) {
      postError('Enter a valid application deadline.')
    }
  }

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login/alumni')

  const { error } = await supabase.from('jobs').insert({
    title,
    company,
    description,
    location: location || null,
    job_type: jobType,
    required_skills: requiredSkills,
    application_deadline: deadline || null,
    is_active: true,
    is_demo: false,
    posted_by: user.id,
  })

  if (error) postError('The post could not be saved. Confirm schema_admin_dashboard.sql has been run in Supabase.')

  revalidatePath('/dashboard/admin')
  revalidatePath('/dashboard/admin/jobs')
  revalidatePath('/dashboard/student')
  revalidatePath('/dashboard/student/jobs')
  redirect('/dashboard/alumni/jobs/new?posted=1')
}
