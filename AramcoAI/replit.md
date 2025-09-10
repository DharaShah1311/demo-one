# AI-Powered Business Intelligence Dashboard

## Overview

This project is an AI-powered business intelligence dashboard designed for enterprise clients, specifically Saudi Aramco. The application combines modern web technologies with artificial intelligence to create a conversational interface that democratizes access to business data. The system serves as a digital assistant allowing non-technical staff to query complex business metrics using plain English, reducing dependency on IT teams and accelerating decision-making processes.

The application features real-time business metrics visualization, regional performance tracking, production data analysis, and an intelligent chat interface powered by OpenAI's GPT-5 model. It provides comprehensive insights across multiple business domains including sales, operations, finance, and human resources.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript for type safety and modern development practices
- **Styling**: Tailwind CSS with shadcn/ui component library providing consistent, accessible UI components
- **State Management**: TanStack Query (React Query) for efficient server state management and data fetching with automatic caching and synchronization
- **Routing**: Wouter for lightweight client-side routing with minimal bundle overhead
- **Build Tool**: Vite for fast development builds and optimized production bundles
- **UI Components**: Comprehensive component library using Radix UI primitives for accessibility and consistent user experience

### Backend Architecture
- **Runtime**: Node.js with Express.js providing RESTful API endpoints
- **Database Integration**: Drizzle ORM with PostgreSQL for type-safe database operations and schema management
- **AI Integration**: OpenAI GPT-5 for natural language processing, query interpretation, and intelligent response generation
- **Storage Pattern**: Repository pattern with in-memory fallback for development, supporting both database and mock data scenarios
- **Session Management**: Built-in session handling for maintaining conversation context across multiple queries

### Data Layer Design
The application implements a comprehensive database schema supporting multiple business domains:
- **Business Metrics**: Revenue, production efficiency, and workforce analytics with time-series support
- **Regional Performance**: Geographic performance tracking with growth rates and comparative analysis
- **Production Data**: Time-series production metrics, facility-specific data, and capacity utilization
- **Chat System**: Conversational interface with session management and message history
- **AI Responses**: Query classification, structured response storage, and confidence scoring

### API Structure
RESTful endpoints organized by business domain with consistent response patterns:
- `/api/metrics` - Business metrics aggregation with filtering capabilities
- `/api/metrics/:type` - Type-specific metrics for focused analysis
- `/api/regional-performance` - Geographic performance data with growth indicators
- `/api/production` - Production data with date range filtering and facility breakdown
- `/api/chat` - Conversational AI interface supporting natural language queries

### AI Integration Pattern
The system implements a sophisticated AI service that:
- Maintains Saudi Aramco-specific business context and current operational metrics
- Classifies user queries into business categories (sales, operations, finance, hr) for targeted responses
- Generates structured responses with confidence scoring and data validation
- Provides contextual insights with specific metrics, percentages, and actionable recommendations
- Supports chart data generation for visual representation of query results

### Development and Build Configuration
- **TypeScript Configuration**: Strict type checking with path aliases for clean imports
- **Vite Configuration**: Optimized for both development and production with proper asset handling
- **PostCSS Integration**: Tailwind CSS processing with autoprefixer for cross-browser compatibility
- **Component Architecture**: Modular design with reusable components and consistent prop interfaces

## External Dependencies

### Database Services
- **Neon Database**: PostgreSQL hosting with serverless architecture via `@neondatabase/serverless`
- **Drizzle ORM**: Type-safe database operations with schema validation and migration support

### AI and Language Models
- **OpenAI API**: GPT-5 integration for natural language processing and response generation
- **Natural Language Understanding**: Query classification and intent recognition for business intelligence

### Frontend Libraries
- **Radix UI**: Comprehensive component primitives for accessible user interface elements
- **Recharts**: Data visualization library for charts, graphs, and interactive displays
- **React Hook Form**: Form state management with validation and error handling
- **Date-fns**: Date manipulation and formatting utilities

### Development Tools
- **Vite**: Modern build tool with hot module replacement and optimized bundling
- **ESBuild**: Fast JavaScript bundling for production builds
- **TypeScript**: Static type checking and enhanced developer experience
- **Tailwind CSS**: Utility-first CSS framework for consistent styling

### Session and State Management
- **TanStack Query**: Server state management with caching, synchronization, and background updates
- **Connect-pg-simple**: PostgreSQL session store for maintaining user sessions
- **React Query**: Data fetching and caching with automatic background refresh