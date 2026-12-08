import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../services/api';

function DoctorPanel() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [doctors, setDoctors] = useState([]);
  const [appointmentId, setAppointmentId] = useState('');
  const [nextStatus, setNextStatus] = useState('checked-in');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadDoctors() {
      try {
        const data = await apiRequest('/doctors');
        setDoctors(data.doctors || []);
      } catch (err) {
        setError(err.message || 'Unable to load doctors.');
      }
    }
    loadDoctors();
  }, []);

  const handleStatusUpdate = async (e) => {
    e.preventDefault();
    setMessage('');
    setError('');

    if (!appointmentId.trim()) {
      setError('Please enter an appointment ID.');
      return;
    }

    try {
      const data = await apiRequest(`/appointments/${appointmentId.trim()}/status`, {
        method: 'PATCH',
        token,
        body: { status: nextStatus }
      });
      setMessage(
        `Appointment ${data.appointment.appointmentNo} updated to "${data.appointment.status}".`
      );
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }
      setError(err.message || 'Failed to update status.');
    }
  };

  const handleToggleAvailability = async (doctor) => {
    setMessage('');
    setError('');
    try {
      const data = await apiRequest(`/doctors/${doctor._id}`, {
        method: 'PATCH',
        token,
        body: { isAvailable: !doctor.isAvailable }
      });
      setDoctors((prev) =>
        prev.map((d) => (d._id === doctor._id ? data.doctor : d))
      );
      setMessage(
        `${data.doctor.name} is now ${data.doctor.isAvailable ? 'Available' : 'Unavailable'}.`
      );
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }
      setError(err.message || 'Failed to update doctor availability.');
    }
  };

  return (
    <div className="container">
      <h1 className="page-title">Doctor Panel</h1>
      <p className="page-subtitle">
        Manage consultation status progression and doctor availability.
      </p>

      {error && <div className="alert alert-error">{error}</div>}
      {message && <div className="alert alert-success">{message}</div>}

      <div className="grid-2">
        <div className="card">
          <h2 style={{ fontSize: '1.15rem', marginBottom: '1rem' }}>Update Appointment Status</h2>
          <form onSubmit={handleStatusUpdate}>
            <div className="form-group">
              <label htmlFor="appointmentId">Appointment MongoDB ID</label>
              <input
                id="appointmentId"
                type="text"
                className="form-control"
                value={appointmentId}
                onChange={(e) => setAppointmentId(e.target.value)}
                placeholder="Enter appointment _id"
              />
            </div>

            <div className="form-group">
              <label htmlFor="nextStatus">Next Status</label>
              <select
                id="nextStatus"
                className="form-control"
                value={nextStatus}
                onChange={(e) => setNextStatus(e.target.value)}
              >
                <option value="checked-in">checked-in</option>
                <option value="in-consultation">in-consultation</option>
                <option value="completed">completed</option>
              </select>
            </div>

            <button type="submit" className="btn btn-teal">
              Update Status
            </button>
          </form>
        </div>

        <div className="card">
          <h2 style={{ fontSize: '1.15rem', marginBottom: '1rem' }}>Doctor Availability</h2>
          <div className="doctors-list">
            {doctors.map((doc) => (
              <div key={doc._id} className="doctor-item">
                <div>
                  <strong>{doc.name}</strong>
                  <div style={{ fontSize: '0.85rem', color: '#64748b' }}>
                    {doc.specialization} • ₹{doc.consultationFee}
                  </div>
                </div>
                <button
                  type="button"
                  className={`btn ${doc.isAvailable ? 'btn-outline' : 'btn-primary'}`}
                  onClick={() => handleToggleAvailability(doc)}
                >
                  {doc.isAvailable ? 'Set Unavailable' : 'Set Available'}
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default DoctorPanel;
