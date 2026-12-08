import { useState } from 'react'

// The "Add reason" control on one delay-history row (#102).
function DelayReasonEditor({ delayId }) {
  const [open, setOpen] = useState(false)
  const [text, setText] = useState('')

  if (!open) {
    return (
      <button
        type="button"
        className="btn btn-secondary"
        id={`delay-reason-open-${delayId}`}
        onClick={() => setOpen(true)}
      >
        Add reason
      </button>
    )
  }

  return (
    <form className="form-group" id={`delay-reason-form-${delayId}`} onSubmit={(e) => e.preventDefault()} noValidate>
      <label htmlFor={`delay-reason-input-${delayId}`}>Reason for the delay</label>
      <input
        id={`delay-reason-input-${delayId}`}
        type="text"
        value={text}
        onChange={(e) => setText(e.target.value)}
      />
      <button type="submit" className="btn btn-primary" id={`delay-reason-save-${delayId}`}>
        Save
      </button>
    </form>
  )
}

export default DelayReasonEditor
