import React, { useEffect, useCallback, useRef } from 'react';
import { toast } from 'sonner';

const Login = ({ onLoginSuccess }) => {
  const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
  const redirectUri = import.meta.env.VITE_REDIRECT_URI;
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

  // Ref to track if the code has already been sent to the backend
  const codeProcessed = useRef(false);

  const handleGoogleCallback = useCallback(async (code) => {
    try {
      const response = await fetch(`${API_BASE_URL}/google/signin?code=${code}`, {
        method: 'POST',
        credentials: 'include',
      });

      if (response.ok) {
        const data = await response.json();
        toast.success('Login successful!');
        
        localStorage.setItem('user', JSON.stringify(data));
        
        // Clean URL immediately
        window.history.replaceState({}, document.title, window.location.pathname);
        
        if (onLoginSuccess) {
          onLoginSuccess(data);
        }
      } else {
        const error = await response.text();
        // Only show error toast if it's NOT a duplicate request error (optional logic)
        console.error(`Login failed: ${error}`);
        toast.error(`Login failed: ${error}`);
        window.history.replaceState({}, document.title, window.location.pathname);
      }
    } catch (error) {
      console.error('Login error:', error);
      toast.error('An error occurred during login');
      window.history.replaceState({}, document.title, window.location.pathname);
    }
  }, [API_BASE_URL, onLoginSuccess]);

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const code = urlParams.get('code');
    
    // STRICT MODE FIX: Only run if code exists AND we haven't processed it yet
    if (code && !codeProcessed.current) {
      codeProcessed.current = true; // Mark as processed immediately
      handleGoogleCallback(code);
    }
  }, [handleGoogleCallback]);

  const handleGoogleLogin = () => {
    if (!clientId || !redirectUri) {
      toast.error('Google Client ID or Redirect URI is missing. Please check your .env file.');
      console.error('Missing env variables:', { clientId, redirectUri });
      return;
    }

    const scopes = [
      'https://www.googleapis.com/auth/userinfo.email',
      'https://www.googleapis.com/auth/userinfo.profile',
      'https://www.googleapis.com/auth/drive.file'
    ];
    
    const params = new URLSearchParams({
      client_id: clientId,
      redirect_uri: redirectUri,
      response_type: 'code',
      scope: scopes.join(' '),
      access_type: 'offline',
      prompt: 'consent'
    });
    
    const googleLoginUrl = `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
    window.location.href = googleLoginUrl;
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
      <div className="bg-white dark:bg-gray-800 p-8 rounded-2xl shadow-2xl w-full max-w-md">
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <svg className="w-16 h-16 text-blue-600" fill="currentColor" viewBox="0 0 24 24">
              <path d="M19.35 10.04C18.67 6.59 15.64 4 12 4 9.11 4 6.6 5.64 5.35 8.04 2.34 8.36 0 10.91 0 14c0 3.31 2.69 6 6 6h13c2.76 0 5-2.24 5-5 0-2.64-2.05-4.78-4.65-4.96z"/>
            </svg>
          </div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            Welcome to Drive
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Sign in to access your files
          </p>
        </div>

        <button
          onClick={handleGoogleLogin}
          className="w-full flex items-center justify-center gap-3 bg-white dark:bg-gray-700 border-2 border-gray-300 dark:border-gray-600 rounded-lg px-6 py-3 text-gray-700 dark:text-gray-200 font-semibold hover:bg-gray-50 dark:hover:bg-gray-600 transition-all duration-200 shadow-md hover:shadow-lg"
        >
          <svg className="w-6 h-6" viewBox="0 0 24 24">
            <path
              fill="#4285F4"
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
            />
            <path
              fill="#34A853"
              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
            />
            <path
              fill="#FBBC05"
              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
            />
            <path
              fill="#EA4335"
              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
            />
          </svg>
          <span>Continue with Google</span>
        </button>

        <div className="mt-8 text-center text-sm text-gray-500 dark:text-gray-400">
          <p>By signing in, you agree to our</p>
          <p className="mt-1">
            <a href="#" className="text-blue-600 hover:underline">Terms of Service</a>
            {' '}and{' '}
            <a href="#" className="text-blue-600 hover:underline">Privacy Policy</a>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;