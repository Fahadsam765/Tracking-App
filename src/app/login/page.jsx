'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { supabase, safeAuthOperation } from '../../lib/supabaseClient';

// Client-only wrapper to prevent hydration issues
function ClientOnly({ children }) {
  const [hasMounted, setHasMounted] = useState(false);

  useEffect(() => {
    setHasMounted(true);
  }, []);

  if (!hasMounted) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500">
        <div className="bg-white p-8 rounded-2xl shadow-xl w-full max-w-md">
          <h2 className="text-2xl font-bold text-center mb-6">Loading...</h2>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}

// eslint-disable-next-line complexity
export default function AuthPage() {
  const router = useRouter();
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  // Login form fields
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Signup form fields
  const [signupUsername, setSignupUsername] = useState('');
  const [signupEmail, setSignupEmail] = useState('');
  const [signupPassword, setSignupPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Redirect if already logged in
  useEffect(() => {
    const checkSession = async () => {
      try {
        const { data } = await safeAuthOperation(() => supabase.auth.getSession());
        if (data.session) router.push('/dashboard/default');
      } catch (error) {
        console.error('Session check error:', error);
        // Don't show error to user for session check
      }
    };
    checkSession();
  }, [router]);

  // eslint-disable-next-line complexity
  const handleSignup = async () => {
    if (signupPassword !== confirmPassword) {
      setMessage('Passwords do not match!');
      return;
    }

    if (signupPassword.length < 6) {
      setMessage('Password must be at least 6 characters long!');
      return;
    }

    if (!signupUsername.trim()) {
      setMessage('Username is required!');
      return;
    }

    setLoading(true);
    setMessage('');

    try {
      console.log('🔍 Attempting signup for email:', signupEmail);
      
      // Try to sign up - Supabase will handle duplicate detection
      const { data, error } = await safeAuthOperation(() => 
        supabase.auth.signUp({ 
          email: signupEmail, 
          password: signupPassword,
          options: {
            data: {
              username: signupUsername
            }
          }
        })
      );

      console.log('📊 Signup Response:', { data, error });

      if (error) {
        console.log('❌ Signup Error:', error.message);
        
        // Check for duplicate email error
        if (error.message.includes('already registered') || 
            error.message.includes('already exists') ||
            error.message.includes('already been registered') ||
            error.message.includes('email already')) {
          setMessage('This email is already registered. Please try logging in instead.');
        } else {
          setMessage(error.message);
        }
      } else {
        console.log('✅ User signed up successfully:', data.user);
        
        // Check if this is actually a new user or existing user
        if (data.user && data.user.email_confirmed_at) {
          console.log('⚠️ User already exists and confirmed');
          setMessage('This email is already registered. Please try logging in instead.');
        } else {
          console.log('🎉 New user created successfully');
          setMessage('Signup successful! Please check your email to verify your account.');
          // Clear form
          setSignupUsername('');
          setSignupEmail('');
          setSignupPassword('');
          setConfirmPassword('');
        }
      }
    } catch (error) {
      console.error('💥 Signup error:', error);
      if (error.message?.includes('Client has been destroyed')) {
        setMessage('Connection error. Please try again.');
      } else {
        setMessage('An error occurred during signup. Please try again.');
      }
    }

    setLoading(false);
  };

  const handleLogin = async () => {
    setLoading(true);
    setMessage('');

    try {
      const { error } = await safeAuthOperation(() => 
        supabase.auth.signInWithPassword({ 
          email: loginEmail, 
          password: loginPassword 
        })
      );

      if (error) {
        setMessage(error.message);
      } else {
        router.push('/dashboard/default');
      }
    } catch (error) {
      console.error('Login error:', error);
      if (error.message?.includes('Client has been destroyed')) {
        setMessage('Connection error. Please try again.');
      } else {
        setMessage('An error occurred during login. Please try again.');
      }
    }
    
    setLoading(false);
  };

  return (
    <ClientOnly>
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 p-4">
        <div className="bg-white p-8 rounded-2xl shadow-xl w-full max-w-md">
          {/* Toggle Buttons */}
          <div className="flex mb-6 bg-gray-100 rounded-lg p-1">
            <button
              onClick={() => setIsLogin(true)}
              className={`flex-1 py-2 px-4 rounded-md font-semibold transition-colors ${
                isLogin 
                  ? 'bg-white text-indigo-600 shadow-sm' 
                  : 'text-gray-600 hover:text-gray-800'
              }`}
            >
              Login
            </button>
            <button
              onClick={() => setIsLogin(false)}
              className={`flex-1 py-2 px-4 rounded-md font-semibold transition-colors ${
                !isLogin 
                  ? 'bg-white text-indigo-600 shadow-sm' 
                  : 'text-gray-600 hover:text-gray-800'
              }`}
            >
              Sign Up
            </button>
          </div>

          {isLogin ? (
            // Login Form
            <div>
              <h2 className="text-2xl font-bold text-center mb-6 text-gray-800">Welcome Back</h2>
              
              <div className="space-y-4" suppressHydrationWarning>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
                  <input
                    type="email"
                    placeholder="Enter your email"
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-transparent"
                    suppressHydrationWarning
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Password</label>
                  <input
                    type="password"
                    placeholder="Enter your password"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-transparent"
                    suppressHydrationWarning
                  />
                </div>

                <button
                  onClick={handleLogin}
                  disabled={loading || !loginEmail || !loginPassword}
                  className="w-full bg-indigo-600 text-white py-3 rounded-lg hover:bg-indigo-700 transition-colors font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? 'Logging in...' : 'Login'}
                </button>
              </div>
            </div>
          ) : (
            // Signup Form
            <div>
              <h2 className="text-2xl font-bold text-center mb-6 text-gray-800">Create Account</h2>
              
              <div className="space-y-4" suppressHydrationWarning>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Username</label>
                  <input
                    type="text"
                    placeholder="Enter your username"
                    value={signupUsername}
                    onChange={(e) => setSignupUsername(e.target.value)}
                    className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-transparent"
                    suppressHydrationWarning
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
                  <input
                    type="email"
                    placeholder="Enter your email"
                    value={signupEmail}
                    onChange={(e) => setSignupEmail(e.target.value)}
                    className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-transparent"
                    suppressHydrationWarning
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Password</label>
                  <input
                    type="password"
                    placeholder="Enter your password"
                    value={signupPassword}
                    onChange={(e) => setSignupPassword(e.target.value)}
                    className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-transparent"
                    suppressHydrationWarning
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Confirm Password</label>
                  <input
                    type="password"
                    placeholder="Confirm your password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-transparent"
                    suppressHydrationWarning
                  />
                </div>

                <button
                  onClick={handleSignup}
                  disabled={loading || !signupUsername || !signupEmail || !signupPassword || !confirmPassword}
                  className="w-full bg-indigo-600 text-white py-3 rounded-lg hover:bg-indigo-700 transition-colors font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? 'Creating Account...' : 'Sign Up'}
                </button>
              </div>
            </div>
          )}

          {message && (
            <div className={`mt-4 p-3 rounded-lg text-center text-sm ${
              message.includes('successful') 
                ? 'bg-green-100 text-green-700 border border-green-200' 
                : 'bg-red-100 text-red-700 border border-red-200'
            }`}>
              {message}
            </div>
          )}
        </div>
      </div>
    </ClientOnly>
  );
}
