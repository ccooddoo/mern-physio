import { useEffect, useState } from 'react';
import axios from 'axios';

export default function Therapists() {
  const [therapists, setTherapists] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios
      .get('/api/therapists')
      .then((res) => {
        setTherapists(res.data);
        setLoading(false);
      })
      .catch(() => {
        setTherapists([
          { 
            _id: 'aboli-chaudhari', 
            name: 'Aboli Chaudhari', 
            specialty: 'Sport Physiotherapist', 
            education: 'ED Degree - MIT College, Latur', 
            bio: 'Welcome to my physiotherapy clinic! I am a certified Sport Physiotherapist with specialized education from MIT College, Latur. I provide comprehensive physiotherapy services focused on sports rehabilitation, injury recovery, and helping you achieve optimal physical wellness.' 
          }
        ]);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return <div className="card"><h2>Loading therapists...</h2></div>;
  }

  return (
    <div>
      <div className="card">
        <h2>About Aboli Chaudhari - Sport Physiotherapist</h2>
        <p>Welcome to my clinic! I am dedicated to providing exceptional physiotherapy services and helping you achieve your wellness goals.</p>
      </div>
      <div className="therapists-grid">
        {therapists.map((therapist) => (
          <div className="therapist-card" key={therapist._id || therapist.name}>
            <h4>{therapist.name}</h4>
            <span className="badge">{therapist.specialty}</span>
            <p><strong>Education:</strong> {therapist.education}</p>
            <p className="bio">{therapist.bio}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
