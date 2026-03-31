import { BrowserRouter, Routes, Route, Link, useNavigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Home from './pages/Home';
import Booking from './pages/Booking';
import Therapists from './pages/Therapists';
import Admin from './pages/Admin';
import Login from './pages/Login';

function AppContent() {
  const { isAuthenticated, userName, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="app">
      <header>
        <div>
          <h1>🏥 PhysioCare</h1>
        </div>
        <nav>
          <Link to="/">Home</Link>
          <Link to="/therapists">Therapists</Link>
          <Link to="/booking">Book Appointment</Link>
          {isAuthenticated ? (
            <>
              <Link to="/admin" style={{ color: '#ffeb3b', fontWeight: 'bold' }}>
                Doctor Dashboard
              </Link>
              <span className="user-info">{userName}</span>
              <button onClick={handleLogout} className="logout-btn">Logout</button>
            </>
          ) : (
            <Link to="/login" style={{ color: '#ffeb3b', fontWeight: 'bold' }}>Doctor Login</Link>
          )}
        </nav>
      </header>

      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/therapists" element={<Therapists />} />
          <Route path="/booking" element={<Booking />} />
          <Route path="/login" element={<Login />} />
          <Route 
            path="/admin" 
            element={
              <ProtectedRoute>
                <Admin />
              </ProtectedRoute>
            } 
          />
        </Routes>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </BrowserRouter>
  );
}
