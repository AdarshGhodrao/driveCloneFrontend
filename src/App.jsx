import React, { Suspense, lazy } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext.jsx';
import './App.css';

// Lazy load components to reduce initial bundle size
const DriveClone = lazy(() => import('./DriveClone.jsx'));
const Login = lazy(() => import('./pages/Login.jsx'));

// Simple loading spinner for Suspense fallback
const PageLoader = () => (
  <div className="h-screen w-screen flex items-center justify-center bg-white">
    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
  </div>
);

function AppContent() {
  const { user, login } = useAuth();

  if (!user) {
    return (
      <Suspense fallback={<PageLoader />}>
        <Login onLoginSuccess={login} />
      </Suspense>
    );
  }

  return (
    <Suspense fallback={<PageLoader />}>
      <DriveClone />
    </Suspense>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
