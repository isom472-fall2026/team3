import { useState } from 'react'
import { supabase } from '../lib/supabase.js'

// Shown as "out of service", stored as 'out_of_service' (the buses status check).
const STATUS_OPTIONS = [
  { value: 'active', label: 'active' },
  { value: 'maintenance', label: 'maintenance' },
  { value: 'out_of_service', label: 'out of service' },
]

// The same error style as the Add stop form, with colours from index.css.
function FieldError({ id, children }) {
  return (
    <div
      className="field-error msg"
      id={id}
      style={{ color: 'var(--error-text)', fontSize: '13px', fontWeight: 600, marginTop: '4px' }}
    >
      {children}
    </div>
  )
}

// The staff-only "Add bus" form on the Buses page (#88).
function AddBusForm({ onAdded }) {
  const [busNumber, setBusNumber] = useState('')
  const [plateNumber, setPlateNumber] = useState('')
  const [status, setStatus] = useState('active')
  const [saving, setSaving] = useState(false)
  const [result, setResult] = useState(null) // { kind: 'error' | 'success', text }
  const [errors, setErrors] = useState({}) // field -> message shown under it

  // The checks run before anything is sent, so a rejected bus never reaches the database.
  function validate() {
    const found = {}
    if (busNumber.trim() === '') found.busNumber = 'Enter a bus number.'
    // Spaces are trimmed before saving, so a spaces-only plate counts as empty too.
    if (plateNumber.trim() === '') found.plateNumber = 'Enter a plate number.'
    // Kuwaiti plates are written like 12/34567: digits 0-9 and "/" only.
    else if (!/^[0-9/]+$/.test(plateNumber.trim())) found.plateNumber = 'Plate number can only contain digits.'
    return found
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setResult(null)
    const found = validate()
    setErrors(found)
    if (Object.keys(found).length > 0) return
    setSaving(true)
    // .select() returns the new row, so the list can show it without a reload.
    const { data, error } = await supabase
      .from('buses')
      .insert({ bus_number: busNumber.trim(), plate_number: plateNumber.trim(), status })
      .select()
    setSaving(false)
    if (error || !data || data.length === 0) {
      // 23505 is Postgres refusing a duplicate: bus_number and plate_number are both UNIQUE.
      const duplicate = error?.code === '23505'
      setResult({
        kind: 'error',
        text: duplicate ? 'This bus or plate number is already registered.' : 'Bus could not be added. Try again.',
      })
      return
    }
    onAdded(data[0])
    setBusNumber('')
    setPlateNumber('')
    setStatus('active')
    setErrors({})
    setResult({ kind: 'success', text: `Bus ${data[0].bus_number} added.` })
  }

  return (
    <form className="auth-form" id="add-bus-form" onSubmit={handleSubmit} noValidate>
      <h3>Add bus</h3>
      <div className="form-group">
        <label htmlFor="add-bus-number">Bus number</label>
        <input
          id="add-bus-number"
          type="text"
          value={busNumber}
          style={{ borderColor: errors.busNumber ? 'var(--error-text)' : undefined }}
          onChange={(e) => {
            setBusNumber(e.target.value)
            if (errors.busNumber) setErrors((prev) => ({ ...prev, busNumber: undefined }))
          }}
        />
        {errors.busNumber && <FieldError id="add-bus-number-error">{errors.busNumber}</FieldError>}
      </div>
      <div className="form-group">
        <label htmlFor="add-bus-plate">Plate number</label>
        <input
          id="add-bus-plate"
          type="text"
          value={plateNumber}
          style={{ borderColor: errors.plateNumber ? 'var(--error-text)' : undefined }}
          onChange={(e) => {
            setPlateNumber(e.target.value)
            if (errors.plateNumber) setErrors((prev) => ({ ...prev, plateNumber: undefined }))
          }}
        />
        {errors.plateNumber && <FieldError id="add-bus-plate-error">{errors.plateNumber}</FieldError>}
      </div>
      <div className="form-group">
        <label htmlFor="add-bus-status">Status</label>
        <select id="add-bus-status" value={status} onChange={(e) => setStatus(e.target.value)}>
          {STATUS_OPTIONS.map((s) => (
            <option key={s.value} value={s.value}>{s.label}</option>
          ))}
        </select>
      </div>
      {result && (
        <div
          className={`alert ${result.kind === 'error' ? 'alert-error' : 'alert-success'}`}
          role={result.kind === 'error' ? 'alert' : 'status'}
          id="add-bus-message"
        >
          {result.text}
        </div>
      )}
      <button type="submit" className="btn btn-primary" id="add-bus-save" disabled={saving}>
        {saving ? 'Adding…' : 'Add bus'}
      </button>
    </form>
  )
}

export default AddBusForm
