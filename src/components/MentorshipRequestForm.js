'use client'

import { useRef, useState } from 'react'
import { submitMentorshipRequest } from '@/app/actions/student-actions'

export default function MentorshipRequestForm({ mentorId, mentorName, error }) {
  const detailsForm = useRef(null)
  const mentorFirstName = mentorName.split(' ')[0]
  const [reviewing, setReviewing] = useState(false)
  const [values, setValues] = useState({ learningGoals: '', topics: '', availability: '', message: '' })

  function update(field) {
    return (event) => setValues((current) => ({ ...current, [field]: event.target.value }))
  }

  function reviewRequest(event) {
    event.preventDefault()
    if (detailsForm.current?.reportValidity()) setReviewing(true)
  }

  if (reviewing) {
    return (
      <section className="card card-body" style={{ maxWidth: '720px' }}>
        <h2 style={{ marginBottom: '0.5rem' }}>Review your request</h2>
        <p className="text-muted" style={{ marginBottom: '1.5rem' }}>This message will be sent to {mentorName}.</p>
        <dl style={{ display: 'grid', gap: '1rem', marginBottom: '1.5rem' }}>
          <div><dt className="text-sm text-muted">What you want to learn</dt><dd>{values.learningGoals}</dd></div>
          <div><dt className="text-sm text-muted">Topics</dt><dd>{values.topics}</dd></div>
          <div><dt className="text-sm text-muted">Availability</dt><dd>{values.availability}</dd></div>
          {values.message && <div><dt className="text-sm text-muted">Introduction</dt><dd>{values.message}</dd></div>}
        </dl>

        <form action={submitMentorshipRequest} className="auth-form">
          <input type="hidden" name="mentor_id" value={mentorId} />
          <input type="hidden" name="learning_goals" value={values.learningGoals} />
          <input type="hidden" name="topics" value={values.topics} />
          <input type="hidden" name="availability" value={values.availability} />
          <input type="hidden" name="message" value={values.message} />
          <label className="flex items-center gap-2" style={{ fontSize: '0.9rem' }}>
            <input type="checkbox" name="confirm_request" value="yes" required />
            I want to send this mentorship request to {mentorFirstName}.
          </label>
          {error && <div className="auth-error" role="alert">{error}</div>}
          <div className="flex gap-2" style={{ flexWrap: 'wrap' }}>
            <button className="btn btn-primary" type="submit">Confirm and send request</button>
            <button className="btn btn-secondary" type="button" onClick={() => setReviewing(false)}>Edit answers</button>
          </div>
        </form>
      </section>
    )
  }

  return (
    <form ref={detailsForm} onSubmit={reviewRequest} className="card card-body auth-form" style={{ maxWidth: '720px' }}>
      <h2 style={{ marginBottom: '0.25rem' }}>Tell {mentorFirstName} what you need</h2>
      <p className="text-muted" style={{ marginBottom: '0.75rem' }}>Your answers help the alumni decide whether they can support you.</p>
      <label className="auth-field">
        <span className="auth-label">What are you hoping to learn?</span>
        <textarea className="auth-input" rows="3" minLength={10} required value={values.learningGoals} onChange={update('learningGoals')} />
      </label>
      <label className="auth-field">
        <span className="auth-label">What topics would you like help with?</span>
        <input className="auth-input" type="text" required placeholder="For example: product interviews, SQL, portfolio" value={values.topics} onChange={update('topics')} />
      </label>
      <label className="auth-field">
        <span className="auth-label">When and how are you available to meet?</span>
        <input className="auth-input" type="text" required placeholder="For example: weekday evenings, online" value={values.availability} onChange={update('availability')} />
      </label>
      <label className="auth-field">
        <span className="auth-label">Introduce yourself (optional)</span>
        <textarea className="auth-input" rows="3" maxLength={2000} value={values.message} onChange={update('message')} />
      </label>
      {error && <div className="auth-error" role="alert">{error}</div>}
      <button className="btn btn-primary" type="submit" style={{ alignSelf: 'flex-start' }}>Review request</button>
    </form>
  )
}
