# Saraha App 🚀
A secure, high-performance messaging backend application built with Node.js, Express, MongoDB, and Redis. Designed to handle anonymous and public messaging with robust security features like Two-Factor Authentication (2FA), JWT Refresh Tokens, and Role-Based Access Control.

---
## 🌟 Features

### 🔐 Authentication & Authorization
- JWT Access & Refresh Token strategy
- Google OAuth2 integration
- Two-Factor Authentication (2FA) via OTP
- Secure password reset flow
- Redis-based token blocklisting for secure logout

### 👤 User Management
- Profile management (profile & cover images)
- Role-based access control (User, Admin, SuperAdmin)
- Visit counting & encrypted sensitive data

### 💬 Messaging System
- Anonymous & authenticated messaging
- File/image attachments
- Inbox with pagination

---

## 🛡 Security

- Password Hashing: Bcrypt for secure storage.
- Data Encryption: AES-256 for sensitive info (e.g., phone numbers).
- Token Management: Redis blocklisting to invalidate tokens immediately.
- Validation: Joi schemas for request validation.
- Headers: Helmet.js for security HTTP headers.
- Rate Limiting: Protection against brute-force attacks.

---

## ⚙️ Infrastructure

- Dockerized environment: Easy deployment with Docker Compose.
- Redis Caching: Used for OTP, sessions, and token management.
- MongoDB Repository Pattern: Clean separation of database logic.

---

## 🧰 Tech Stack

* Runtime: Node.js
* Framework: Express.js
* Database: MongoDB (Mongoose)
* Cache: Redis
* Security: JWT, Bcrypt, Crypto (AES-256)
* Validation: Joi
* Email: Nodemailer
* DevOps: Docker

---

## 🔄 Authentication Flow

### Signup
1. User registers
2. Data stored in Redis temporarily (until verified)
3. OTP sent via email
4. User verifies OTP
5. User permanently created in MongoDB

### Login
1. User logs in with credentials
2. If 2FA is enabled → OTP sent to email
3. User verifies OTP
4. JWT Access & Refresh Tokens generated

### Password Reset
1. User requests OTP via email
2. User verifies OTP
3. User sets a new password

---
## ⚡ Performance

* Redis caching reduces database load significantly during high-traffic operations like OTP generation.
* Optimized token validation using Redis blocklisting.
* Efficient file handling with static uploads serving.

---
## 🧪 API Testing
All endpoints are tested using Postman:

👉 Postman Collection:
https://documenter.getpostman.com/view/29542010/2sBXqKnKmH
