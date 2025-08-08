# Opaloka Frontend

A modern, cloud-based frontend for the Opaloka vehicle management platform. Built with React 18, TypeScript, Material-UI, and Redux Toolkit.

## 🚀 Features

- **Modern React 18** with TypeScript for type safety
- **Material-UI v5** for beautiful, responsive UI components
- **Redux Toolkit** for state management
- **React Router v6** for client-side routing
- **React Hook Form** with Yup validation
- **Axios** for API communication
- **Socket.io** for real-time updates
- **Responsive Design** that works on all devices
- **Dark/Light Theme** support
- **Authentication** with JWT tokens

## 📋 Prerequisites

- Node.js 16+ 
- npm or yarn

## 🛠️ Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd opaloka-frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm start
```

The application will be available at `http://localhost:3000`.

## 🏗️ Project Structure

```
src/
├── components/          # Reusable UI components
│   ├── Auth/           # Authentication components
│   └── Layout/         # Layout components (Header, Sidebar)
├── constants/          # Application constants
├── hooks/              # Custom React hooks
├── pages/              # Page components
│   ├── Auth/           # Authentication pages
│   ├── Dashboard/      # Dashboard page
│   ├── Vehicles/       # Vehicle management pages
│   ├── Repairs/        # Repair management pages
│   ├── Investors/      # Investor management pages
│   └── ...            # Other feature pages
├── services/           # API services
│   └── api/           # API client configuration
├── store/              # Redux store and slices
│   └── slices/        # Redux slices
├── theme/              # Material-UI theme configuration
├── types/              # TypeScript type definitions
├── utils/              # Utility functions
└── App.tsx            # Main application component
```

## 🎨 Design System

### Colors
- **Primary**: #1976d2 (Blue)
- **Secondary**: #dc004e (Pink)
- **Success**: #2e7d32 (Green)
- **Warning**: #ed6c02 (Orange)
- **Error**: #d32f2f (Red)

### Typography
- **Primary Font**: Inter
- **Font Sizes**: 12px, 14px, 16px, 18px, 20px, 24px, 32px, 48px

### Spacing
- **Base Unit**: 8px
- **Scale**: 8px, 16px, 24px, 32px, 48px, 64px, 96px

## 📱 Pages

### Authentication
- `/login` - User login
- `/register` - User registration
- `/forgot-password` - Password recovery
- `/reset-password` - Password reset

### Main Application
- `/dashboard` - Main dashboard with overview
- `/vehicles` - Vehicle management
- `/vehicles/:id` - Vehicle details
- `/repairs` - Repair management
- `/repairs/:id` - Repair details
- `/investors` - Investor management
- `/investors/:id` - Investor details
- `/investments` - Investment management
- `/sales` - Sales tracking
- `/documents` - Document management
- `/alerts` - Alert center
- `/notifications` - Notification center
- `/reports` - Reports and analytics
- `/settings` - Application settings

## 🔧 Development

### Available Scripts

- `npm start` - Start development server
- `npm build` - Build for production
- `npm test` - Run tests
- `npm lint` - Run ESLint
- `npm lint:fix` - Fix ESLint issues
- `npm format` - Format code with Prettier
- `npm type-check` - Run TypeScript type checking

### Code Standards

- **TypeScript**: Strict mode enabled
- **ESLint**: Airbnb config with custom rules
- **Prettier**: Consistent formatting
- **Husky**: Pre-commit hooks
- **Conventional Commits**: Standard commit messages

## 🌐 API Integration

The application integrates with the Opaloka backend API:

- **Base URL**: `http://localhost:8080` (development)
- **Authentication**: JWT tokens
- **Real-time**: WebSocket connections
- **File Upload**: AWS S3 integration

## 🚀 Deployment

### Environment Variables

Create a `.env` file in the root directory:

```env
REACT_APP_API_URL=https://api.opaloka.com
REACT_APP_WS_URL=wss://ws.opaloka.com
REACT_APP_S3_BUCKET=opaloka-uploads
REACT_APP_SENTRY_DSN=your-sentry-dsn
REACT_APP_GA_ID=your-ga-id
```

### Build for Production

```bash
npm run build
```

The build artifacts will be stored in the `build/` directory.

## 📊 Performance Targets

- **First Contentful Paint**: < 1.5s
- **Largest Contentful Paint**: < 2.5s
- **Cumulative Layout Shift**: < 0.1
- **First Input Delay**: < 100ms

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Run tests and linting
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For support and questions, please contact the development team.
