import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../services/api';

const TIME_SLOTS = [
  '09:00',
  '09:30',
  '10:00',
  '10:30',
  '11:00',
  '11:30',
  '12:00',
  '12:30'
];

function BookAppointmentPage() {
  const { token, logout } = useAuth();

  const [doctors, setDoctors] = useState([]);
  const [loadingDoctors, setLoadingDoctors] = useState(true);
  const [doctorId, setDoctorId] = useState('');
  const [date, setDate] = useState('');
  const [timeSlot, setTimeSlot] = useState('09:00');
  const [visitType, setVisitType] = useState('in-person');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [bookingResult, setBookingResult] = useState('');

  useEffect(() => {
    let active = true;

    async function loadDoctors() {
      try {
        const data = await apiRequest('/doctors');
        if (!active) return;
        const list = data.doctors || [];
        setDoctors(list);
        const firstAvailable = list.find((d) => d.isAvailable);
        if (firstAvailable) {
          setDoctorId(firstAvailable._id);
        } else if (list.length > 0) {
          setDoctorId(list[0]._id);
        }
      } catch (err) {
        if (active) {
          setError(err.message || 'Failed to load doctors.');
        }
      } finally {
        if (active) {
          setLoadingDoctors(false);
        }
      }
    }

    loadDoctors();
    return () => {
      active = false;
    };
  }, []);

  const selectedDoctor = doctors.find((doc) => doc._id === doctorId);
  const payableFee = selectedDoctor
    ? visitType === 'video'
      ? Math.round(selectedDoctor.consultationFee * 0.8)
      : selectedDoctor.consultationFee
    : 0;

  const todayStr = new Date().toISOString().split('T')[0];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBookingResult('');

    if (!doctorId || !date || !timeSlot || !visitType) {
      setError('Please select doctor, date, time slot, and visit type.');
      return;
    }

    setSubmitting(true);
    try {
      const data = await apiRequest('/appointments', {
        method: 'POST',
        token,
        body: { doctorId, date, timeSlot, visitType }
      });
      setBookingResult(`Appointment booked successfully! Appointment Number: ${data.appointment.appointmentNo}`);
    } catch (err) {
      if (err.status === 401) {
        logout();
        return;
      }
      setError(err.message || 'Unable to book appointment.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container">
      <h1 className="page-title">Book Appointment</h1>
      <p className="page-subtitle">Choose a doctor, preferred slot, and visit type.</p>

      <div className="grid-2">
        <div className="card">
          <h2 style={{ fontSize: '1.15rem', marginBottom: '1rem' }}>Appointment Details</h2>

          {error && <div className="alert alert-error">{error}</div>}
          {bookingResult && <div className="alert alert-success">{bookingResult}</div>}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="doctorId">Select Doctor</label>
              <select
                id="doctorId"
                className="form-control"
                value={doctorId}
                onChange={(e) => setDoctorId(e.target.value)}
                disabled={loadingDoctors}
              >
                {doctors.map((doc) => (
                  <option key={doc._id} value={doc._id}>
                    {doc.name} – {doc.specialization} (₹{doc.consultationFee})
                    {!doc.isAvailable ? ' [Unavailable]' : ''}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="date">Appointment Date</label>
              <input
                id="date"
                type="date"
                className="form-control"
                value={date}
                min={todayStr}
                onChange={(e) => setDate(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label htmlFor="timeSlot">Time Slot</label>
              <select
                id="timeSlot"
                className="form-control"
                value={timeSlot}
                onChange={(e) => setTimeSlot(e.target.value)}
              >
                {TIME_SLOTS.map((slot) => (
                  <option key={slot} value={slot}>
                    {slot}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="visitType">Visit Type</label>
              <select
                id="visitType"
                className="form-control"
                value={visitType}
                onChange={(e) => setVisitType(e.target.value)}
              >
                <option value="in-person">In-Person (100% fee)</option>
                <option value="video">Video Consultation (20% off)</option>
              </select>
            </div>

            <div className="fee-box">
              <span>Payable Consultation Fee</span>
              <strong style={{ fontSize: '1.15rem', color: '#0369a1' }}>₹{payableFee}</strong>
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%' }}
              disabled={submitting || loadingDoctors}
            >
              {submitting ? 'Booking...' : 'Confirm Booking'}
            </button>
          </form>
        </div>

        <div className="card">
          <h2 style={{ fontSize: '1.15rem', marginBottom: '1rem' }}>Clinic Doctors</h2>
          {loadingDoctors ? (
            <p className="loading-text">Loading doctors...</p>
          ) : (
            <div className="doctors-list">
              {doctors.map((doc) => (
                <div
                  key={doc._id}
                  className={`doctor-item ${!doc.isAvailable ? 'unavailable' : ''}`}
                >
                  <div>
                    <strong>{doc.name}</strong>
                    <div style={{ fontSize: '0.85rem', color: '#64748b' }}>
                      {doc.specialization}
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontWeight: 700 }}>₹{doc.consultationFee}</div>
                    <div
                      style={{
                        fontSize: '0.75rem',
                        color: doc.isAvailable ? '#16a34a' : '#dc2626',
                        fontWeight: 600
                      }}
                    >
                      {doc.isAvailable ? 'Available' : 'Unavailable'}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default BookAppointmentPage;
