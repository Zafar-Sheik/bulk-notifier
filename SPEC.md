# Bulk Notifier Application Specification

## Project Overview
- **Project Name**: Bulk Notifier
- **Type**: Web Application (Push Notification Service)
- **Core Functionality**: Send push notifications to all devices with the app installed using Firebase Cloud Messaging
- **Target Users**: App administrators who need to broadcast notifications to all users

## Tech Stack
- **Framework**: Next.js 16 (App Router)
- **Styling**: Tailwind CSS v4
- **Database**: MongoDB with Mongoose ODM
- **Push Service**: Firebase Cloud Messaging (FCM)

## Environment Configuration
All configuration is managed via `.env` file:
- MongoDB connection URI
- Firebase Admin SDK credentials (project ID, private key, client email)
- Firebase Web config (API key, VAPID key, sender ID, app ID)
- Admin authentication (username, password, JWT secret)

## Functionality Specification

### 1. Client-Side (Device Registration)
- Register device FCM tokens to MongoDB
- Store device platform (web, android, ios)
- Store registration timestamp
- Allow devices to subscribe/unsubscribe from notifications
- Endpoint: `POST /api/devices/register`

### 2. Server-Side (Admin Dashboard)
- Simple login page for admin authentication
- Dashboard to compose and send bulk notifications
- View notification history
- View device count
- Endpoints:
  - `POST /api/auth/login` - Admin login
  - `POST /api/notifications/send` - Send bulk notification
  - `GET /api/notifications/history` - Get notification history
  - `GET /api/devices/count` - Get device count

### 3. Firebase Integration
- Use Firebase Admin SDK for server-side notification dispatch
- Use Firebase Web SDK (FCM) for client-side token generation
- Support notification payload: title, body, data

## Database Schema

### Device Model
```javascript
{
  fcmToken: String (unique, required),
  platform: String (enum: 'web', 'android', 'ios'),
  createdAt: Date,
  updatedAt: Date
}
```

### Notification Model
```javascript
{
  title: String (required),
  body: String (required),
  data: Object,
  sentAt: Date,
  successCount: Number,
  failureCount: Number
}
```

## UI/UX Specification

### Pages
1. **Home/Landing** (`/`) - Public page to register device and subscribe
2. **Admin Login** (`/admin/login`) - Simple login form
3. **Admin Dashboard** (`/admin/dashboard`) - Send notifications, view history

### Design
- **Theme**: Dark mode with accent colors
- **Primary Color**: `#6366f1` (Indigo)
- **Background**: `#0f0f23` (Deep dark blue)
- **Cards**: `#1a1a2e` (Dark card background)
- **Text**: `#e2e8f0` (Light text)
- **Font**: System UI / Sans-serif

## API Endpoints

### POST /api/devices/register
Request:
```json
{
  "token": "FCM_TOKEN",
  "platform": "web"
}
```
Response: `{ success: true, message: "Device registered" }`

### POST /api/notifications/send
Request:
```json
{
  "title": "Notification Title",
  "body": "Notification Body",
  "data": { "key": "value" }
}
```
Response: `{ success: true, sent: 100, failed: 0 }`

### GET /api/devices/count
Response: `{ count: 150 }`

### GET /api/notifications/history
Response: `{ notifications: [...] }`

## Acceptance Criteria
1. Devices can register their FCM tokens via client-side code
2. Admin can login and access dashboard
3. Admin can send bulk notifications to all registered devices
4. Notification history is stored and displayed
5. Device count is accurately displayed
6. Application builds without errors
7. All API endpoints return appropriate responses