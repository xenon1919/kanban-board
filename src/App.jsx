import { useState } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import Login from './components/Login';
import Signup from './components/Signup';
import Dashboard from './components/Dashboard';
import './App.css';

function AppContent() {
  const [showSignup, setShowSignup] = useState(false);
  const { currentUser } = useAuth();

  if (currentUser) {
    return <Dashboard />;
  }

  if (showSignup) {
    return <Signup onSwitchToLogin={() => setShowSignup(false)} />;
  }

  return <Login onSwitchToSignup={() => setShowSignup(true)} />;
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
