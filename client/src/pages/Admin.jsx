import { useEffect, useState } from 'react';
import axios from 'axios';

export default function Admin() {
  const [appointments, setAppointments] = useState([]);
  const [therapists, setTherapists] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [selectedAppt, setSelectedAppt] = useState(null);
  const [rejectionReason, setRejectionReason] = useState('');

  useEffect(() => {
    fetchAppointments();
    fetchTherapists();
  }, [filter]);

  const fetchAppointments = async () => {
    try {
      let url = '/api/appointments';
      if (filter !== 'all') {
        url += `/status/${filter}`;
      }
      const res = await axios.get(url);
      setAppointments(res.data);
      setLoading(false);
    } catch (err) {
      console.error('Error fetching appointments:', err);
      setLoading(false);
    }
  };

  const fetchTherapists = async () => {
    try {
      const res = await axios.get('/api/therapists');
      setTherapists(res.data);
    } catch (err) {
      console.error('Error fetching therapists:', err);
    }
  };

  const approveAppointment = async (id, therapistId) => {
    try {
      await axios.patch(`/api/appointments/${id}/approve`, { therapistId });
      fetchAppointments();
      setSelectedAppt(null);
      alert('✓ Appointment approved! Confirmation email sent to patient.');
    } catch (err) {
      console.error('Error approving appointment:', err);
      alert('Error approving appointment');
    }
  };

  const rejectAppointment = async (id) => {
    try {
      await axios.patch(`/api/appointments/${id}/reject`, { reason: rejectionReason });
      fetchAppointments();
      setSelectedAppt(null);
      setRejectionReason('');
      alert('✓ Appointment rejected! Rejection email sent to patient.');
    } catch (err) {
      console.error('Error rejecting appointment:', err);
      alert('Error rejecting appointment');
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: '#ff9800',
      approved: '#4caf50',
      rejected: '#f44336',
      completed: '#2196f3'
    };
    return colors[status] || '#999';
  };

  if (loading) {
    return <div className="card"><h2>Loading appointments...</h2></div>;
  }

  return (
    <div>
      <div className="card">
        <h2>Doctor's Dashboard</h2>
        <p>Manage patient appointments and assign therapists</p>
      </div>

      <div className="card">
        <h3>Filter by Status</h3>
        <div className="filter-buttons">
          <button 
            onClick={() => setFilter('all')} 
            style={{ background: filter === 'all' ? '#667eea' : '#ccc' }}
          >
            All ({appointments.length})
          </button>
          <button 
            onClick={() => setFilter('pending')}
            style={{ background: filter === 'pending' ? '#ff9800' : '#ccc' }}
          >
            Pending ({appointments.filter(a => a.status === 'pending').length})
          </button>
          <button 
            onClick={() => setFilter('approved')}
            style={{ background: filter === 'approved' ? '#4caf50' : '#ccc' }}
          >
            Approved ({appointments.filter(a => a.status === 'approved').length})
          </button>
          <button 
            onClick={() => setFilter('rejected')}
            style={{ background: filter === 'rejected' ? '#f44336' : '#ccc' }}
          >
            Rejected ({appointments.filter(a => a.status === 'rejected').length})
          </button>
        </div>
      </div>

      <div className="appointments-table">
        <div className="card">
          <h3>Appointments List</h3>
          {appointments.length === 0 ? (
            <p>No appointments found</p>
          ) : (
            <table className="table">
              <thead>
                <tr>
                  <th>Patient Name</th>
                  <th>Date & Time</th>
                  <th>Service</th>
                  <th>Status</th>
                  <th>Therapist</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {appointments.map((appt) => (
                  <tr key={appt._id}>
                    <td><strong>{appt.name}</strong><br /><small>{appt.email}</small></td>
                    <td>{appt.date}<br />{appt.time}</td>
                    <td>{appt.service}</td>
                    <td>
                      <span className="status-badge" style={{ background: getStatusColor(appt.status) }}>
                        {appt.status.toUpperCase()}
                      </span>
                    </td>
                    <td>{appt.therapistName || '-'}</td>
                    <td>
                      <button 
                        className="btn-small"
                        onClick={() => setSelectedAppt(appt)}
                      >
                        Manage
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {selectedAppt && (
        <div className="modal-overlay" onClick={() => setSelectedAppt(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h3>Manage Appointment</h3>
            <div className="appt-details">
              <p><strong>Patient:</strong> {selectedAppt.name}</p>
              <p><strong>Email:</strong> {selectedAppt.email}</p>
              <p><strong>Phone:</strong> {selectedAppt.phone}</p>
              <p><strong>Date:</strong> {selectedAppt.date}</p>
              <p><strong>Time:</strong> {selectedAppt.time}</p>
              <p><strong>Service:</strong> {selectedAppt.service}</p>
              <p><strong>Notes:</strong> {selectedAppt.notes}</p>
              <p><strong>Status:</strong> <span className="status-badge" style={{ background: getStatusColor(selectedAppt.status) }}>{selectedAppt.status.toUpperCase()}</span></p>
            </div>

            {selectedAppt.status === 'pending' && (
              <div className="modal-actions">
                <div>
                  <label>Assign Therapist:</label>
                  <select id="therapist-select">
                    <option value="">Select a therapist...</option>
                    {therapists.map((t) => (
                      <option key={t._id} value={t._id}>{t.name} - {t.specialty}</option>
                    ))}
                  </select>
                  <button 
                    onClick={() => {
                      const therapistId = document.getElementById('therapist-select').value;
                      if (!therapistId) {
                        alert('Please select a therapist');
                        return;
                      }
                      approveAppointment(selectedAppt._id, therapistId);
                    }}
                    className="btn-approve"
                  >
                    ✓ Approve & Assign
                  </button>
                </div>
                <div>
                  <label>Rejection Reason (optional):</label>
                  <textarea 
                    value={rejectionReason}
                    onChange={(e) => setRejectionReason(e.target.value)}
                    placeholder="Enter reason for rejection (will be sent to patient)"
                    rows="3"
                    style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '2px solid #e0e0e0' }}
                  />
                  <button 
                    onClick={() => rejectAppointment(selectedAppt._id)}
                    className="btn-reject"
                  >
                    ✗ Reject
                  </button>
                </div>
              </div>
            )}

            {selectedAppt.status === 'approved' && (
              <div className="modal-actions">
                <p style={{ color: '#4caf50', fontWeight: 'bold' }}>
                  ✓ Assigned to: {selectedAppt.therapistName}
                </p>
                <div>
                  <label>Rejection Reason (optional):</label>
                  <textarea 
                    value={rejectionReason}
                    onChange={(e) => setRejectionReason(e.target.value)}
                    placeholder="Enter reason for rejection"
                    rows="3"
                    style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '2px solid #e0e0e0' }}
                  />
                  <button 
                    onClick={() => rejectAppointment(selectedAppt._id)}
                    className="btn-reject"
                  >
                    Change Status to Rejected
                  </button>
                </div>
              </div>
            )}

            <button 
              onClick={() => setSelectedAppt(null)}
              className="btn-close"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}