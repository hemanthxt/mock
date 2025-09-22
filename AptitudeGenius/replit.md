# AI Aptitude Mentor - Smart Preparation System

## Overview

AI Aptitude Mentor is a full-stack web application designed to help users prepare for aptitude tests through personalized, AI-powered question generation and performance tracking. The system adapts to user performance by generating questions tailored to their skill level and tracking progress across different topics and categories. Built with modern web technologies, it provides real-time feedback, detailed analytics, and an intuitive user interface for effective learning.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Full-Stack Architecture
The application follows a monolithic full-stack architecture with clear separation between client and server code. The frontend is built with React and TypeScript, while the backend uses Express.js with Node.js. Both share common TypeScript schemas for type safety across the entire application.

### Frontend Architecture
- **Framework**: React 18 with TypeScript for type safety and modern component patterns
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack Query (React Query) for server state management and caching
- **UI Framework**: Radix UI components with shadcn/ui design system
- **Styling**: Tailwind CSS with CSS custom properties for theming
- **Build Tool**: Vite for fast development and optimized production builds

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules
- **API Design**: RESTful API with JSON responses
- **Request Handling**: Express middleware for parsing, logging, and error handling
- **Storage Pattern**: Repository pattern with in-memory storage for development

### Database Design
The application uses Drizzle ORM with PostgreSQL for production:
- **Users Table**: Stores user credentials, scores, and streak information
- **Questions Table**: Stores question data with categories, topics, difficulty levels, and AI generation flags
- **User Progress Table**: Tracks accuracy, timing, and performance metrics per topic
- **User Sessions Table**: Records individual question attempts with detailed metrics
- **Mock Tests Table**: Stores practice test results and performance data

### AI Integration
- **OpenAI Integration**: Uses GPT-5 for dynamic question generation
- **Adaptive Learning**: Questions are generated based on user performance data
- **Smart Features**: Hint generation, solution explanations, and difficulty adjustment
- **Context Awareness**: AI considers user's accuracy and timing for personalized content

### Component Architecture
- **Atomic Design**: Components are organized hierarchically from basic UI elements to complex features
- **Reusable UI**: shadcn/ui components provide consistent design patterns
- **Custom Hooks**: Timer functionality and mobile detection for enhanced UX
- **Performance Tracking**: Real-time analytics and progress visualization

### Development Workflow
- **Hot Module Replacement**: Vite provides instant feedback during development
- **Type Safety**: Shared schemas ensure consistency between frontend and backend
- **Build Process**: Separate builds for client (Vite) and server (esbuild)
- **Development Server**: Integrated development server with proxy support

## External Dependencies

### Core Framework Dependencies
- **React Ecosystem**: React 18, React DOM, and React Router (Wouter)
- **Node.js Backend**: Express.js for server framework
- **TypeScript**: Full TypeScript support across the entire stack

### Database and ORM
- **Drizzle ORM**: Type-safe database operations with PostgreSQL support
- **Neon Database**: Serverless PostgreSQL database (@neondatabase/serverless)
- **Database Migrations**: Drizzle Kit for schema management

### UI and Styling
- **Radix UI**: Comprehensive set of accessible, unstyled UI components
- **Tailwind CSS**: Utility-first CSS framework with PostCSS processing
- **Lucide React**: Modern icon library for consistent iconography

### State Management and Data Fetching
- **TanStack Query**: Powerful data synchronization and caching library
- **React Hook Form**: Performant form handling with validation

### AI and External Services
- **OpenAI API**: GPT-5 integration for intelligent question generation and hints
- **Date-fns**: Date manipulation and formatting utilities

### Development and Build Tools
- **Vite**: Fast build tool with hot module replacement
- **esbuild**: Fast JavaScript bundler for server-side code
- **PostCSS**: CSS processing with Autoprefixer
- **TypeScript Compiler**: Type checking and compilation

### Utility Libraries
- **Class Variance Authority**: Type-safe CSS class composition
- **clsx**: Conditional className utility
- **nanoid**: Unique ID generation
- **zod**: Runtime type validation and schema definition