import { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import AddPhoto from './pages/AddPhoto';
import PhotoDetails from './pages/PhotoDetails';
import Profile from './pages/Profile';

function App() {
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [username, setUsername] = useState(localStorage.getItem('username'));
  const [role, setRole] = useState(null);

  const parseToken = (t) => {
    if (!t) return null;
    try {
      const base64Url = t.split('.')[1];
      const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
      const jsonPayload = decodeURIComponent(window.atob(base64).split('').map(function (c) {
        return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
      }).join(''));
      return JSON.parse(jsonPayload);
    } catch (e) {
      return null;
    }
  };

  useEffect(() => {
    if (token) {
      const decoded = parseToken(token);
      if (decoded) {
        setRole(decoded.role);
      }
    }
  }, [token]);

  const [searchQuery, setSearchQuery] = useState('');

  const handleLogin = (newToken, newUsername, newRole) => {
    localStorage.setItem('token', newToken);
    if (newUsername) localStorage.setItem('username', newUsername);
    setToken(newToken);
    setUsername(newUsername);
    setRole(newRole);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('username');
    setToken(null);
    setUsername(null);
    setRole(null);
  };

  const userId = token ? parseToken(token)?.id : null;

  return (
    <Router>
      <div className="min-h-screen bg-white flex flex-col">
        <Navbar
          token={token}
          username={username}
          onLogout={handleLogout}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
        />

        <main className="flex-grow">
          <Routes>
            <Route path="/" element={<Navigate to="/home" replace />} />
            <Route path="/home" element={<Home token={token} searchQuery={searchQuery} />} />
            <Route
              path="/login"
              element={!token ? <Login setToken={handleLogin} /> : <Navigate to="/home" />}
            />
            <Route
              path="/register"
              element={!token ? <Register /> : <Navigate to="/home" />}
            />
            <Route
              path="/add-photo"
              element={token ? <AddPhoto token={token} /> : <Navigate to="/login" />}
            />
            <Route
              path="/photo/:id"
              element={<PhotoDetails token={token} userId={userId} userRole={role} />}
            />
            <Route
              path="/profile"
              element={token ? <Profile token={token} /> : <Navigate to="/login" />}
            />
          </Routes>
        </main>

        {/* Pinterest usually minimal footer or none, keeping it simple */}
      </div>
    </Router>
  );
}

export default App;