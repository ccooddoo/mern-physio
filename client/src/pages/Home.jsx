import { useEffect, useState } from 'react';
import axios from 'axios';

export default function Home() {
  const [appointments, setAppointments] = useState(0);
  const [therapists, setTherapists] = useState(0);

  useEffect(() => {
    axios
      .get('/api/appointments')
      .then((res) => setAppointments(res.data.length))
      .catch(() => setAppointments(0));
    
    axios
      .get('/api/therapists')
      .then((res) => setTherapists(res.data.length))
      .catch(() => setTherapists(0));
  }, []);

  return (
    <>
      <section className="card">
        <h2>Welcome to PhysioCare</h2>
        <p>Your trusted physiotherapy clinic. Book online, meet our therapists, get recovery plans.</p>
        <p style={{ marginTop: '20px', fontSize: '16px' }}>Book your appointment today and start your recovery journey!</p>
      </section>

      <div className="stats">
        <div className="stat-box">
          <h3>{appointments}</h3>
          <p>Total Appointments</p>
        </div>
        <div className="stat-box">
          <h3>{therapists}</h3>
          <p>Expert Therapists</p>
        </div>
        <div className="stat-box">
          <h3>24/7</h3>
          <p>Online Booking</p>
        </div>
      </div>

      <section className="card">
        <h3>Our Services</h3>
        <ul>
          <li>Back Pain Management - Professional treatment for chronic back issues</li>
          <li>Sports Injury Rehab - Get back to your sport faster with expert care</li>
          <li>Posture Correction - Improve posture and reduce pain</li>
          <li>Custom Home Exercise Plans - Personalized recovery program for at-home use</li>
        </ul>
      </section>

      <section className="card">
        <h3>Why Choose PhysioCare?</h3>
        <ul>
          <li>Experienced and certified physiotherapists</li>
          <li>Evidence-based treatment methods</li>
          <li>Flexible online and in-person appointments</li>
          <li>Personalized care plans tailored to your needs</li>
        </ul>
      </section>
    </>
  );
}
