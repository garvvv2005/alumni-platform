'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { getDashboardPath, normalizeRole, ROLES } from '@/lib/roles'

async function getSignedInProfile(allowedRoles) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/login/student')

  const { data: profile, error } = await supabase
    .from('profiles')
    .select('id,role,full_name')
    .eq('id', user.id)
    .maybeSingle()

  const role = normalizeRole(profile?.role)
  if (error || !role) redirect('/login/student?error=Your%20profile%20is%20not%20available')
  if (!allowedRoles.map(normalizeRole).includes(role)) redirect(getDashboardPath(role) || '/')

  return { supabase, user, profile, role }
}

function formText(formData, field, maxLength = 4000) {
  return String(formData.get(field) || '').trim().slice(0, maxLength)
}

function mentorFormError(mentorId, message) {
  redirect(`/dashboard/student/mentors/${mentorId}/connect?error=${encodeURIComponent(message)}`)
}

export async function submitMentorshipRequest(formData) {
  const { supabase, user } = await getSignedInProfile([ROLES.STUDENT])
  const mentorId = formText(formData, 'mentor_id', 64)
  const learningGoals = formText(formData, 'learning_goals', 2000)
  const topics = formText(formData, 'topics', 1000)
    .split(',').map((topic) => topic.trim()).filter(Boolean).slice(0, 10)
  const availability = formText(formData, 'availability', 500)
  const message = formText(formData, 'message', 2000)

  if (!/^[0-9a-f-]{36}$/i.test(mentorId)) redirect('/dashboard/student/mentors?error=That%20mentor%20profile%20could%20not%20be%20found')
  if (learningGoals.length < 10) mentorFormError(mentorId, 'Tell the mentor a little more about what you hope to learn.')
  if (topics.length === 0) mentorFormError(mentorId, 'Add at least one topic you would like help with.')
  if (!availability) mentorFormError(mentorId, 'Share a time or meeting preference.')
  if (formText(formData, 'confirm_request', 8) !== 'yes') mentorFormError(mentorId, 'Please confirm before sending the request.')

  const { data: registeredMentor, error: registeredError } = await supabase
    .from('profiles')
    .select('id,full_name,is_mentor_available')
    .eq('id', mentorId)
    .eq('role', 'ALUMNI')
    .maybeSingle()

  let mentor = registeredMentor
  let mentorUserId = registeredMentor?.id || null

  if (!mentor) {
    const { data: demoMentor, error: demoError } = await supabase
      .from('alumni_demo_profiles')
      .select('id,full_name,is_mentor_available')
      .eq('id', mentorId)
      .maybeSingle()
    if (demoError || registeredError || !demoMentor) mentorFormError(mentorId, 'That mentor profile is unavailable. Please choose another mentor.')
    mentor = demoMentor
  }

  if (!mentor.is_mentor_available) mentorFormError(mentorId, 'This alumni is not currently accepting mentorship requests.')

  const { data: pendingRequest, error: pendingError } = await supabase
    .from('mentorship_requests')
    .select('id')
    .eq('student_user_id', user.id)
    .eq('mentor_profile_id', mentorId)
    .eq('status', 'PENDING')
    .maybeSingle()

  if (pendingError) mentorFormError(mentorId, 'Could not check existing requests. Please try again later.')
  if (pendingRequest) mentorFormError(mentorId, 'You already have a pending request with this mentor.')

  const { error } = await supabase.from('mentorship_requests').insert({
    student_user_id: user.id,
    mentor_profile_id: mentorId,
    mentor_user_id: mentorUserId,
    mentor_name: mentor.full_name,
    learning_goals: learningGoals,
    topics,
    availability,
    message: message || null,
  })

  if (error) mentorFormError(mentorId, 'The request could not be sent. Please try again.')

  revalidatePath('/dashboard/alumni')
  revalidatePath('/dashboard/student/requests')
  redirect('/dashboard/student/requests?sent=1')
}

export async function applyForJob(formData) {
  const { supabase, user } = await getSignedInProfile([ROLES.STUDENT])
  const jobId = formText(formData, 'job_id', 64)
  const coverNote = formText(formData, 'cover_note', 3000)
  const resumeUrl = formText(formData, 'resume_url', 500)

  if (!/^[0-9a-f-]{36}$/i.test(jobId)) redirect('/dashboard/student/jobs?error=That%20job%20could%20not%20be%20found')
  if (coverNote.length < 20) redirect(`/dashboard/student/jobs/${jobId}/apply?error=${encodeURIComponent('Please add a short cover note (at least 20 characters).')}`)
  if (formText(formData, 'confirm_application', 8) !== 'yes') {
    redirect(`/dashboard/student/jobs/${jobId}/apply?error=${encodeURIComponent('Please confirm before submitting your application.')}`)
  }
  if (resumeUrl) {
    try {
      const parsedUrl = new URL(resumeUrl)
      if (!['https:', 'http:'].includes(parsedUrl.protocol)) throw new Error('invalid URL protocol')
    } catch {
      redirect(`/dashboard/student/jobs/${jobId}/apply?error=${encodeURIComponent('Enter a valid resume link, or leave it blank.')}`)
    }
  }

  const { data: job, error: jobError } = await supabase
    .from('jobs')
    .select('id')
    .eq('id', jobId)
    .eq('is_active', true)
    .maybeSingle()

  if (jobError || !job) redirect('/dashboard/student/jobs?error=That%20job%20is%20no%20longer%20available')

  const { error } = await supabase.from('job_applications').insert({
    job_id: jobId,
    student_user_id: user.id,
    cover_note: coverNote,
    resume_url: resumeUrl || null,
  })

  if (error?.code === '23505') redirect('/dashboard/student/jobs?applied=already')
  if (error) redirect(`/dashboard/student/jobs/${jobId}/apply?error=${encodeURIComponent('Your application could not be submitted. Please try again.')}`)

  revalidatePath('/dashboard/student/jobs')
  redirect('/dashboard/student/jobs?applied=1')
}

export async function updateMentorshipRequestStatus(formData) {
  const { supabase, user } = await getSignedInProfile([ROLES.ALUMNI, ROLES.FACULTY])
  const requestId = formText(formData, 'request_id', 64)
  const status = formText(formData, 'status', 20)

  if (!/^[0-9a-f-]{36}$/i.test(requestId) || !['ACCEPTED', 'REJECTED'].includes(status)) {
    redirect('/dashboard/alumni?requestError=Invalid%20request')
  }

  const { error } = await supabase
    .from('mentorship_requests')
    .update({ status })
    .eq('id', requestId)
    .eq('mentor_user_id', user.id)

  if (error) redirect('/dashboard/alumni?requestError=Could%20not%20update%20the%20request')
  revalidatePath('/dashboard/alumni')
  redirect('/dashboard/alumni')
}
