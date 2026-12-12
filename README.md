# ✈️ SkyBook (AirBooking) — Full Stack Flight Booking Platform

> **Technical Assessment Submission**  
> **Company:** **YUAI Soft Solutions Pvt. Ltd.** (`yuaisoftsolutions@gmail.com`)  
> **Role:** Full Stack Engineer (`React + Django / Django REST Framework`)  
> **Submitted By:** Jibin T George | jibintgeorgecareer@gmail.com 

---

## 📋 Table of Contents

1. [Project Overview & Architecture](#-project-overview--architecture)
2. [Key Features & Creative Enhancements](#-key-features--creative-enhancements)
3. [System Workflow (End-to-End)](#-system-workflow-end-to-end)
4. [Tech Stack](#-tech-stack)
5. [Project Structure](#-project-structure)
6. [Environment Configuration](#-environment-configuration)
7. [Installation & Project Setup Guide](#-installation--project-setup-guide)
8. [Test Credentials](#-test-credentials)
9. [RESTful API Documentation](#-restful-api-documentation)

---

## 🚀 Project Overview & Architecture

**SkyBook (AirBooking)** is a full-stack flight search, reservation, and administration platform built with **Django / Django REST Framework (DRF)** on the backend and **React (Vite + React Router)** on the frontend.

The system implements a complete role-based aviation booking workflow:
* **Custom User Model & Admin Approval Gate:** Newly registered users start with `approval_status = "PENDING"` and cannot access protected endpoints or sign in until an administrator reviews and approves their account (**triggering an automated email notification**).
  
* **JWT Authentication with Auto-Refresh:** Powered by `djangorestframework-simplejwt` with that transparently refreshes expired access tokens via `/api/auth/token/refresh/`.
  
* **Live Flight Search via AviationStack ([APILayer](https://apilayer.com/marketplace/aviationstack-api)):** Integrates directly with the **APILayer AviationStack API** to fetch live/scheduled flight routes, airline names, flight codes, airport IATA codes, departure/arrival timestamps, and flight statuses.
  
* **Mock Razorpay Payment Engine:** Simulates a **complete 3-step payment gateway** lifecycle (`create_order` $\rightarrow$ `pay` $\rightarrow$ cryptographic `verify` signature check) before persisting immutable flight snapshots (`BookedFlight`) and confirmed reservations (`Booking`).
  
* **MyBookings & Ticket Cancellation:** Users can inspect every detail of their reservations—including payment receipts, gateway IDs, and flight schedules—and cancel confirmed tickets in real time.
  
* **Admin Control Center:** Administrators can audit all users, filter pending/rejected accounts, approve or reject registrations with SMTP email alerts, and inspect or update `arrival_time` and `flight_status` across booked flights.

---

## ✨ Key Features & Creative Enhancements

In alignment with the assessment guidelines encouraging thoughtful enhancements and creative engineering beyond baseline CRUD requirements, this project includes:

1. **Real-Time AviationStack (APILayer) Flight Integration**
   * Connects to **APILayer's AviationStack API** to search real-world flight schedules by departure IATA code, arrival IATA code, and travel date.
   * Normalizes external flight payloads into clean, structured JSON responses for the frontend search cards and flight detail inspection view.

2. **End-to-End Mock Razorpay Payment Gateway (`booking/razorpay.py`)**
   * **Order Creation (`create_order`):** Generates a unique Razorpay-style `gateway_id` (`order_...`) for every checkout attempt.
   * **Payment Simulation (`pay`):** Produces a `payment_id` (`pay_...`) and a cryptographic HMAC signature tied to the order and server secret.
   * **Signature Verification (`verify`):** Validates `gateway_id + payment_id + SECRET_KEY` on the backend before writing the `BookedFlight` snapshot and `Booking` record to the database—preventing unverified bookings.

3. **Immutable Flight Snapshots (`BookedFlight` + `Booking`)**
   * When a user books a flight, the exact flight metadata (`flight_code`, `airline_name`, `from_airport`, `to_airport`, `departure_time`, `arrival_time`, `ticket_price`, and `gateway_id`) is stored in `BookedFlight`, linked to the user's `Booking` record alongside `seats_selected`, `unit_price`, `total_price`, `payment_id`, and `signature`.

4. **Self-Service Ticket Cancellation in "MyBookings"**
   * Authenticated users can view all of their bookings in **MyBookings** (ordered newest first) and update a booking's status from `CONFIRMED` to `CANCELLED` via a dedicated `PATCH` endpoint restricted strictly to the `status` field.

---

## 🔄 System Workflow (End-to-End)

```text
1. Registration & Approval   | authentication & admin_panel
   User Registers (/api/auth/register/) ──► Account created (approval_status = PENDING)
   Admin Reviews (/api/admin/users/pending/) ──► Admin Approves (/api/admin/users/status/<id>)
   System Sends Activation Email (SMTP) ──► User Logs In (/api/auth/login/) ──► Receives JWT Pair

2. Search & Mock Razorpay Checkout  | flight_management & booking
   User Searches Flights (/api/flights/search/) ──► Fetches live data via APILayer AviationStack
   User Selects Flight & Seats ──► Clicks "Pay & Book" (/api/booking/book/)
   Backend runs razorpay.create_order() ──► razorpay.pay() ──► razorpay.verify()
   Signature Verified ──► Saves BookedFlight + Booking (status = CONFIRMED)

3. Post-Booking & Admin Operations   | admin_panel
   User Opens "MyBookings" ──► Views full ticket/payment receipt ──► Can Cancel (status = CANCELLED)
   Admin Opens Flights Panel (/api/admin/flights/) ──► Edits arrival_time & flight_status
```

---

## 🛠 Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Backend** | Python 3.12, Django, Django REST Framework (DRF), Simple JWT (`djangorestframework-simplejwt`), `django-cors-headers`, `requests`, `certifi` |
| **Frontend** | React (Vite), React Router DOM, Axios, JavaScript (ES6+), CSS3 |
| **External API** | APILayer — AviationStack Flight Data API |
| **Payment Simulation** | Custom Python Mock Razorpay Gateway (`create_order`, `pay`, `verify`) |
| **Database** | SQLite3 (default development database) |

---

## 📁 Project Structure

```text
AirPlane/
├── BackEnd/
│   ├── config/                 # Django settings, root URLs
│   ├── authentication/         # CustomUser model (approval_status, role), register, login, JWT
│   ├── flight_management/      # AviationStack (APILayer) flight search & detail endpoints
│   ├── booking/                # BookedFlight & Booking models, Mock Razorpay, MyBookings, cancel
│   ├── admin_panel/            # Admin permissions (IsAdminRole), user approval & flight status APIs
│   ├── manage.py               # Entry point (configured with certifi SSL_CERT_FILE)
│   └── requirements.txt
│
└── FrontEnd/                   # React SPA (Vite)
    ├── src/
    │   ├── api/                # axiosInstance.js (JWT refresh), flightApi.js, adminApi.js
    │   ├── pages/              # LoginPage, RegisterPage, UserHomePage, FlightDetailsPage,
    │   │                       # MyBookingsPage, AdminHomePage, AdminUsersPage, AdminFlightsPage
    │   └── App.jsx             # Client-side route definitions
    └── package.json
```

---

## 🔐 Environment Configuration

Create a `.env` file (or configure environment variables) inside the `BackEnd/` directory before starting the Django server:

```env
# Django Core
SECRET_KEY=your-django-secret-key
DEBUG=True
ALLOWED_HOSTS=127.0.0.1,localhost

# APILayer AviationStack Configuration
AVIATIONSTACK_API_KEY=your_apilayer_aviationstack_api_key
AVIATIONSTACK_BASE_URL=http://api.aviationstack.com/v1

# Razorpay Mock Secret (used for HMAC payment signature verification)
RAZORPAY_MOCK_SECRET=your_mock_razorpay_secret_key

# SMTP Email Configuration (for User Approval Notifications)
EMAIL_BACKEND=django.core.mail.backends.smtp.EmailBackend
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USE_TLS=True
EMAIL_HOST_USER=your-email@gmail.com
EMAIL_HOST_PASSWORD=your-app-password
DEFAULT_FROM_EMAIL=your-email@gmail.com
```


## ⚙️ Installation & Project Setup Guide

### Prerequisites
* **Python 3.10+** (Tested on Python 3.12)
* **Node.js 18+** and **npm**
* An API key from [APILayer AviationStack](https://apilayer.com/marketplace/aviationstack-api)

---

### 1. Backend Setup (Django / DRF)

```bash
# 1. Navigate to the backend directory
cd BackEnd

# 2. Create and activate a virtual environment
# On Windows (PowerShell):
python -m venv my_venv
.\my_venv\Scripts\Activate.ps1

# On macOS / Linux:
# python3 -m venv my_venv
# source my_venv/bin/activate

# 3. Install Python dependencies
pip install -r requirements.txt

# 4. Apply database migrations
python manage.py makemigrations
python manage.py migrate

# 5. Create an Admin superuser (ensure role="ADMIN" and approval_status="APPROVED")
python manage.py createsuperuser

# 6. Start the Django development server
python manage.py runserver
```

The backend API will run at: **`http://127.0.0.1:8000`**

---

### 2. Frontend Setup (React)

Open a new terminal window/tab:

```bash
# 1. Navigate to the frontend directory
cd FrontEnd

# 2. Install Node dependencies
npm install

# 3. Start the React development server
npm run dev
```

The frontend application will run at: **`http://localhost:5173`** (or the port displayed in your terminal).

---

## 🔑 Test Credentials

> *(Update these sample credentials with the exact test accounts created in your database before final submission.)*

| Role | Username | Password | Approval Status | Access |
| :--- | :--- | :--- | :--- | :--- |
| **Admin** | `Admin` | `Admin@1234` | `APPROVED` | `/admin` (Approve users, edit flight status/arrival time) |
| **User** | `testuser` | `user1234` | `APPROVED` | `/user` (Search AviationStack flights, Mock Razorpay checkout, MyBookings) |

---


