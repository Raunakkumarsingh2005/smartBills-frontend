# Smart Bills Frontend Design Document

## Overview

The Smart Bills frontend is a modern, responsive web application built to provide an intuitive interface for bill management. The application follows a single-page application (SPA) architecture with client-side routing, state management, and seamless API integration with the Spring Boot backend. The design emphasizes user experience, accessibility, and maintainable code structure.

## Architecture

### Technology Stack
- **Framework**: React 18 with TypeScript for type safety and modern development
- **Routing**: React Router v6 for client-side navigation
- **State Management**: React Context API with useReducer for global state
- **HTTP Client**: Axios for API communication with interceptors for authentication
- **Styling**: Tailwind CSS for utility-first styling and responsive design
- **Form Handling**: React Hook Form with Zod validation
- **File Upload**: React Dropzone for drag-and-drop file uploads
- **UI Components**: Headless UI for accessible components
- **Icons**: Heroicons for consistent iconography

### Application Structure
```
src/
├── components/           # Reusable UI components
│   ├── common/          # Generic components (Button, Input, Modal)
│   ├── forms/           # Form-specific components
│   └── layout/          # Layout components (Header, Sidebar)
├── pages/               # Page components
│   ├── auth/           # Authentication pages
│   ├── dashboard/      # Main dashboard
│   └── landing/        # Landing page
├── hooks/              # Custom React hooks
├── services/           # API service layer
├── types/              # TypeScript type definitions
├── utils/              # Utility functions
├── context/            # React Context providers
└── constants/          # Application constants
```

## Components and Interfaces

### Authentication Components

#### LoginPage Component
- **Purpose**: Handle user authentication
- **Props**: None (uses routing state)
- **State**: Form data, loading state, error messages
- **API Integration**: POST /api/auth/login
- **Features**: Form validation, error handling, redirect on success

#### RegisterPage Component
- **Purpose**: Handle user registration
- **Props**: None
- **State**: Form data, validation errors, submission state
- **API Integration**: POST /api/auth/register
- **Features**: Real-time validation, password strength indicator

#### ForgotPasswordPage Component
- **Purpose**: Initiate password reset process
- **Props**: None
- **State**: Email input, submission state, success message
- **API Integration**: POST /api/auth/forgot-password

#### ResetPasswordPage Component
- **Purpose**: Complete password reset with token
- **Props**: Token from URL parameters
- **State**: New password, confirmation, validation state
- **API Integration**: POST /api/auth/reset-password

### Dashboard Components

#### Dashboard Component
- **Purpose**: Main application interface
- **Props**: None (uses global state)
- **State**: Bills list, categories, loading states, modals
- **API Integration**: GET /api/bill, GET /api/category
- **Features**: Bills table display, search integration, action buttons

#### BillsTable Component
- **Purpose**: Display bills in a structured table format
- **Props**: Bills array, action handlers
- **State**: Loading states for individual actions
- **Layout**: Horizontal rows with bordered table structure
- **Columns**: Bill ID | Name | Due Date | Created | Actions
- **Styling**: White background rows with light gray divider lines between rows
- **Features**: Fixed column spacing and alignment, responsive table design

#### BillRow Component
- **Purpose**: Display individual bill as table row
- **Props**: Bill object, action handlers
- **State**: Local loading states for actions
- **Layout**: Horizontal row with fixed column widths and proper alignment
- **Actions**: Three small icons aligned horizontally (View, Download, Delete)
- **Icon Styling**: Gray-black icons with darker hover effects
- **Icon Details**: Eye icon for preview, arrow-down for download, trash bin for delete
- **Features**: Hover effects on entire row, action confirmation for delete

#### SearchBar Component
- **Purpose**: Real-time bill search functionality
- **Props**: Search handler, current search term
- **State**: Search input, debounced search term
- **API Integration**: GET /api/bill/search
- **Features**: Debounced search, clear functionality

### Form Components

#### BillUploadForm Component
- **Purpose**: Handle bill file upload with metadata
- **Props**: Categories list, onSuccess callback
- **State**: File, form data, upload progress, validation errors
- **API Integration**: POST /api/bill/upload
- **Features**: Drag-and-drop upload, form validation, progress indicator

#### CategoryForm Component
- **Purpose**: Create new categories
- **Props**: onSuccess callback
- **State**: Category name, validation state
- **API Integration**: POST /api/category
- **Features**: Simple form with validation

### Layout Components

#### AppLayout Component
- **Purpose**: Main application layout wrapper
- **Props**: Children components
- **Features**: Header, navigation, responsive sidebar

#### Header Component
- **Purpose**: Application header with navigation
- **Props**: User information, logout handler
- **Features**: User menu, logout functionality, responsive design

## Data Models

### TypeScript Interfaces

```typescript
// Authentication Types
interface LoginDto {
  username: string;
  password: string;
}

interface SignUpDto {
  username: string;
  email: string;
  password: string;
}

interface User {
  id: number;
  username: string;
  email: string;
}

// Bill Management Types
interface BillUploadDto {
  title: string;
  category: string;
  duedate?: string; // ISO date string
}

interface Bill {
  id: number;
  title: string;
  category: string;
  duedate?: string;
  uploadDate: string;
  fileSize?: number;
  fileType?: string;
}

interface Category {
  id: number;
  name: string;
}

// API Response Types
interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

// Application State Types
interface AppState {
  user: User | null;
  bills: Bill[];
  categories: Category[];
  isLoading: boolean;
  error: string | null;
}
```

### State Management Structure

```typescript
// Context State
interface AppContextType {
  state: AppState;
  dispatch: React.Dispatch<AppAction>;
  login: (credentials: LoginDto) => Promise<void>;
  logout: () => void;
  uploadBill: (file: File, metadata: BillUploadDto) => Promise<void>;
  deleteBill: (id: number) => Promise<void>;
  searchBills: (query: string) => Promise<void>;
  createCategory: (category: Category) => Promise<void>;
}
```

## Bills Table Design Specification

### Table Layout
- **Container**: Bordered table/list structure with clean lines
- **Row Structure**: Horizontal rows with consistent spacing
- **Background**: White background for each row
- **Dividers**: Light gray border lines separating each row
- **Responsive**: Table adapts to different screen sizes

### Column Structure
1. **Bill ID**: Left-aligned, fixed width (80px)
2. **Name**: Left-aligned, flexible width (min 200px)
3. **Due Date**: Center-aligned, fixed width (120px)
4. **Created**: Center-aligned, fixed width (120px)
5. **Actions**: Right-aligned, fixed width (120px)

### Action Icons Specification
- **Container**: Horizontal alignment with consistent spacing (8px between icons)
- **Icon Size**: 16x16px for optimal visibility and touch targets
- **Icon Colors**: 
  - Default: Gray-black (#374151)
  - Hover: Darker shade (#1F2937) or accent color
- **Icon Types**:
  - **View**: Eye icon (EyeIcon from Heroicons)
  - **Download**: Arrow-down icon (ArrowDownTrayIcon from Heroicons)
  - **Delete**: Trash bin icon (TrashIcon from Heroicons)
- **Interaction**: Hover effects with smooth transitions (150ms)

### Table Styling Classes (Tailwind CSS)
```css
/* Table Container */
.bills-table {
  @apply w-full border border-gray-200 rounded-lg overflow-hidden;
}

/* Table Header */
.table-header {
  @apply bg-gray-50 border-b border-gray-200;
}

/* Table Row */
.table-row {
  @apply bg-white border-b border-gray-100 hover:bg-gray-50 transition-colors duration-150;
}

/* Action Icons */
.action-icon {
  @apply w-4 h-4 text-gray-600 hover:text-gray-900 cursor-pointer transition-colors duration-150;
}
```

## Error Handling

### API Error Handling Strategy
- **Network Errors**: Display user-friendly messages with retry options
- **Authentication Errors**: Automatic logout and redirect to login
- **Validation Errors**: Field-specific error messages
- **Server Errors**: Generic error messages with error codes
- **File Upload Errors**: Specific messages for file size, type, or upload failures

### Error Boundary Implementation
- Global error boundary to catch React component errors
- Fallback UI for unexpected errors
- Error reporting for debugging purposes

### Form Validation
- Client-side validation using Zod schemas
- Real-time validation feedback
- Server-side validation error handling
- File upload validation (size, type, required fields)

## Testing Strategy

### Unit Testing
- Component testing with React Testing Library
- Hook testing for custom hooks
- Service layer testing for API calls
- Utility function testing

### Integration Testing
- User flow testing (login, upload, search)
- API integration testing with mock server
- Form submission and validation testing

### End-to-End Testing
- Critical user journeys (authentication flow, bill management)
- Cross-browser compatibility testing
- Responsive design testing

## Security Considerations

### Authentication & Authorization
- JWT token storage in httpOnly cookies (if supported by backend)
- Automatic token refresh handling
- Protected route implementation
- Session timeout handling

### File Upload Security
- File type validation on client and server
- File size limits enforcement
- Malicious file detection (basic client-side checks)

### Data Protection
- Input sanitization for all form fields
- XSS prevention through React's built-in protections
- CSRF protection through proper API design

## Performance Optimization

### Code Splitting
- Route-based code splitting for faster initial load
- Component lazy loading for large components
- Dynamic imports for heavy libraries

### Caching Strategy
- API response caching for categories and user data
- Image/file preview caching
- Browser caching for static assets

### Bundle Optimization
- Tree shaking for unused code elimination
- Asset optimization (images, fonts)
- Gzip compression for production builds

## Responsive Design

### Breakpoint Strategy
- Mobile-first approach using Tailwind CSS breakpoints
- Tablet optimization for form interactions
- Desktop optimization for dashboard layout

### Mobile Considerations
- Touch-friendly button sizes (minimum 44px touch targets)
- Responsive table with horizontal scroll on mobile
- Mobile-optimized file upload interface
- Collapsible navigation menu

### Table Responsiveness
- **Desktop**: Full table with all columns visible
- **Tablet**: Maintain table structure with adjusted column widths
- **Mobile**: Convert to card layout or horizontal scroll with sticky actions column

## Accessibility

### WCAG 2.1 Compliance
- Semantic HTML structure with proper table elements
- Proper ARIA labels and roles for interactive elements
- Keyboard navigation support for all actions
- Screen reader compatibility with table headers

### Visual Accessibility
- High contrast color scheme meeting WCAG AA standards
- Scalable font sizes (minimum 16px)
- Focus indicators for interactive elements
- Alternative text for action icons

### Table Accessibility
- Proper table headers with scope attributes
- Row and column navigation with keyboard
- Action buttons accessible via keyboard
- Screen reader announcements for dynamic content

## Deployment Configuration

### Environment Variables
```
REACT_APP_API_BASE_URL=http://localhost:8080/api
REACT_APP_APP_NAME=Smart Bills
REACT_APP_VERSION=1.0.0
```

### Build Configuration
- Production build optimization
- Source map generation for debugging
- Asset versioning for cache busting
- Environment-specific configurations

## Demo Data Configuration

### Demo Credentials
- **Username**: demo_user
- **Password**: Demo123!
- **Email**: demo@smartbills.com

### Sample Data
- Pre-populated categories (Utilities, Insurance, Medical, etc.)
- Sample bills for demonstration
- Realistic metadata for testing scenarios