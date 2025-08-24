# ExpenseTracker - Mobile-First Expense Management App

## Overview

ExpenseTracker is a Progressive Web Application (PWA) designed for mobile-first expense tracking. The application provides a simple, intuitive interface for users to log, categorize, and monitor their daily expenses. Built as a full-stack TypeScript application, it combines a React frontend with an Express.js backend, featuring both online and offline functionality through localStorage fallback.

The app emphasizes mobile usability with Material Design principles, touch-friendly interfaces, and responsive layouts. It includes features like monthly expense overviews, categorized expense tracking, and real-time expense management.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript, using Vite as the build tool and development server
- **UI Components**: Shadcn/ui component library built on Radix UI primitives with Tailwind CSS for styling
- **State Management**: TanStack React Query for server state management and caching
- **Routing**: Wouter for lightweight client-side routing
- **Form Handling**: React Hook Form with Zod validation for type-safe form management
- **Styling**: Tailwind CSS with custom CSS variables for theming, Material Icons for iconography
- **PWA Features**: Configured as a Progressive Web App with service worker support and offline capabilities

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules
- **API Design**: RESTful API with JSON endpoints for expense CRUD operations
- **Error Handling**: Centralized error middleware with structured error responses
- **Development**: Hot-reload development server with Vite integration for full-stack development

### Data Storage Solutions
- **Primary Database**: PostgreSQL configured through Drizzle ORM with Neon serverless database
- **Schema Management**: Drizzle Kit for database migrations and schema synchronization
- **Offline Storage**: localStorage fallback for offline-first functionality
- **Data Models**: Expenses table with fields for amount, category, description, date, and timestamps

### Authentication and Authorization
Currently operates without authentication - designed as a personal expense tracker with local data storage. The architecture supports future authentication integration through the existing session middleware setup.

### Design Patterns
- **Component Architecture**: Modular React components with clear separation of UI and business logic
- **Data Layer**: Repository pattern implementation with IStorage interface for flexible storage backends
- **Form Validation**: Schema-first validation using Zod for both client and server-side validation
- **Error Boundaries**: Graceful error handling with user-friendly error messages and toast notifications
- **Responsive Design**: Mobile-first approach with progressive enhancement for desktop

### Key Features
- **Expense Management**: Create, view, and delete expenses with category-based organization
- **Data Visualization**: Monthly and weekly expense summaries with transaction counts
- **Category System**: Predefined categories (food, transport, shopping, entertainment, other) with visual icons
- **Offline Support**: Local storage fallback ensures functionality without internet connectivity
- **Real-time Updates**: Optimistic updates with React Query for smooth user experience

## External Dependencies

### Core Framework Dependencies
- **React Ecosystem**: React 18, React DOM, React Hook Form for form management
- **Build Tools**: Vite for development and build processes, esbuild for server bundling
- **TypeScript**: Full TypeScript support across client and server

### UI and Styling
- **Component Library**: Radix UI primitives for accessible components
- **Styling**: Tailwind CSS for utility-first styling, class-variance-authority for component variants
- **Icons**: Material Icons for consistent iconography
- **Fonts**: Google Fonts (Roboto) for typography

### Data and State Management
- **Database**: PostgreSQL with Neon serverless database hosting
- **ORM**: Drizzle ORM for type-safe database operations
- **State Management**: TanStack React Query for server state and caching
- **Validation**: Zod for schema validation and drizzle-zod for ORM integration

### Development and Deployment
- **Development**: Replit environment with custom Vite plugins for development experience
- **Session Management**: Connect-pg-simple for PostgreSQL session storage (configured but not actively used)
- **Date Handling**: date-fns for date manipulation and formatting
- **Utilities**: clsx and tailwind-merge for conditional styling, nanoid for ID generation

### External Services
- **Database Hosting**: Neon serverless PostgreSQL for production data storage
- **Development Platform**: Replit for development and deployment environment
- **CDN Services**: Google Fonts and Google Material Icons for web font and icon delivery

The application is designed to gracefully handle service unavailability by falling back to localStorage for core functionality, ensuring users can continue tracking expenses even when external services are unreachable.