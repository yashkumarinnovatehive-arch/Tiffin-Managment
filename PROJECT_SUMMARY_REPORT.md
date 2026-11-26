# Tiffin Service Management System (Reservo)
## Comprehensive Project Summary Report (Sections 5.1 – 5.8)

---

## 5.1 Context & Problem Statement

### 5.1.1 Industry Background & Context
In corporate workspaces, IT parks, and multi-tenant commercial centers, providing nutritious, hygienic, and punctual meals is essential to maintaining employee wellness and daily productivity. Organizations frequently partner with local commercial kitchens, mess operators, and independent tiffin service vendors to deliver breakfast, lunch, and dinner to on-site personnel.

### 5.1.2 The Problem Statement
Despite high daily volume, conventional corporate meal and tiffin service operations remain heavily fragmented and manual, creating significant operational challenges:

1. **Severe Food Wastage & Stockouts:** Commercial kitchens prepare meals based on rough assumptions. When employees skip meals, work remotely, or go on leave without notice, large quantities of prepared food are wasted. Conversely, unexpected employee surges result in meal shortages.
2. **Unorganized, Error-Prone Communication:** Meal bookings, last-minute cancellations, and dietary customizations are traditionally communicated over unstructured phone calls, paper slips, or WhatsApp chats. This leads to misplaced orders, missed deliveries, and zero audit trails.
3. **Lack of Menu Transparency & Variety:** Employees frequently experience menu fatigue due to a lack of visibility into upcoming daily menus, ingredients, pricing, or alternative approved vendors within their office park.
4. **Subscription Tracking & Billing Discrepancies:** Tracking monthly subscriptions, meal pauses, rollover credits, and cancellations across dozens or hundreds of employees using manual spreadsheets causes persistent reconciliation conflicts between office admins and vendors.
5. **Absence of Centralized Administrative Governance:** Facility managers and HR administrators lack real-time visibility into vendor performance, food quality ratings, delivery statuses, and daily office-wide meal consumption statistics.

**Reservo (TiffinBox)** was developed as an end-to-end, multi-tenant MERN-stack platform to eliminate these operational bottlenecks through centralized digital workflows.

---

## 5.2 Objectives

### 5.2.1 Primary Objectives
- **End-to-End Workflow Digitalization:** Digitize the entire corporate meal lifecycle—from vendor onboarding and daily menu publication to employee subscription, daily ordering, and delivery confirmation.
- **Predictive Headcount & Food Waste Elimination:** Provide an automated, real-time daily headcount aggregation system that calculates exact counts of confirmed vs. cancelled meals per office and meal session prior to kitchen preparation deadlines.
- **Multi-Tenant Role-Based Architecture:** Deliver purpose-built, secure interfaces tailored to three key stakeholder roles: **Employees**, **Food Vendors**, and **System Administrators**.

### 5.2.2 Secondary & Operational Objectives
- **Dynamic Daily Menu Publishing:** Empower vendors to manage and schedule menus (Breakfast, Lunch, Dinner) with real-time pricing and item listings.
- **Flexible Subscription Lifecycle Management:** Enable employees to browse approved caterers, subscribe to customized meal plans, specify dietary preferences, and manage subscription states (Active, Paused, Cancelled).
- **Vendor Vetting & Quality Assurance:** Enforce an administrative approval gateway so only certified, verified vendors can display menus and fulfill corporate orders.
- **Zero-Friction Deployment & Demonstration:** Incorporate resilient hybrid database connectivity (local MongoDB with transparent fallback to embedded in-memory MongoDB) and seeders for instant demonstration without configuration hurdles.
- **Data-Driven Operational Analytics:** Deliver actionable insights, meal distribution metrics, and monthly revenue trends for administrators and kitchen operators.

---

## 5.3 Functional & Non-Functional Requirements

### 5.3.1 Functional Requirements (FR)

| Requirement ID | Module | Functional Description |
| :--- | :--- | :--- |
| **FR-01** | **Authentication & Session** | User registration and login utilizing bcrypt password hashing and stateless JSON Web Tokens (JWT) embedded with user ID and role claims. |
| **FR-02** | **Role-Based Access Control** | Enforce client-side route guards and server-side authorization middleware restricting access according to user role (`Employee`, `Vendor`, `Admin`). |
| **FR-03** | **Office Branch Directory** | Public listing of company branches during onboarding; complete administrative CRUD controls to link employees to physical office locations. |
| **FR-04** | **Vendor Registration & Verification** | Automatic vendor business profile creation upon sign-up; pending approval workflow ensuring unvetted vendors remain invisible to customers until approved. |
| **FR-05** | **Daily Menu Management** | Vendor capability to publish, update, and manage daily menus categorized by meal type (`Breakfast`, `Lunch`, `Dinner`), items list, and price. |
| **FR-06** | **Subscription Management** | Employee capability to purchase subscriptions with custom start/end date ranges and preferences; validation preventing redundant overlapping active subscriptions. |
| **FR-07** | **Direct & Daily Ordering** | Individual meal order placement with dual-state tracking: operational lifecycle (`Pending` -> `Confirmed` -> `Preparing` -> `Ready` -> `Delivered` / `Cancelled`) and logistical dispatch (`Pending` -> `In Transit` -> `Delivered`). |
| **FR-08** | **Daily Headcount Calculation** | Automated upsert calculation of `totalEmployees`, `confirmedMeals`, `cancelledMeals`, and `finalCount` constrained uniquely per office, vendor, date, and meal type. |
| **FR-09** | **In-App Notification Engine** | System-driven notification generation for critical milestones (new subscriptions, order stage changes, admin decisions) with read/unread tracking. |
| **FR-10** | **Analytical Reporting** | Real-time aggregation of today's meal consumption by type, total active subscribers, and monthly daily revenue distributions. |

### 5.3.2 Non-Functional Requirements (NFR)

- **Security & Data Privacy:**
  - Password salting and hashing utilizing `bcryptjs` with 12 salt rounds.
  - Sensitive password hashes excluded by default from query results (`select: false` and schema `.toJSON()` overrides).
  - Centralized Axios interceptors attaching Bearer JWT tokens and clearing sessions on HTTP 401 Unauthorized errors.
- **Resilience & Fault Tolerance:**
  - Hybrid database connectivity: When primary MongoDB is unreachable, the system automatically spins up an embedded `mongodb-memory-server` and triggers database seeders.
  - Express global error-handling middleware preventing process termination during runtime exceptions.
- **Performance & Scalability:**
  - Compound indices across high-traffic query filters (e.g., `{ officeId: 1, vendorId: 1, date: 1, mealType: 1 }`).
  - Server-side query pagination (`page`, `limit`, `skip`) implemented across users, orders, and vendors to ensure low latency.
  - Optimized production bundle with Vite 5 code-splitting and asset compression.
- **Usability & Responsiveness:**
  - Modern responsive UI designed with Tailwind CSS, supporting mobile, tablet, and desktop viewports.
  - Interactive toast notifications via `react-hot-toast` and accessible modal dialogues for destructive operations.

---

## 5.4 System Modules / Features

```
┌────────────────────────────────────────────────────────────────────────┐
│                   TIFFIN SERVICE MANAGEMENT SYSTEM                     │
├───────────────────┬──────────────────────┬─────────────────────────────┤
│  EMPLOYEE PORTAL  │    VENDOR PORTAL     │       ADMIN PORTAL          │
├───────────────────┼──────────────────────┼─────────────────────────────┤
│ • Browse Vendors  │ • Kitchen Dashboard  │ • User Governance & Status  │
│ • View Daily Menus│ • Menu CRUD & Price  │ • Vendor Approval Gateway   │
│ • Meal Subscriptions│ • Live Order Pipeline│ • Office Branch Management │
│ • Place Meal Orders│ • Headcount Prep List│ • System-Wide Subscriptions │
│ • Track Logistics │ • Subscriber List    │ • System-Wide Orders        │
│ • Headcount Opt-In│ • Revenue & Reports  │ • Revenue & Meal Analytics  │
│ • Profile & Office│ • Profile & Details  │ • System Notifications      │
└───────────────────┴──────────────────────┴─────────────────────────────┘
```

### 5.4.1 Employee Portal
- **Dashboard:** Unified dashboard displaying active subscription details, expiration countdown, today's published menus, and recent order history.
- **Menu Catalog (`Menu.jsx`):** Filter daily meals by calendar date and meal session, inspect item contents, and review prices.
- **Vendor Directory (`Vendors.jsx`):** Directory of admin-approved caterers displaying culinary specialties, office service areas, and ratings.
- **Subscription Hub (`Subscription.jsx`):** Create and manage meal plans (Breakfast, Lunch, Dinner, or Combos), specify dietary instructions, and review validity periods.
- **Order Tracking (`Orders.jsx`):** Historical order log with status badges (`Pending`, `Preparing`, `In Transit`, `Delivered`).
- **Headcount Form (`Headcount.jsx`):** Register daily attendance and meal attendance per meal session.
- **User Profile (`Profile.jsx`):** Manage contact numbers, residential address, profile avatar, and linked corporate office.

### 5.4.2 Vendor Portal
- **Kitchen Dashboard:** Overview of active subscriber counts, today's pending orders, and kitchen preparation tallies.
- **Order Pipeline (`VendorOrders.jsx`):** Real-time list of office meal orders with one-click transitions for operational and delivery statuses.
- **Menu Management (`VendorMenus.jsx`):** Calendar-based menu creation interface allowing vendors to specify dishes, dietary types, pricing, and availability.
- **Kitchen Headcount Summary (`VendorHeadcount.jsx`):** Aggregated meal requirements categorized by corporate office and meal type.
- **Subscriber Directory (`VendorSubscriptions.jsx`):** Directory of all current and historical corporate subscribers.
- **Vendor Analytics (`VendorReports.jsx`):** Financial summary reports of order fulfillment, revenue, and customer volume.

### 5.4.3 Admin Portal
- **Executive Overview (`Dashboard.jsx`):** Key metrics including Total Employees, Total Approved Vendors, Pending Approvals, Active Subscriptions, Today's Orders, and Registered Offices.
- **User Governance (`AdminUsers.jsx`):** Central directory to search users, inspect profiles, activate/deactivate accounts, and delete inactive users.
- **Vendor Verification (`AdminVendors.jsx`):** Review pending kitchen applications, verify kitchen details, and grant approvals.
- **Office Management (`AdminOffices.jsx`):** Register corporate office branches, company names, contact coordinators, and employee capacities.
- **Global Orders & Subscriptions (`AdminOrders.jsx`, `AdminSubscriptions.jsx`):** Multi-tenant monitoring of all subscriptions and transactions.
- **System Reports (`AdminReports.jsx`):** Daily meal distribution breakdowns and month-to-date revenue visualizations.

### 5.4.4 Notification Subsystem (`Notifications.jsx`)
- Notification feed with unread count badges in the top navigation bar.
- Automatic dispatch triggered by business events (e.g., vendor notified on new subscription; employee notified on order status change).
- Actions for marking individual notifications or all notifications as read.

---

## 5.5 System Architecture

### 5.5.1 Architectural Diagram

```mermaid
flowchart TD
    subgraph ClientLayer ["Client Layer (React 18 + Vite SPA)"]
        UI["Tailwind CSS UI & Lucide Icons"]
        Router["React Router v6 Protected Routes"]
        AuthCtx["Auth Context (JWT State & LocalStorage)"]
        AxiosClient["Axios Client (Bearer Interceptor & 401 Handler)"]
        UI --> Router --> AuthCtx --> AxiosClient
    end

    subgraph APILayer ["Server Layer (Node.js + Express REST API)"]
        Server["server.js (CORS, Express JSON, Logger)"]
        AuthMW["Auth & Role Middlewares (JWT Verification & RBAC)"]
        ErrorMW["Error Handling Pipeline (notFound, errorHandler)"]
        
        subgraph Controllers ["Controllers (Domain Business Logic)"]
            AC["authController & userController"]
            VC["vendorController & menuController"]
            SC["subscriptionController"]
            OC["orderController"]
            HC["headcountController"]
            AdC["adminController & notificationController"]
        end

        Server --> AuthMW --> Controllers --> ErrorMW
    end

    subgraph DataLayer ["Persistence Layer (MongoDB Database)"]
        MongooseODM["Mongoose 8.6 ODM (Schemas & Hooks)"]
        PrimaryDB[("Primary MongoDB (Local or Atlas)")]
        FallbackDB[("Embedded MongoMemoryServer (Auto-Fallback)")]
        Seeders["Database Seeders (seedAll, seedAdmin)"]

        MongooseODM --> PrimaryDB
        MongooseODM -.-> FallbackDB
        Seeders --> MongooseODM
    end

    AxiosClient -- "REST API / JSON (Port 5000)" --> Server
    Controllers --> MongooseODM
```

### 5.5.2 Client Architecture
- **Framework & Build System:** React 18 single-page application built using Vite 5 for fast builds and HMR.
- **State Management:** React Context API (`AuthContext.jsx`) managing user authentication state, tokens, and profile data in browser `localStorage`.
- **Axios HTTP Client (`api.js`):**
  - **Request Interceptor:** Automatically injects the JWT Bearer token into outgoing HTTP headers.
  - **Response Interceptor:** Intercepts 401 Unauthorized responses, clears stored credentials, and redirects users to `/login`.
- **Protected Routing (`ProtectedRoute.jsx`):** Multi-layered route guard verifying both active authentication and role-based permissions before rendering page views.

### 5.5.3 Server Architecture
- **Runtime Environment:** Node.js using native ES Modules (`import`/`export`).
- **Layered MVC Pattern:**
  - `routes/`: Express endpoint routing and path parameter binding.
  - `middleware/`: Reusable request interception (`authMiddleware.js`, `roleMiddleware.js`, `errorMiddleware.js`).
  - `controllers/`: Domain logic, input validation, aggregation pipelines, and database interactions.
  - `models/`: Mongoose schemas defining constraints, default values, compound indices, and pre-save hooks.
  - `config/`: Database connection manager supporting auto-fallback to embedded MongoDB.
  - `utils/`: JWT token generator and regex validation utilities.

---

## 5.6 Database & API Overview

### 5.6.1 Entity-Relationship (ER) Diagram

```mermaid
erDiagram
    OFFICE ||--o{ USER : "employs"
    OFFICE ||--o{ ORDER : "receives"
    OFFICE ||--o{ HEADCOUNT : "reports"
    USER ||--o| VENDOR : "manages"
    USER ||--o{ SUBSCRIPTION : "subscribes"
    USER ||--o{ ORDER : "places"
    USER ||--o{ NOTIFICATION : "receives"
    VENDOR ||--o{ MENU : "publishes"
    VENDOR ||--o{ SUBSCRIPTION : "fulfills"
    VENDOR ||--o{ ORDER : "cooks"
    VENDOR ||--o{ HEADCOUNT : "serves"
    SUBSCRIPTION ||--o{ ORDER : "spawns"

    USER {
        ObjectId _id PK
        string name
        string email UK
        string phone
        string password
        string role
        ObjectId office FK
        string address
        boolean isActive
    }

    OFFICE {
        ObjectId _id PK
        string officeName
        string companyName
        string address
        string city
        string contactPerson
        string contactEmail
        string contactPhone
        number employeeCount
        boolean isActive
    }

    VENDOR {
        ObjectId _id PK
        ObjectId userId FK
        string vendorName
        string ownerName
        string email
        string phone
        string address
        string[] serviceArea
        string[] cuisineType
        number rating
        boolean isApproved
        boolean isActive
    }

    MENU {
        ObjectId _id PK
        ObjectId vendorId FK
        Date date
        string mealType
        string[] items
        number price
        string description
        boolean isAvailable
    }

    SUBSCRIPTION {
        ObjectId _id PK
        ObjectId employeeId FK
        ObjectId vendorId FK
        string planName
        string mealType
        Date startDate
        Date endDate
        number price
        string status
        string preferences
    }

    ORDER {
        ObjectId _id PK
        ObjectId employeeId FK
        ObjectId vendorId FK
        ObjectId subscriptionId FK
        ObjectId officeId FK
        Date date
        string mealType
        string[] items
        number quantity
        number price
        string status
        string deliveryStatus
    }

    HEADCOUNT {
        ObjectId _id PK
        ObjectId officeId FK
        ObjectId vendorId FK
        Date date
        string mealType
        number totalEmployees
        number confirmedMeals
        number cancelledMeals
        number finalCount
    }

    NOTIFICATION {
        ObjectId _id PK
        ObjectId userId FK
        string title
        string message
        string type
        boolean isRead
    }
```

### 5.6.2 REST API Specification

| Module | HTTP Method | Endpoint | Authorization | Description |
| :--- | :--- | :--- | :--- | :--- |
| **Auth** | `POST` | `/api/auth/register` | Public | Register new user (auto-provisions vendor profile if role is Vendor). |
| | `POST` | `/api/auth/login` | Public | Validate credentials and issue signed JWT. |
| | `GET` | `/api/auth/me` | Authenticated | Retrieve active user profile data. |
| | `POST` | `/api/auth/logout` | Authenticated | Terminate session. |
| **Users** | `GET` | `/api/users/profile` | Authenticated | Fetch current user profile. |
| | `PUT` | `/api/users/profile` | Authenticated | Update user profile details. |
| | `GET` | `/api/users` | Admin | Paginated list of all registered users. |
| | `GET` | `/api/users/:id` | Admin | Retrieve individual user record. |
| | `PUT` | `/api/users/:id/toggle-status`| Admin | Enable or disable user account. |
| | `DELETE` | `/api/users/:id` | Admin | Delete user account. |
| **Vendors** | `GET` | `/api/vendors` | Public | Paginated list of approved active vendors with search/filters. |
| | `GET` | `/api/vendors/me` | Vendor | Retrieve authenticated vendor's business profile. |
| | `GET` | `/api/vendors/all` | Admin | Retrieve all vendors including unapproved applicants. |
| | `GET` | `/api/vendors/:id` | Public | Retrieve vendor details by ID. |
| | `POST` | `/api/vendors` | Vendor | Create vendor business profile. |
| | `PUT` | `/api/vendors/:id` | Vendor / Admin | Update vendor details. |
| | `PUT` | `/api/vendors/:id/approve` | Admin | Approve or reject vendor onboarding. |
| | `DELETE` | `/api/vendors/:id` | Admin | Delete vendor record. |
| **Menus** | `GET` | `/api/menus` | Public | Query menus filtered by date, vendor, or meal type. |
| | `GET` | `/api/menus/my` | Vendor | Query menus belonging to the authenticated vendor. |
| | `GET` | `/api/menus/:id` | Public | Retrieve single menu details. |
| | `POST` | `/api/menus` | Vendor | Create new daily menu. |
| | `PUT` | `/api/menus/:id` | Vendor / Admin | Update menu items, pricing, or availability. |
| | `DELETE` | `/api/menus/:id` | Vendor / Admin | Delete menu entry. |
| **Subscriptions** | `POST` | `/api/subscriptions` | Employee | Create meal subscription; dispatches vendor notification. |
| | `GET` | `/api/subscriptions/my` | Employee | View employee's active and historical subscriptions. |
| | `GET` | `/api/subscriptions/vendor` | Vendor | View subscriptions assigned to current vendor. |
| | `GET` | `/api/subscriptions/all` | Admin | Retrieve all subscriptions across the system. |
| | `GET` | `/api/subscriptions/:id` | Authenticated | Retrieve subscription by ID. |
| | `PUT` | `/api/subscriptions/:id/status`| Authenticated | Update subscription status (`Active`, `Paused`, `Cancelled`). |
| **Orders** | `POST` | `/api/orders` | Employee | Place a meal order. |
| | `GET` | `/api/orders/my` | Employee | Paginated order history for the authenticated employee. |
| | `GET` | `/api/orders/vendor` | Vendor | Paginated incoming orders for the vendor's kitchen. |
| | `GET` | `/api/orders/all` | Admin | Paginated global order stream across all offices. |
| | `PUT` | `/api/orders/:id/status` | Vendor / Admin | Update preparation and delivery status; dispatches employee notification. |
| **Headcounts** | `POST` | `/api/headcounts` | Authenticated | Submit or update headcount count for an office and meal type. |
| | `GET` | `/api/headcounts` | Authenticated | Query daily headcounts filtered by office, vendor, and date. |
| | `GET` | `/api/headcounts/vendor` | Vendor | Retrieve aggregated daily headcount for vendor kitchens. |
| | `PUT` | `/api/headcounts/:id` | Admin / Vendor | Update meal count values. |
| **Admin** | `GET` | `/api/admin/dashboard` | Admin | Aggregate counts, today's meal breakdown, and revenue. |
| | `GET` | `/api/admin/offices` | Public | List active corporate office locations. |
| | `POST` | `/api/admin/offices` | Admin | Create corporate office location. |
| | `PUT` | `/api/admin/offices/:id` | Admin | Update office contact details and employee count. |
| | `DELETE` | `/api/admin/offices/:id` | Admin | Delete office location. |
| **Notifications** | `GET` | `/api/notifications` | Authenticated | Retrieve notifications for current user. |
| | `PUT` | `/api/notifications/read-all`| Authenticated | Mark all notifications as read. |
| | `PUT` | `/api/notifications/:id/read`| Authenticated | Mark single notification as read. |
| | `DELETE` | `/api/notifications/:id` | Authenticated | Delete notification record. |

---

## 5.7 Development & Testing

### 5.7.1 Development Stack & Tools
- **Runtime & Language:** Node.js (ES Modules), React 18, JavaScript (ES6+).
- **Backend Framework:** Express.js 4.21, Mongoose 8.6, JWT, bcryptjs, cors, dotenv.
- **Frontend Stack:** Vite 5, Tailwind CSS 3, Axios, Lucide React, react-hot-toast, react-router-dom v6.
- **Database Tooling & Seeders:**
  - `seedAll.js` / `seedAllRunner.js`: Clears and populates the database with realistic demonstration data (offices, users of all three roles, verified vendors, active menus, subscriptions, orders, headcounts, and notifications).
  - `viewDB.js`: Console utility displaying live database tables for rapid backend inspection.

### 5.7.2 Testing & Quality Assurance
1. **Frontend Build & Bundle Verification:**
   - Executed `npm run build` using Vite 5:
   - Successfully compiled 1,653 modules into production-ready static assets with zero errors:
     - `dist/index.html` (0.89 kB)
     - `dist/assets/index-Cmi8yapn.css` (31.66 kB)
     - `dist/assets/index-C2yRg7Lr.js` (345.43 kB)
2. **Resilience & Fallback Testing:**
   - Validated MongoDB connection handling: In the absence of an active MongoDB server, the backend catches the timeout and initializes an in-memory Mongo server (`mongodb-memory-server`), ensuring zero-config demonstrations.
3. **Route Guard & Authorization Verification:**
   - Verified that unauthenticated requests to protected endpoints receive HTTP 401 and redirect to `/login`.
   - Verified that role mismatch requests (e.g., an Employee attempting to access `/admin/*` or `/vendor/*`) are blocked by `ProtectedRoute` on the frontend and `roleMiddleware` on the backend.
4. **Data Integrity & Schema Testing:**
   - Verified password hashing: Passwords are encrypted with bcrypt (12 rounds) and never exposed in API responses.
   - Verified unique constraints: Enforced unique constraint on `{ officeId, vendorId, date, mealType }` in the Headcount collection to prevent duplicate tallies.

---

## 5.8 Project Outcome

### 5.8.1 Key Achievements
The **Tiffin Service Management System (Reservo)** achieves a **production-ready milestone** with the following concrete outcomes:
1. **End-to-End Operational Digitization:** Successfully replaces manual ordering and disorganized communication with an integrated digital workflow connecting employees, caterers, and corporate administrators.
2. **Predictive Food Waste Prevention:** Automated headcount aggregation provides commercial kitchens with precise meal counts prior to preparation, mitigating both food waste and shortages.
3. **Multi-Role User Experience:** Intuitive, responsive web interfaces tailored specifically to the operational needs of employees, kitchen operators, and enterprise administrators.
4. **Zero-Configuration Demonstration Capability:** Embedded in-memory database fallback guarantees immediate setup and evaluation on any environment without external database dependencies.
5. **Robust Architectural Foundation:** Scalable, modular architecture adhering to MVC and REST design principles, prepared for enterprise deployment.

### 5.8.2 Future Scope & Potential Enhancements
- **Payment Gateway Integration:** Direct payment processing through Razorpay, Stripe, or UPI for automated subscription renewals.
- **Dynamic QR Code Pickup Verification:** Generation of daily one-time QR codes scanned at cafeteria counters to verify meal handoff.
- **WhatsApp / SMS Webhook Integration:** Automated dispatch of morning menus and delivery dispatch notices directly to employee mobile devices.
- **AI-Driven Meal Demand Forecasting:** Predictive modeling based on historical attendance and weather patterns to anticipate meal demand trends.
