import React from 'react';
import { useAuth0 } from '@auth0/auth0-react';
import Dashboard from './components/Dashboard';
import './index.css'; // Import global styles

function App() {
  const { isAuthenticated, isLoading, user, loginWithRedirect, logout } = useAuth0();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-lg">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Navigation */}
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <h1 className="text-xl font-bold text-gray-900">Uptime Monitor</h1>
            </div>
            <div className="flex items-center">
              {isAuthenticated ? (
                <div className="flex items-center space-x-4">
                  <span className="text-sm text-gray-700">Hello, {user?.name}</span>
                  <button
                    onClick={() => logout({ returnTo: window.location.origin })}
                    className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-md text-sm"
                  >
                    Logout
                  </button>
                </div>
              ) : (
                <button
                  onClick={loginWithRedirect}
                  className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-md text-sm"
                >
                  Login
                </button>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main>
        {isAuthenticated ? (
          <Dashboard />
        ) : (
          <div className="max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
            <div className="text-center">
              <h2 className="text-3xl font-extrabold text-gray-900 sm:text-4xl">
                Monitor Your Website Uptime & Changes
              </h2>
              <p className="mt-4 text-lg text-gray-600">
                Get instant alerts when your website goes down or content changes
              </p>
              <div className="mt-8">
                <button
                  onClick={loginWithRedirect}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-md text-lg font-medium"
                >
                  Get Started
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;