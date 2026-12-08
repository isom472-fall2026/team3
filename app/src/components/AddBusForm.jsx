import { useState } from 'react'

// Shown as "out of service", stored as 'out_of_service' (the buses status check).
const STATUS_OPTIONS = [
  { value: 'active', label: 'active' },
  { value: 'maintenance', label: 'maintenance' },
  { value: 'out_of_service', label: 'out of service' },
]

// The staff-only "Add bus" form on the Buses page (#88).
function AddBusForm() {
  const [busNumber, setBusNumber] = useState('')
  const [plateNumber, setPlateNumber] = useState('')
  const [status, setStatus] = useState('active')

  return (
    <form className="auth-form" id="add-bus-form" onSubmit={(e) => e.preventDefault()} noValidate>
      <h3>Add bus</h3>
      <div className="form-group">
        <label htmlFor="add-bus-number">Bus number</label>
        <input
          id="add-bus-number"
          type="text"
          value={busNumber}
          onChange={(e) => setBusNumber(e.target.value)}
        />
      </div>
      <div className="form-group">
        <label htmlFor="add-bus-plate">Plate number</label>
        <input
          id="add-bus-plate"
          type="text"
          value={plateNumber}
          onChange={(e) => setPlateNumber(e.target.value)}
        />
      </div>
      <div className="form-group">
        <label htmlFor="add-bus-status">Status</label>
        <select id="add-bus-status" value={status} onChange={(e) => setStatus(e.target.value)}>
          {STATUS_OPTIONS.map((s) => (
            <option key={s.value} value={s.value}>{s.label}</option>
          ))}
        </select>
      </div>
      <button type="submit" className="btn btn-primary" id="add-bus-save">
        Add bus
      </button>
    </form>
  )
}

export default AddBusForm
