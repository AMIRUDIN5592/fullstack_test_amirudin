# Document Management System (DMS) - Project Description

## 📋 Overview
This project is a full-stack **Document Management System (DMS)** tailored for efficient document handling with robust role-based access control and approval workflows. It allows users to upload, manage, and view documents, while administrators govern critical actions like document deletion and replacement through a dedicated approval interface.

## 🛠 Technology Stack

### Backend
- **Framework**: NestJS (Node.js) - Follows Clean Architecture principles.
- **Database**: PostgreSQL - Robust relational database.
- **ORM**: TypeORM - For efficient database interaction and entity management.
- **Authentication**: Passport.js & JWT - Secure stateless authentication.
- **File Handling**: Multer - Efficient file upload streaming.
- **Validation**: Class-validator & Class-transformer.

### Frontend
- **Framework**: Next.js 15 (App Router) - Modern React framework.
- **Language**: TypeScript - For type safety and code quality.
- **Styling**: Tailwind CSS - Utility-first CSS for rapid UI development.
- **Icons**: Lucide React - Clean and consistent iconography.
- **State/Form Management**: React Hook Form - Performant form handling.
- **HTTP Client**: Axios - For API communication.

---

## ✨ Features Implemented

### 1. Authentication & Security (✅ Completed)
- **Registration & Login**: Secure user onboarding with password hashing (bcrypt).
- **JWT Protection**: All sensitive API routes are protected via Guards.
- **Role-Based Access Control (RBAC)**:
  - **USER**: Can manage own documents, view profile, view notifications.
  - **ADMIN**: Can manage all documents, approve/reject requests, manage system.
- **Profile Management**: Users can update their name and change passwords.

### 2. Document Management (✅ Completed)
- **Upload**: Support for various file types (PDF, DOC/DOCX, XLS/XLSX, Images).
- **Listing**: Enhanced data grid with **Pagination**, **Search**, **Status Filters**, and **Type Filters**.
- **Access Control Scope**:
  - **Regular Users**: Can only view specific documents they uploaded.
  - **Admins**: Have global visibility over all documents in the system.
- **Detail View**: Dedicated page to view document metadata and download files.

### 3. Approval Workflow (✅ Completed)
- **Replace Request**: Users must request permission to update a document file. The new file is held in a temporary state until approved.
- **Delete Request**: Users must request permission to delete a document.
- **Admin Review Interface**: Admins have a dedicated dashboard to:
  - View pending requests.
  - **Approve**: Atomically executes the action (replaces file/deletes record) using **Database Transactions**.
  - **Reject**: Discards the request and cleans up temporary files.

### 4. Notifications (✅ Completed)
- **Real-time-like Updates**: Notifications stored in database.
- **Triggers**: System generates alerts for permission requests and status updates (Approved/Rejected).
- **Read Status**: Users can mark individual or all notifications as read.

---

## 🏗 System Architecture & Design

### Database Schema
The system uses a relational schema with foreign key constraints to ensure data integrity:

1.  **Users Table**: Stores generic account info and roles (`USER` | `ADMIN`).
2.  **Documents Table**: Stores metadata, file paths, status (`ACTIVE`, `PENDING_DELETE`, `PENDING_REPLACE`), and ownership.
3.  **PermissionRequests Table**: Links to User and Document. Tracks the lifecycle of a request (`PENDING`, `APPROVED`, `REJECTED`).
4.  **Notifications Table**: Stores user alerts linked to system events.

### Security Implementation
- **Atomic Operations**: Critical workflows (like replacing a file) invoke Database Transactions to ensure that file system changes and database updates either both happen or neither does, preventing data inconsistency.
- **Scope Guards**: Service-level checks ensure users cannot access documents or requests they do not own (unless they are Admins).

---

## 🚀 How to Run the Project

### Prerequisites
- Node.js (v18+)
- PostgreSQL Database

### 1. Database Setup
Create a PostgreSQL database (e.g., using psql or a GUI tool):
```bash
createdb -U postgres dms_database
```

### 2. Environment Configuration
**Backend** (`backend/.env`):
```env
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=your_db_user
DB_PASSWORD=your_db_pass
DB_DATABASE=dms_database
JWT_SECRET=your_secure_secret
PORT=3001
UPLOAD_DIR=./uploads
```

**Frontend** (`frontend/.env.local`):
```env
NEXT_PUBLIC_API_URL=http://localhost:3001/api
```

### 3. Database Seeding (Optional)
To quickly create an initial Admin user and Regular user for testing:
```bash
cd backend
npm run seed
```
This will create:
- **Admin**: `admin@dms.com` / `password123`
- **User**: `user@dms.com` / `password123`

### 4. Installation & Launch
You can run both services from the root directory:
```bash
# Install dependencies for root, backend, and frontend
npm run install:all

# Run both in development mode
npm run dev
```

The applications will be available at:
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:3001/api

---

## 📚 System Design Questions & Answers

### 1. How to Handle Large File Uploads?
**Answer**:
- **Streaming**: Use Node.js streams (via Multer) to pipe file data directly to disk/storage instead of buffering mainly in RAM.
- **Chunking**: For extremely large files, implement chunked uploads on the frontend (splitting file into smaller parts) and reassemble them on the backend.
- **Storage**: Offload storage to a dedicated object storage service like **AWS S3** or **Google Cloud Storage** to avoid filling up the application server's disk space.

### 2. How to Avoid Lost Updates When Replacing Documents?
**Answer**:
- **Optimistic Locking**: Implement a `version` column in the document table. When updating, check if the version matches the one read at the start of the transaction. Increment version on successful update.
- **Database Transactions**: Ensure the "check status", "write new file metadata", and "delete old file metadata" happen in a single atomic transaction (as implemented in this project).

### 3. How to Design Notification System for Scalability?
**Answer**:
- **Async Processing**: Decouple notification generation from the main request flow using a message queue (e.g., **RabbitMQ** or **Redis Bull**).
- **Storage**: Store user notifications in a fast, query-optimized store (PostgreSQL with proper indexing or NoSQL like MongoDB/Cassandra for high volume).
- **Delivery**: Use WebSockets (Socket.io) for real-time delivery to active clients, falling back to database polling or Push Notifications for offline users.

### 4. How to Secure File Access?
**Answer**:
- **Private Storage**: Store files outside the public web root directory so they cannot be accessed directly via URL.
- **Access Control Layer**: Serve files through a secure API endpoint (e.g., `GET /documents/:id/download`) that validates the user's JWT and permissions before streaming the file.
- **Signed URLs**: If using Cloud Storage (S3), generate short-lived "Presigned URLs" that grant temporary access to a specific object without routing traffic through the backend server.

### 5. How to Structure Services for Microservice Migration?
**Answer**:
- **Domain-Driven Design (DDD)**: Group code by business domain (e.g., Auth Service, Document Service, Notification Service) rather than technical layers.
- **Interfaces**: Define strict contracts (DTOs/Interfaces) for module communication.
- **Loose Coupling**: Avoid direct database joins across modules. If the Notification module needs User info, it should request it via a service interface or subscribe to User events, making it easier to split into a separate microservice later.
