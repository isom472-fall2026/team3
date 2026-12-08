import { useState } from 'react'
import { supabase } from '../lib/supabase.js'

// The database allows at most 200 characters (delay_logs_reason_check).
const MAX_REASON_LENGTH = 200

// The "Add reason" control on one delay-history row (#102).
function DelayReasonEditor({ delayId, currentReason, onSaved }) {
  const [open, setOpen] = useState(false)
  const [text, setText] = useState('')
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')

  async function handleSave(e) {
    e.preventDefault()
    const reason = text.trim()
    if (reason === '') {
      setMessage('Write a reason first.')
      return
    }
    // Count characters the way Postgres does, so an emoji counts as one, not two.
    if ([...reason].length > MAX_REASON_LENGTH) {
      setMessage('Keep the reason under 200 characters.')
      return
    }
    setSaving(true)
    let saved = null
    try {
      // Only `reason` is sent, and only for this row's id.
      const { data, error } = await supabase
        .from('delay_logs')
        .update({ reason })
        .eq('id', delayId)
        .select('id, reason')
      // A refused update can come back with no error and no rows, so both count as not saved.
      if (!error && data && data.length > 0) saved = data[0]
    } catch {
      saved = null
    }
    setSaving(false)
    if (!saved) {
      // The field stays open with the text, so the coordinator can try again.
      setMessage('Delay reason could not be saved.')
      return
    }
    onSaved(delayId, saved.reason)
    setOpen(false)
  }

  const hasReason = currentReason != null && String(currentReason).trim() !== ''

  if (!open) {
    return (
      <button
        type="button"
        className="btn btn-secondary"
        id={`delay-reason-open-${delayId}`}
        onClick={() => {
          // Editing starts from the saved text, so a small fix doesn't mean retyping it.
          setText(hasReason ? currentReason : '')
          setOpen(true)
        }}
      >
        {hasReason ? 'Edit reason' : 'Add reason'}
      </button>
    )
  }

  return (
    <form className="form-group" id={`delay-reason-form-${delayId}`} onSubmit={handleSave} noValidate>
      <label htmlFor={`delay-reason-input-${delayId}`}>Reason for the delay</label>
      <input
        id={`delay-reason-input-${delayId}`}
        type="text"
        value={text}
        style={{ borderColor: message ? 'var(--error-text)' : undefined }}
        onChange={(e) => {
          setText(e.target.value)
          if (message) setMessage('')
        }}
      />
      {message && (
        <div
          className="field-error msg"
          id={`delay-reason-error-${delayId}`}
          style={{ color: 'var(--error-text)', fontSize: '13px', fontWeight: 600, marginTop: '4px' }}
        >
          {message}
        </div>
      )}
      <button type="submit" className="btn btn-primary" id={`delay-reason-save-${delayId}`} disabled={saving}>
        Save
      </button>
    </form>
  )
}

export default DelayReasonEditor
