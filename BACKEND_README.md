\# IMPRESSION — Backend



\\<p align="center">   \\<strong>Backend Architecture \& API Documentation\\</strong>   \\<br />   A secure backend infrastructure for project feedback, review management, and analytics. \\</p>



\\<p align="center">   \\<img src="\[https://img.shields.io/badge/Next.js-16-black?logo=next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js)" alt="Next.js" />   \\<img src="\[https://img.shields.io/badge/TypeScript-Strict-blue?logo=typescript](https://img.shields.io/badge/TypeScript-Strict-blue?logo=typescript)" alt="TypeScript" />   \\<img src="\[https://img.shields.io/badge/Firebase-Authentication-orange?logo=firebase](https://img.shields.io/badge/Firebase-Authentication-orange?logo=firebase)" alt="Firebase" />   \\<img src="\[https://img.shields.io/badge/Supabase-PostgreSQL-3FCF8E?logo=supabase](https://img.shields.io/badge/Supabase-PostgreSQL-3FCF8E?logo=supabase)" alt="Supabase" />   \\<img src="\[https://img.shields.io/badge/API-REST-informational](https://img.shields.io/badge/API-REST-informational)" alt="REST API" /> \\</p>



\---



\## 01. Overview



\*\*Impression\*\* is a project feedback and analytics platform designed to help developers collect structured feedback, manage review rounds, and understand how users interact with their projects.



This repository contains the backend implementation responsible for authentication, API operations, database management, authorization, review processing, and analytics.



\### Core Responsibilities



\- User authentication and identity verification.

\- Project creation and management.

\- Review round management.

\- Impression submission and moderation.

\- Reviewer session management.

\- Project analytics and dashboard summaries.

\- Public project information retrieval.



\---



\## 02. Technology Stack



| Technology                 | Purpose                                      |

| -------------------------- | -------------------------------------------- |

| Next.js 16                 | API routes and server-side application logic |

| TypeScript                 | Static typing and maintainable code          |

| Firebase Authentication    | User authentication                          |

| Firebase Admin SDK         | Server-side token verification               |

| Supabase PostgreSQL        | Relational database                          |

| Supabase JavaScript Client | Database operations                          |

| Zod                        | Request validation                           |



\---



\## 03. Backend Architecture



The backend follows a server-side API architecture.



```text

&#x20;             CLIENT APPLICATION

&#x20;                     |

&#x20;                     v

&#x20;              NEXT.JS API ROUTES

&#x20;                     |

&#x20;            +--------+--------+

&#x20;            |                 |

&#x20;            v                 v

&#x20;      AUTHENTICATION     VALIDATION

&#x20;            |                 |

&#x20;            v                 v

&#x20;      FIREBASE ADMIN     ZOD SCHEMAS

&#x20;            |                 |

&#x20;            +--------+--------+

&#x20;                     |

&#x20;                     v

&#x20;             AUTHORIZATION

&#x20;                     |

&#x20;                     v

&#x20;            SUPABASE ADMIN

&#x20;                     |

&#x20;                     v

&#x20;             POSTGRESQL DB

```



\### Request Lifecycle



1\. The client sends a request to the appropriate API endpoint.

2\. Protected endpoints verify the Firebase ID token.

3\. Request data is validated before database operations.

4\. Authorization checks ensure users can only access permitted resources.

5\. The backend performs the required database operation.

6\. A structured JSON response is returned to the client.



\---



\## 04. Project Structure



```text

src/

├── app/

│   └── api/

│       ├── auth/

│       │   ├── profile/

│       │   └── verify/

│       ├── dashboard/

│       │   └── summary/

│       ├── projects/

│       │   └── \[id]/

│       │       ├── analytics/

│       │       ├── reviews/

│       │       └── rounds/

│       ├── public/

│       │   └── projects/

│       ├── reviewer/

│       │   └── session/

│       └── reviews/

│           └── \[slug]/

│

├── backend/

│   ├── services/

│   │   └── url-inspection.service.ts

│   └── utils/

│       ├── reviewer-session.ts

│       └── verify-firebase-token.ts

│

└── lib/

&#x20;   ├── firebase/

&#x20;   │   ├── admin.ts

&#x20;   │   └── client.ts

&#x20;   └── supabase/

&#x20;       └── admin.ts

```



\---



\## 05. API Documentation



\### Authentication



| Method | Endpoint            | Description                       |

| ------ | ------------------- | --------------------------------- |

| POST   | `/api/auth/verify`  | Verifies a Firebase ID token      |

| POST   | `/api/auth/profile` | Creates or updates a user profile |



\### Dashboard



| Method | Endpoint                 | Description                             |

| ------ | ------------------------ | --------------------------------------- |

| GET    | `/api/dashboard/summary` | Retrieves dashboard summary information |



\### Projects



| Method | Endpoint             | Description                                 |

| ------ | -------------------- | ------------------------------------------- |

| GET    | `/api/projects`      | Retrieves the authenticated user's projects |

| POST   | `/api/projects`      | Creates a new project                       |

| GET    | `/api/projects/\[id]` | Retrieves a specific project                |

| PATCH  | `/api/projects/\[id]` | Updates a project                           |

| DELETE | `/api/projects/\[id]` | Deletes a project                           |



\### Project Analytics \& Reviews



| Method | Endpoint                                | Description                      |

| ------ | --------------------------------------- | -------------------------------- |

| GET    | `/api/projects/\[id]/analytics`          | Retrieves project analytics      |

| GET    | `/api/projects/\[id]/reviews`            | Retrieves project reviews        |

| PATCH  | `/api/projects/\[id]/reviews/\[reviewId]` | Updates review moderation status |

| DELETE | `/api/projects/\[id]/reviews/\[reviewId]` | Deletes a review                 |



\### Review Rounds



| Method | Endpoint                    | Description                     |

| ------ | --------------------------- | ------------------------------- |

| GET    | `/api/projects/\[id]/rounds` | Retrieves project review rounds |

| POST   | `/api/projects/\[id]/rounds` | Creates a new review round      |



\### Public \& Reviewer Operations



| Method | Endpoint                      | Description                                      |

| ------ | ----------------------------- | ------------------------------------------------ |

| GET    | `/api/public/projects/\[slug]` | Retrieves publicly available project information |

| POST   | `/api/reviewer/session`       | Creates a reviewer session                       |

| POST   | `/api/reviews/\[slug]`         | Submits an impression                            |



\---



\## 06. Database Design



Impression uses PostgreSQL through Supabase.



\### Core Tables



| Table             | Responsibility                                      |

| ----------------- | --------------------------------------------------- |

| `profiles`        | Stores user profile information                     |

| `projects`        | Stores registered projects and their configurations |

| `review\_rounds`   | Manages individual project review rounds            |

| `impressions`     | Stores submitted reviews and ratings                |

| `impression\_tags` | Stores tags associated with impressions             |



\### Database Relationships



```text

profiles

&#x20;  |

&#x20;  | 1:N

&#x20;  v

projects

&#x20;  |

&#x20;  | 1:N

&#x20;  v

review\_rounds

&#x20;  |

&#x20;  | 1:N

&#x20;  v

impressions

&#x20;  |

&#x20;  | 1:N

&#x20;  v

impression\_tags

```



The database uses foreign keys, unique constraints, check constraints, and Row Level Security (RLS).



\---



\## 07. Authentication \& Authorization



\### Authentication



Firebase Authentication provides the application's user identity system.



The Firebase Admin SDK verifies incoming ID tokens on the server.



Protected requests use the following authorization header:



```http

Authorization: Bearer <firebase-id-token>

```



\### Authorization



Authentication establishes \*\*who the user is\*\*.



Authorization determines \*\*what the user is allowed to access or modify\*\*.



The backend applies ownership checks to protected project resources and verifies access before performing sensitive operations.



\---



\## 08. Security Implementation



Security is enforced across authentication, request validation, database access, and reviewer operations.



| Security Measure     | Implementation                             |

| -------------------- | ------------------------------------------ |

| Token verification   | Firebase Admin SDK                         |

| Request validation   | Zod                                        |

| Resource protection  | Ownership and authorization checks         |

| Database security    | Supabase RLS and restricted database roles |

| Session protection   | HTTP-only reviewer cookies                 |

| Cookie integrity     | HMAC signing                               |

| Request size control | Review submission body limit               |

| Origin validation    | Reviewer session and submission endpoints  |

| Database operations  | Server-side Supabase admin client          |



\*\*Important:\*\* The Supabase admin client bypasses RLS. Therefore, backend authorization checks are essential and must remain in place.



\---



\## 09. Environment Configuration



Create a `.env.local` file in the project root and configure the required environment variables.



```env

\# Firebase Client Configuration

NEXT\_PUBLIC\_FIREBASE\_API\_KEY=

NEXT\_PUBLIC\_FIREBASE\_AUTH\_DOMAIN=

NEXT\_PUBLIC\_FIREBASE\_PROJECT\_ID=

NEXT\_PUBLIC\_FIREBASE\_APP\_ID=



\# Firebase Admin Configuration

FIREBASE\_SERVICE\_ACCOUNT\_BASE64=



\# Supabase Configuration

NEXT\_PUBLIC\_SUPABASE\_URL=

SUPABASE\_SECRET\_KEY=



\# Reviewer Session Security

REVIEWER\_SESSION\_SECRET=

```



\*\*Security Notice:\*\* Never commit `.env.local`, Firebase service account files, private keys, or database secrets to version control.



\---



\## 10. Local Development



\### Prerequisites



\- Node.js

\- npm

\- Firebase project with Authentication configured

\- Supabase project with the required database schema



\### Installation



```bash

npm install

```



\### Environment Setup



Configure the required environment variables in `.env.local`.



\### Start Development Server



```bash

npm run dev

```



The application will be available at:



```text

http://localhost:3000

```



\---



\## 11. Database \& Backend Functions



The backend uses PostgreSQL functions for selected operations that require database-level coordination.



These include:



\- `create\_next\_review\_round` — creates the next review round while coordinating access to the project record.

\- `submit\_impression\_with\_tags` — submits an impression and its associated tags as a transactional operation.



These operations help maintain database consistency when multiple related changes must succeed together.



\---



\## 12. Engineering Notes



\- Firebase Authentication is used for user identity.

\- Supabase PostgreSQL is the primary application database.

\- The Supabase admin client is restricted to server-side code.

\- Protected endpoints must enforce authentication and authorization.

\- Public endpoints must only expose information intended for public access.

\- API contracts should remain coordinated with the frontend implementation.



\---



\\<p align="center">

\&#x20; \\<strong>IMPRESSION\\</strong>

\&#x20; \\<br />

\&#x20; Project Feedback \& Analytics Platform

\\</p>



