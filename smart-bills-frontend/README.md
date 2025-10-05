# Smart Bills Frontend

A modern React TypeScript application for managing bills and documents with an intuitive user interface.

## Features

- **Authentication**: Secure login, registration, and password reset
- **Bill Management**: Upload, preview, download, and delete bills
- **Search**: Real-time bill search functionality
- **Categories**: Organize bills with custom categories
- **Responsive Design**: Works on desktop, tablet, and mobile devices
- **Modern UI**: Built with Tailwind CSS for a clean, professional look

## Tech Stack

- **React 19** with TypeScript for type safety
- **Vite** for fast development and building
- **Tailwind CSS** for styling
- **React Router** for navigation
- **React Hook Form** with Zod validation
- **Axios** for API communication
- **React Dropzone** for file uploads
- **Headless UI** for accessible components
- **Heroicons** for consistent iconography

## Project Structure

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

## Getting Started

### Prerequisites

- Node.js 20.19+ or 22.12+
- npm or yarn

### Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```

3. Copy environment variables:
   ```bash
   cp .env.example .env
   ```

4. Update the `.env` file with your API configuration:
   ```
   VITE_API_BASE_URL=http://localhost:8080/api
   VITE_APP_NAME=Smart Bills
   VITE_APP_VERSION=1.0.0
   ```

### Development

Start the development server:
```bash
npm run dev
```

The application will be available at `http://localhost:3000`

### Building

Build for production:
```bash
npm run build
```

### Linting

Run ESLint:
```bash
npm run lint
```

Fix linting issues:
```bash
npm run lint:fix
```

### Type Checking

Run TypeScript type checking:
```bash
npm run type-check
```

## Demo Credentials

For testing purposes, you can use these demo credentials:
- **Username**: demo_user
- **Password**: Demo123!

## API Integration

The application integrates with a Spring Boot backend API. Make sure the backend server is running on the configured port (default: 8080) before starting the frontend.

## Contributing

1. Follow the existing code style and structure
2. Use TypeScript for all new components
3. Add proper type definitions
4. Follow the component organization structure
5. Use Tailwind CSS for styling
6. Ensure responsive design for all components

## License

This project is part of the Smart Bills application suite.