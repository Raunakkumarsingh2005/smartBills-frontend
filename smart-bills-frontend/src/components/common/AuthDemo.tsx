import React from 'react';
import { useAuth } from '../../context/useAuth';

// Demo component to show authentication context working
const AuthDemo: React.FC = () => {
  const { state, login, logout } = useAuth();

  const handleDemoLogin = async () => {
    try {
      await login({ username: 'demo_user', password: 'Demo123!' });
    } catch (error) {
      console.error('Login failed:', error);
    }
  };

  return (
    <div className="p-4 border rounded-lg">
      <h3 className="text-lg font-semibold mb-4">Authentication Demo</h3>
      
      {state.user ? (
        <div>
          <p className="text-green-600 mb-2">
            Logged in as: {state.user.username} ({state.user.email})
          </p>
          <button
            onClick={logout}
            className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600"
          >
            Logout
          </button>
        </div>
      ) : (
        <div>
          <p className="text-gray-600 mb-2">Not logged in</p>
          <button
            onClick={handleDemoLogin}
            disabled={state.isLoading}
            className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 disabled:opacity-50"
          >
            {state.isLoading ? 'Logging in...' : 'Demo Login'}
          </button>
        </div>
      )}
      
      {state.error && (
        <p className="text-red-600 mt-2">{state.error}</p>
      )}
    </div>
  );
};

export default AuthDemo;