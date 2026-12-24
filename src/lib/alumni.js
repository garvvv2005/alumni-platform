const PROFILE_FIELDS = 'id,full_name,graduation_year,department,current_company,job_title,industry,skills,location,bio,is_mentor_available'
const DEMO_PROFILE_FIELDS = `${PROFILE_FIELDS},admission_year,source_title,source_url,source_publication_year`

function normalizeAlumni(row, isDemo = false) {
  return {
    id: row.id,
    fullName: row.full_name,
    year: row.graduation_year,
    admissionYear: row.admission_year,
    department: row.department,
    company: row.current_company,
    title: row.job_title,
    industry: row.industry,
    skills: Array.isArray(row.skills) ? row.skills : [],
    location: row.location,
    bio: row.bio,
    isMentorAvailable: row.is_mentor_available,
    isDemo,
    sourceTitle: row.source_title,
    sourceUrl: row.source_url,
    sourcePublicationYear: row.source_publication_year,
  }
}

export async function getAlumniDirectory(supabase, { mentorsOnly = false } = {}) {
  let profilesQuery = supabase
    .from('profiles')
    .select(PROFILE_FIELDS)
    .eq('role', 'ALUMNI')
    .order('full_name')

  if (mentorsOnly) profilesQuery = profilesQuery.eq('is_mentor_available', true)

  const [profilesResult, demoResult] = await Promise.all([
    profilesQuery,
    supabase
      .from('alumni_demo_profiles')
      .select(DEMO_PROFILE_FIELDS)
      .eq('is_mentor_available', true)
      .order('full_name'),
  ])

  const profiles = (profilesResult.data || []).map((row) => normalizeAlumni(row))
  const demoProfiles = (demoResult.data || []).map((row) => normalizeAlumni(row, true))

  return {
    alumni: [...profiles, ...demoProfiles],
    error: profilesResult.error || demoResult.error || null,
  }
}

export async function getAlumniById(supabase, id) {
  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select(PROFILE_FIELDS)
    .eq('id', id)
    .eq('role', 'ALUMNI')
    .maybeSingle()

  if (profile) return { alumni: normalizeAlumni(profile), error: null }

  const { data: demoProfile, error: demoError } = await supabase
    .from('alumni_demo_profiles')
    .select(DEMO_PROFILE_FIELDS)
    .eq('id', id)
    .maybeSingle()

  return {
    alumni: demoProfile ? normalizeAlumni(demoProfile, true) : null,
    error: profileError || demoError || null,
  }
}

export function getMentorMatch(mentor, studentProfile) {
  const studentInterests = [
    ...(Array.isArray(studentProfile?.skills) ? studentProfile.skills : []),
    ...(Array.isArray(studentProfile?.interests) ? studentProfile.interests : []),
  ].map((value) => value.toLowerCase())
  const matchingSkills = mentor.skills.filter((skill) =>
    studentInterests.some((interest) => skill.toLowerCase().includes(interest) || interest.includes(skill.toLowerCase()))
  )
  const sameDepartment = studentProfile?.department && mentor.department
    && studentProfile.department.toLowerCase() === mentor.department.toLowerCase()

  return {
    score: (sameDepartment ? 2 : 0) + matchingSkills.length,
    reason: sameDepartment ? 'Same department' : matchingSkills[0] ? `Skills match: ${matchingSkills[0]}` : 'Career guidance',
  }
}
