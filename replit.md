# StudyCalendar - Educational Calendar Application

## Overview

StudyCalendar is a modern web application designed for students, teachers, and parents to organize schedules, track academic events, and share important dates. The application provides a comprehensive calendar system with features for creating different types of events (school, work, tests, personal, leisure, family), managing connections between users, and sharing events with trusted contacts.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript for type safety and modern component patterns
- **Build Tool**: Vite for fast development and optimized production builds
- **Styling**: Tailwind CSS with shadcn/ui component library for consistent design system
- **State Management**: TanStack Query (React Query) for server state management and caching
- **Routing**: Wouter for lightweight client-side routing
- **Form Handling**: React Hook Form with Zod validation for type-safe form management

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules for modern JavaScript features
- **Database ORM**: Drizzle ORM for type-safe database operations
- **Session Management**: Express sessions with PostgreSQL storage
- **Authentication**: Replit OpenID Connect (OIDC) integration with Passport.js strategy

### Database Design
- **Primary Database**: PostgreSQL with connection pooling via Neon serverless
- **Schema Management**: Drizzle Kit for migrations and schema synchronization
- **Key Tables**:
  - `users`: User profiles with role-based access (student, teacher, parent)
  - `events`: Calendar events with categorization and metadata
  - `connections`: User-to-user relationships for sharing permissions
  - `event_shares`: Event sharing permissions between users
  - `sessions`: Secure session storage for authentication

### Authentication & Authorization
- **Provider**: Replit OIDC for secure authentication
- **Session Storage**: PostgreSQL-backed sessions with configurable TTL
- **Authorization Pattern**: Role-based access control with user relationship validation
- **Security Features**: CSRF protection, secure cookies, and environment-based configuration

### Event Management System
- **Event Types**: Categorized events (school, work, test, personal, leisure, family) with distinct styling
- **Sharing Mechanism**: User connections enable selective event sharing
- **Calendar Views**: Date range queries for efficient calendar rendering
- **Recurring Events**: Support for recurring event patterns

### Component Architecture
- **Design System**: shadcn/ui components with Radix UI primitives
- **Layout**: Responsive design with mobile-first approach
- **Modular Components**: Separated calendar, event, and connection management components
- **Theme System**: CSS custom properties for consistent theming

## External Dependencies

### Database Services
- **Neon Database**: Serverless PostgreSQL hosting with connection pooling
- **Connection Management**: `@neondatabase/serverless` for optimized database connections

### Authentication Services
- **Replit OIDC**: Primary authentication provider
- **OpenID Client**: Standards-compliant OIDC implementation

### Frontend Libraries
- **UI Framework**: React with TypeScript support
- **Component Library**: Radix UI primitives with shadcn/ui styling
- **State Management**: TanStack Query for server state
- **Form Management**: React Hook Form with Hookform Resolvers
- **Date Utilities**: date-fns for date manipulation and formatting
- **Styling**: Tailwind CSS with PostCSS processing

### Development Tools
- **Build System**: Vite with React plugin and error overlay
- **Type Checking**: TypeScript with strict configuration
- **Code Quality**: ESLint integration through Vite
- **Development Server**: Express with Vite middleware for hot module replacement

### Backend Dependencies
- **Web Framework**: Express.js with middleware support
- **ORM**: Drizzle ORM with Zod schema validation
- **Session Store**: connect-pg-simple for PostgreSQL session storage
- **Authentication**: Passport.js with OpenID Connect strategy
- **Utilities**: Memoization for OIDC configuration caching