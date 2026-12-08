const STATUS_COLORS = {
  booked: 'blue',
  'checked-in': 'teal',
  'in-consultation': 'orange',
  completed: 'green',
  cancelled: 'grey'
};

function formatDate(dateValue) {
  const parsed = new Date(dateValue);
  if (Number.isNaN(parsed.getTime())) {
    return String(dateValue);
  }
  const day = String(parsed.getUTCDate()).padStart(2, '0');
  const month = String(parsed.getUTCMonth() + 1).padStart(2, '0');
  const year = parsed.getUTCFullYear();
  return `${day}/${month}/${year}`;
}

function AppointmentCard({
  appointmentNo,
  doctorName,
  date,
  timeSlot,
  visitType,
  status,
  fee,
  onCancel
}) {
  const badgeColor = STATUS_COLORS[status] || 'grey';

  return (
    <div className="appointment-card">
      <div className="appointment-header">
        <span className="appointment-no">{appointmentNo}</span>
        <div className="badges">
          {visitType === 'video' && <span className="video-tag">VIDEO</span>}
          <span
            className="status-badge"
            style={{ backgroundColor: badgeColor }}
          >
            {status}
          </span>
        </div>
      </div>

      <div className="appointment-details">
        <div>
          <span className="detail-label">Doctor</span>
          <strong>{doctorName}</strong>
        </div>
        <div>
          <span className="detail-label">Date</span>
          <span>{formatDate(date)}</span>
        </div>
        <div>
          <span className="detail-label">Time Slot</span>
          <span>{timeSlot}</span>
        </div>
        <div>
          <span className="detail-label">Visit Type</span>
          <span>{visitType}</span>
        </div>
        <div>
          <span className="detail-label">Fee</span>
          <strong>₹{fee}</strong>
        </div>
      </div>

      {status === 'booked' && (
        <div className="appointment-actions">
          <button
            type="button"
            className="btn btn-danger"
            onClick={() => onCancel(appointmentNo)}
          >
            Cancel
          </button>
        </div>
      )}
    </div>
  );
}

export default AppointmentCard;
