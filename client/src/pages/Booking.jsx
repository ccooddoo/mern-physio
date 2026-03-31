import { useState, useEffect } from 'react';
import axios from 'axios';

export default function Booking() {
  const [form, setForm] = useState({ 
    name: '', 
    email: '', 
    phone: '', 
    date: '', 
    time: '', 
    service: 'General assessment', 
    notes: '' 
  });
  const [msg, setMsg] = useState('');
  const [msgType, setMsgType] = useState('');
  const [availableSlots, setAvailableSlots] = useState([]);
  const [therapists, setTherapists] = useState([]);
  const [selectedTherapist, setSelectedTherapist] = useState('');

  useEffect(() => {
    fetchTherapists();
  }, []);

  useEffect(() => {
    // Auto-set the only therapist (Aboli Chaudhari)
    if (therapists.length > 0 && !selectedTherapist) {
      setSelectedTherapist(therapists[0]._id);
    }
  }, [therapists]);

  useEffect(() => {
    if (selectedTherapist && form.date) {
      fetchAvailableSlots(selectedTherapist, form.date);
    }
  }, [selectedTherapist, form.date]);

  const fetchTherapists = async () => {
    try {
      const res = await axios.get('/api/therapists');
      setTherapists(res.data);
    } catch (error) {
      console.error('Error fetching therapists:', error);
    }
  };

  const fetchAvailableSlots = async (therapistId, date) => {
    try {
      const res = await axios.get(`/api/appointments/available-slots/${therapistId}?date=${date}`);
      setAvailableSlots(res.data.slots);
    } catch (error) {
      console.error('Error fetching slots:', error);
      // Default slots if API fails
      const defaultSlots = [
        '09:00', '09:30', '10:00', '10:30', '11:00', '11:30',
        '14:00', '14:30', '15:00', '15:30', '16:00', '16:30'
      ];
      setAvailableSlots(defaultSlots.map(t => ({ time: t, available: true })));
    }
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    try {
      // Include therapist ID in the submission
      const appointmentData = {
        ...form,
        therapistId: selectedTherapist
      };
      await axios.post('/api/appointments', appointmentData);
      setMsg('✓ Appointment request submitted! Doctor will review and confirm soon.');
      setMsgType('success');
      setForm({ name: '', email: '', phone: '', date: '', time: '', service: 'General assessment', notes: '' });
      setAvailableSlots([]);
      setTimeout(() => setMsg(''), 5000);
    } catch (error) {
      setMsg('✗ Could not book appointment. Please try again.');
      setMsgType('error');
    }
  };

  return (
    <div className="card">
      <h2>Book Your Appointment</h2>
      <p style={{ marginBottom: '25px', color: '#666' }}>Fill in the form below to schedule your physiotherapy session</p>
      <form onSubmit={onSubmit}>
        <div>
          <label>Full Name</label>
          <input 
            type="text"
            value={form.name} 
            onChange={(e) => setForm({ ...form, name: e.target.value })} 
            placeholder="Enter your full name"
            required 
          />
        </div>

        <div>
          <label>Email</label>
          <input 
            type="email" 
            value={form.email} 
            onChange={(e) => setForm({ ...form, email: e.target.value })} 
            placeholder="Your email address"
            required 
          />
        </div>

        <div>
          <label>Phone</label>
          <input 
            type="tel"
            value={form.phone} 
            onChange={(e) => setForm({ ...form, phone: e.target.value })} 
            placeholder="Your phone number"
          />
        </div>

        <div>
          <label>Preferred Date</label>
          <input 
            type="date" 
            value={form.date} 
            onChange={(e) => setForm({ ...form, date: e.target.value })} 
            required 
          />
        </div>

        {availableSlots.length > 0 && (
          <div>
            <label>Available Time Slots</label>
            <div className="time-slots">
              {availableSlots.map((slot, idx) => (
                <button
                  key={idx}
                  type="button"
                  className={`time-slot ${form.time === (slot.time || slot) ? 'selected' : ''} ${!(slot.available || slot) ? 'disabled' : ''}`}
                  onClick={() => setForm({ ...form, time: slot.time || slot })}
                  disabled={!(slot.available || slot)}
                >
                  {slot.time || slot}
                </button>
              ))}
            </div>
          </div>
        )}

        <div>
          <label>Preferred Time (or enter custom time)</label>
          <input 
            type="time" 
            value={form.time} 
            onChange={(e) => setForm({ ...form, time: e.target.value })} 
            required 
          />
        </div>

        <div>
          <label>Service Type</label>
          <select 
            value={form.service} 
            onChange={(e) => setForm({ ...form, service: e.target.value })}
          >
            <option>General assessment</option>
            <option>Back pain program</option>
            <option>Sports injury rehab</option>
            <option>Posture correction</option>
          </select>
        </div>

        <div>
          <label>Additional Notes or Concerns</label>
          <textarea 
            value={form.notes} 
            onChange={(e) => setForm({ ...form, notes: e.target.value })} 
            placeholder="Tell us about your condition or any specific concerns"
            rows="4" 
          />
        </div>

        <button type="submit">Submit Booking Request</button>
      </form>
      {msg && <p className={`message ${msgType}`}>{msg}</p>}
    </div>
  );
}
