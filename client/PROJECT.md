# HellFire / ShieldSense - Project Overview

## 📖 Project Overview
Based on the codebase, this project (currently named "ShieldSense" in the UI) is an AI-powered cybersecurity investigation platform. The application is designed to act as a "calm second opinion" for users by allowing them to check suspicious links, files, and emails. It aims to use ML threat detection and AI reasoning to build an evidence-backed assessment (providing a verdict, confidence score, and plain-language explanation) rather than just a binary safe/unsafe warning. 

Currently, the project is a monorepo containing a highly polished frontend landing page/prototype, while the backend and database schemas are still in their initial scaffolding stages.

## 🛠️ Tech Stack
This project uses a modern, strictly typed monorepo setup with `pnpm` workspaces:
- **Environment**: Node.js 24, TypeScript 5.9
- **Frontend (`@workspace/shieldsense`)**: React 19, Vite, TailwindCSS (v4), Wouter (routing), Radix UI (accessible components), Framer Motion (animations), Recharts, React Hook Form, Zod.
- **Backend API (`@workspace/api-server`)**: Express 5, Pino (logging), built with esbuild.
- **Database (`@workspace/db`)**: PostgreSQL accessed via Drizzle ORM.
- **API Spec & Codegen**: OpenAPI 3.1 (`lib/api-spec`), with Orval used to automatically generate React Query hooks (`@workspace/api-client-react`) and Zod validation schemas (`@workspace/api-zod`).

## 📁 Folder Structure
- **`/artifacts/shieldsense`**: Main frontend web application. Contains the React code, Tailwind config, and UI components.
- **`/artifacts/mockup-sandbox`**: A secondary Vite frontend workspace, likely used for UI prototyping or isolated component testing.
- **`/artifacts/api-server`**: The Express 5 backend server that will handle API requests.
- **`/lib/db`**: Database configuration and schema definitions using Drizzle ORM.
- **`/lib/api-spec`**: The single source of truth for the API contract (`openapi.yaml`).
- **`/lib/api-zod`**: Auto-generated Zod schemas from the OpenAPI spec.
- **`/lib/api-client-react`**: Auto-generated React Query hooks for the frontend to consume the API.

## 🏗️ Current Implementation Status
- **Frontend (ShieldSense Landing/App UI)**: Fully built landing page. `App.tsx` contains a highly styled, interactive UI showcasing the product's value proposition, a "Preview" section where users can toggle between checking a Link, Email, or File, and a mock investigation report UI showing confidence scores and signal maps. 
- **Backend API**: Scaffolding is complete. The Express server is set up with basic middleware (CORS, Pino logging), but currently only a health check route (`/healthz`) is defined in the OpenAPI spec.
- **Database**: The Drizzle connection is configured in `lib/db/src/index.ts`, but the actual database schema (`lib/db/src/schema/index.ts`) is currently empty/stubbed. No tables exist yet.
- **Detection Engine**: Not yet implemented. The frontend UI simulates the detection (e.g., "Confidence: 78/100", "Domain age is unusual"), but there is no actual backend logic processing these files/links yet.

## 🧩 Components Inventory (Frontend)
The frontend heavily utilizes **Radix UI** primitives combined with **TailwindCSS** for a custom design system. Key components listed in the dependencies and used in `App.tsx`:
- `Logo`, `Button`, `StatusBadge`: Custom UI components built in `App.tsx`.
- `Accordion`, `Dialog`, `DropdownMenu`, `Popover`, `Tabs`, `Toast`, etc.: Radix UI components (found in `package.json`).
- `ErrorBoundary`: Custom error boundary component.

## 🗺️ Routing
- **Frontend (`wouter`)**: Currently, there is only a single main route (`/`) which renders the `Home` component (the landing page and mock UI dashboard). There is also a `NotFound` fallback route.
- **Backend**: Only `/api/healthz` is currently defined and scaffolded via the OpenAPI spec.

## 🎨 Styling Approach
- Uses **TailwindCSS** with a custom color palette defined using arbitrary values (e.g., `#172733` for dark backgrounds, `#24b89e` for teal accents, `#f6f1e7` for light backgrounds).
- Extensive use of CSS grid/flexbox, with intricate UI details like `noise` textures, animated scan lines, and glassmorphism (backdrop-blur).
- Icons are provided by **Lucide React**.

## 🔐 Environment Variables & Config
- **`DATABASE_URL`**: Required for the `@workspace/db` package to connect to PostgreSQL.
- **`NODE_ENV`**: Used by the API server to determine the environment (development vs production).

## 📦 Dependencies
- Key monorepo links: The frontend depends on `@workspace/api-client-react` for data fetching. The backend depends on `@workspace/api-zod` and `@workspace/db`.
- API Codegen tools: `orval` is used to sync the frontend and backend with the OpenAPI spec.

## ⚠️ Gaps and Missing Pieces
- **Backend Logic**: The core product (the ML threat detection / AI reasoning engine) is entirely missing. It needs to be built.
- **Database Schema**: No tables are defined yet to store users, scan history, or team configurations.
- **API Endpoints**: The OpenAPI spec needs endpoints for submitting links/files/emails for analysis and retrieving the results.
- **Authentication**: The UI mentions "Sign in" and "Team workspaces", but there is no authentication system implemented yet.

## 🚀 How to Run the Project
Based on the `replit.md` and `package.json` scripts:
1. Ensure you have `pnpm` installed and a PostgreSQL database running.
2. Set the `DATABASE_URL` environment variable.
3. Install dependencies: `pnpm install`
4. Run the API Server: `pnpm --filter @workspace/api-server run dev` (runs on port 5000)
5. Run the Frontend: `pnpm --filter @workspace/shieldsense run dev`
6. To update API contracts after modifying `openapi.yaml`: `pnpm --filter @workspace/api-spec run codegen`
7. To push DB schema changes: `pnpm --filter @workspace/db run push`
