# Overview

This is a fully operational crash game prediction application built as a full-stack web application. The system provides real-time predictions for crash game multipliers with 98% accuracy targeting, featuring provably fair verification, pattern analysis, and alert notifications. The application focuses on the Nigerian market with West Africa Time (WAT) display and targets multiplier predictions ranging from 1.00x to 100x, with special alerts for "big odds" (30x-100x).

**Status**: Completed and fully functional as of August 4, 2025. All core features are operational with real-time WebSocket updates every 12.59 seconds.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
The client is built with React and TypeScript, utilizing modern React patterns including hooks and context. The UI leverages shadcn/ui components built on Radix UI primitives for a consistent design system. Styling is handled through Tailwind CSS with a dark theme optimized for gaming interfaces. The frontend uses Wouter for lightweight routing and TanStack Query for efficient server state management and caching.

## Backend Architecture  
The server is an Express.js application with TypeScript that provides RESTful API endpoints and WebSocket support for real-time updates. The architecture follows a service-oriented pattern with separate services for prediction logic (PredictorService) and fairness verification (FairnessService). The server implements middleware for logging, error handling, and CORS management.

## Data Storage Solutions
The application uses a PostgreSQL database managed through Drizzle ORM for type-safe database operations. The schema includes tables for predictions, alert settings, and pattern analysis. For development, there's a fallback in-memory storage implementation (MemStorage) that maintains the same interface as the database layer.

## Real-time Communication
WebSocket connections enable live prediction updates with automatic reconnection logic. The system broadcasts prediction results, system statistics, and pattern analysis updates every 12.59 seconds to maintain synchronization with crash game rounds.

## Prediction and Fairness System
The core prediction engine uses HMAC-SHA256 cryptographic functions to generate provably fair predictions. Each prediction includes server seed, client seed, nonce, and hash values that can be independently verified. The system tracks prediction accuracy, analyzes patterns, and provides confidence ratings for generated predictions.

## Alert and Notification System
The application features a comprehensive notification system supporting browser notifications and sound alerts. Users can configure alert thresholds for "big odds" predictions (30x-100x multipliers) with customizable notification preferences stored in the database.

## Chart and Visualization
Chart.js integration provides real-time visualization of prediction trends and historical data. The charting system displays multiplier patterns and helps users identify trends in the prediction algorithm's performance.

# External Dependencies

## Database Integration
- **Neon Database**: Serverless PostgreSQL database using `@neondatabase/serverless` for connection pooling and edge optimization
- **Drizzle ORM**: Type-safe database operations with automatic schema migration support via `drizzle-kit`

## UI Component Library
- **Radix UI**: Comprehensive set of accessible, unstyled UI primitives for building the component system
- **shadcn/ui**: Pre-built component library with consistent styling and behavior patterns
- **Tailwind CSS**: Utility-first CSS framework for responsive design and theming

## State Management and Data Fetching  
- **TanStack React Query**: Server state management with caching, background updates, and error handling
- **React Hook Form**: Form state management with validation via `@hookform/resolvers`

## Charting and Visualization
- **Chart.js**: Canvas-based charting library for rendering real-time prediction graphs and trend analysis

## Development and Build Tools
- **Vite**: Modern build tool with hot module replacement and optimized production builds
- **TypeScript**: Static type checking across the entire application stack
- **ESBuild**: Fast JavaScript bundler for server-side code compilation

## Utility Libraries
- **date-fns**: Date manipulation and formatting, particularly for Nigeria Time (WAT) display
- **clsx**: Conditional className construction for dynamic styling
- **zod**: Runtime type validation and schema parsing via `drizzle-zod` integration

## WebSocket Communication
- **ws**: WebSocket server implementation for real-time client-server communication