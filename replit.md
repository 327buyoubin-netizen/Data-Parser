# 급상승 모델 레이더 (Rising Model Radar)

## Overview

A Korean automotive sales trend analysis dashboard that tracks and displays "rising models" - vehicles showing significant month-over-month sales increases. The application aggregates car sales data (inspired by Danawa auto sales statistics) and calculates composite scores to identify trending vehicles in both domestic (Korean brands) and import markets.

Key features:
- Real-time radar dashboard showing top 20 rising car models
- Filtering by nation (domestic/import), month, and minimum sales threshold
- Composite scoring algorithm combining sales growth, percentage change, and rank movement
- Light/dark theme support
- Mobile-responsive design

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter (lightweight React router)
- **State Management**: TanStack Query (React Query) for server state
- **Styling**: Tailwind CSS with CSS custom properties for theming
- **UI Components**: shadcn/ui component library (Radix UI primitives)
- **Build Tool**: Vite with React plugin

**Design Pattern**: Component-based architecture with a single dashboard page. Uses custom hooks (`useTheme`, `useMobile`) for cross-cutting concerns. Query keys follow URL path pattern (`/api/radar/:nation/:month`) for automatic cache management.

### Backend Architecture
- **Runtime**: Node.js with Express.js
- **Language**: TypeScript (ESM modules)
- **API Style**: RESTful with path parameters
- **Build**: esbuild for production bundling

**API Endpoints**:
- `GET /api/radar/months` - Returns available data months
- `GET /api/radar/:nation/:month` - Returns filtered radar data (nation: "domestic" | "export")

### Data Layer
- **Schema Definition**: Drizzle ORM with Zod validation
- **Database**: PostgreSQL (configured via `DATABASE_URL` environment variable)
- **Current Storage**: In-memory sample data generator (placeholder until real data integration)

**Data Model**: `RadarModel` contains sales metrics, month-over-month changes, rank changes, and composite scores. Scoring combines absolute sales change, percentage change, and rank improvement.

### Shared Code
- **Location**: `/shared` directory
- **Purpose**: Schema definitions and TypeScript types shared between client and server
- **Validation**: Zod schemas for runtime type checking

## External Dependencies

### Database
- **PostgreSQL**: Primary database (requires `DATABASE_URL` environment variable)
- **Drizzle ORM**: Type-safe database toolkit
- **drizzle-kit**: Schema migration tool (`db:push` command)

### UI Framework
- **Radix UI**: Complete set of accessible, unstyled primitives
- **shadcn/ui**: Pre-configured component library using Radix
- **Tailwind CSS**: Utility-first CSS framework
- **Lucide React**: Icon library

### Data & State
- **TanStack Query**: Async state management and caching
- **Zod**: Schema validation for API inputs/outputs
- **date-fns**: Date manipulation utilities

### Build & Development
- **Vite**: Frontend build tool with HMR
- **esbuild**: Server bundling for production
- **tsx**: TypeScript execution for development

### Replit-Specific
- **@replit/vite-plugin-runtime-error-modal**: Error overlay
- **@replit/vite-plugin-cartographer**: Development tooling
- **@replit/vite-plugin-dev-banner**: Development banner

### Netlify Deployment
- **Configuration**: `netlify.toml` at project root
- **Build Command**: `npx vite build`
- **Publish Directory**: `dist/public`
- **Functions**: `netlify/functions/`
- **Serverless Function**: `netlify/functions/radar.ts` - handles API requests

**Deployment Steps**:
1. Connect GitHub repository to Netlify
2. Netlify auto-detects `netlify.toml` configuration
3. Build runs `npx vite build` to create static frontend
4. API requests (`/api/*`) are redirected to Netlify Functions

**API Redirects**:
- `/api/radar/*` → `/.netlify/functions/radar/:splat` (radar API function)
- `/*` → `/index.html` (SPA fallback for client-side routing)

**Functions Bundling**:
- TypeScript functions are bundled with esbuild (`node_bundler = "esbuild"`)

### Future Integration (Planned)
- **Danawa Auto API**: External data source for Korean car sales statistics
  - Domestic: `https://auto.danawa.com/auto/?Month=YYYY-MM-00&Nation=domestic&Tab=Model&Work=record`
  - Import: `https://auto.danawa.com/auto/?Month=YYYY-MM-00&Nation=export&Tab=Model&Work=record`
  - Note: Data scraping should focus on derived metrics (scores, rankings) rather than raw data redistribution