# CLAUDE.md

## 🧠 Project Overview

EventOps is a SaaS platform for managing event equipment in colleges and organizations.

The system helps track equipment usage, prevent loss, and enforce accountability through a structured borrow/return workflow with admin approvals.

---

## 🎯 Core Features

* Equipment inventory management
* Borrow and return system
* Admin approval workflow
* Role-based access (Admin, Member)
* Transaction logs and history
* Equipment status tracking (available, borrowed, damaged)

---

## 🏗️ Tech Stack

* Frontend: Next.js (App Router), Tailwind CSS
* Backend: Node.js, Express.js
* Database: MongoDB (Mongoose)
* Authentication: JWT

---

## 📁 Project Structure

### Backend

* /models → Mongoose schemas
* /controllers → request handling logic
* /routes → API endpoints
* /middlewares → auth, error handling
* /services → business logic layer

### Frontend

* /app → Next.js routes
* /components → reusable UI components
* /lib → API utilities
* /hooks → custom hooks

---

## 🔐 Authentication Rules

* JWT-based authentication
* Protect all private routes
* Admin-only routes must be strictly enforced
* Never expose sensitive data in responses

---

## ⚙️ Business Logic Rules

* Equipment cannot be borrowed if already borrowed
* All borrow requests must go through admin approval
* On approval → equipment status = "borrowed"
* On return → status = "available"
* Damage reports must be logged and visible to admin

---

## 📊 Data Models (High-Level)

### User

* name
* email
* password (hashed)
* role (admin/member)

### Equipment

* name
* category
* status (available/borrowed/damaged)

### Transaction

* user_id
* equipment_id
* status (pending/approved/rejected/returned)
* timestamps

---

## 🚨 Constraints & Rules

* Prevent duplicate borrow requests
* Validate all inputs (backend)
* Handle errors centrally
* Use consistent API response format

---

## 🎨 UI/UX Guidelines

* Clean SaaS-style dashboard
* Minimal, professional design
* Use status badges (green/yellow/red)
* Prioritize usability over animations

---

## 🧪 Development Guidelines

* Write modular, reusable code
* Follow REST API conventions
* Use environment variables for secrets
* Keep code readable and well-structured

---

## 🚀 Future Enhancements

* QR code-based equipment tracking
* Notifications (email/WhatsApp)
* Analytics dashboard
* Multi-organization support

---

## 🧩 Instructions for AI Assistants (Claude / ChatGPT / Copilot)

* Always follow existing folder structure
* Do not rewrite entire files unless asked
* Prefer modular additions over large changes
* Maintain consistency with existing code style
* Focus on production-level implementation, not demos

---

## ❌ What NOT to do

* Do not hardcode secrets
* Do not skip validation
* Do not mix business logic inside routes
* Do not create unnecessary complexity

---

## ✅ Goal

Build a clean, scalable MVP that can be deployed and sold to real users within 4 weeks.
