import { useState } from 'react'
import { supabase } from '../lib/supabase.js'

// The "Add reason" control on one delay-history row (#102).
function DelayReasonEditor({ delayId, currentReason, onSaved }) {
  const [open, setOpen] = useState(false)
  const [text, setText] = useState('')
  const [saving, setSaving] = useState(false)

  async function handleSave(e) {
    e.preventDefault()
    const reason = text.trim()
    setSaving(true)
    // Only `reason` is sent, and only for this row's id.
    const { data, error } = await supabase
      .from('delay_logs')
      .update({ reason })
      .eq('id', delayId)
      .select('id, reason')
    setSaving(false)
    if (error || !data || data.length === 0) return
    onSaved(delayId, data[0].reason)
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
        onChange={(e) => setText(e.target.value)}
      />
      <button type="submit" className="btn btn-primary" id={`delay-reason-save-${delayId}`} disabled={saving}>
        Save
      </button>
    </form>
  )
}

export default DelayReasonEditor
