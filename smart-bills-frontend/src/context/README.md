# Authentication Context

This directory contains the authentication context and state management for the Smart Bills application.

## Files

- `AuthContextDefinition.ts` - Context definition
- `AuthContext.tsx` - AuthProvider component with state management
- `useAuth.ts` - Custom hook for accessing auth context
- `index.ts` - Barrel exports

## Usage

### 1. Wrap your app with AuthProvider

```tsx
import { AuthProvider } from './context';

function App() {
  return (
    <AuthProvider>
      {/* Your app components */}
    </AuthProvider>
  );
}
```

### 2. Use the useAuth hook in components

```tsx
import { useAuth } from './context';

function LoginComponent() {
  const { state, login, logout } = useAuth();

  const handleLogin = async () => {
    try {
      await login({ username: 'user', password: 'pass' });
    } catch (error) {
      console.error('Login failed:', error);
    }
  };

  return (
    <div>
      {state.user ? (
        <div>
          <p>Welcome, {state.user.userName}!</p>
          <button onClick={logout}>Logout</button>
        </div>
      ) : (
        <button onClick={handleLogin}>Login</button>
      )}
    </div>
  );
}
```

### 3. Protect routes with ProtectedRoute

```tsx
import { ProtectedRoute } from './components/common';

function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route 
        path="/dashboard" 
        element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        } 
      />
    </Routes>
  );
}
```

## Features

- **Global State Management**: Manages user, bills, categories, loading, and error states
- **Authentication**: Login/logout functionality with token management
- **Token Expiry**: Automatic logout when tokens expire
- **Protected Routes**: Route protection for authenticated users
- **Error Handling**: Centralized error state management
- **TypeScript Support**: Full type safety with TypeScript interfaces

## State Structure

```typescript
interface AppState {
  user: User | null;
  bills: Bill[];
  categories: Category[];
  isLoading: boolean;
  error: string | null;
}
```

## Available Actions

- `login(credentials)` - Authenticate user
- `logout()` - Clear user session
- `uploadBill()` - Upload bill (placeholder)
- `deleteBill()` - Delete bill (placeholder)
- `searchBills()` - Search bills (placeholder)
- `createCategory()` - Create category (placeholder)

Note: Some functions are placeholders and will be implemented in later tasks.