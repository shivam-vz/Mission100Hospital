# Mission100 — Zoom Meeting SDK Integration

## Overview

This integration enables patients to join video consultations directly inside the Mission100 mobile app using the **Zoom Meeting SDK** (Web SDK rendered in a WebView). No external Zoom app installation is required. Meetings are automatically cloud-recorded, and recordings are saved against the Patient, Doctor, and Appointment.

---

## Architecture

```
┌──────────────────────────────────────────────────────────────────┐
│                     Mission100 Mobile App                         │
│  ┌────────────────────────────────────────────────────────────┐  │
│  │  DoctorDetailScreen / AppointmentsListScreen               │  │
│  │  "Join Video Call" button                                  │  │
│  └───────────────────────┬────────────────────────────────────┘  │
│                          │ navigate                              │
│  ┌───────────────────────▼────────────────────────────────────┐  │
│  │  VideoCallScreen.tsx                                        │  │
│  │  ├─ API: POST /api/zoom/meetings (create meeting)          │  │
│  │  ├─ API: GET  /api/zoom/meetings/:id/join (join details)   │  │
│  │  ├─ API: POST /api/zoom/meetings/:id/start (start meeting) │  │
│  │  └─ WebView ──► zoom-meeting.html (Zoom Web SDK)           │  │
│  └────────────────────────────────────────────────────────────┘  │
└──────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌──────────────────────────────────────────────────────────────────┐
│                     Backend (Node.js + Express)                   │
│  ┌────────────────────────────────────────────────────────────┐  │
│  │  /api/zoom/*                                                │  │
│  │  ├─ zoom.routes.ts    (route definitions)                  │  │
│  │  ├─ zoom.controller.ts (request handling)                  │  │
│  │  └─ zoom.service.ts    (Zoom API + MongoDB operations)     │  │
│  └────────────────────────────────────────────────────────────┘  │
│  ┌────────────────────────────────────────────────────────────┐  │
│  │  ZoomMeeting Model (MongoDB)                                │  │
│  │  ├─ appointmentId, doctorId, patientId                     │  │
│  │  ├─ zoomMeetingId, meetingPassword                         │  │
│  │  ├─ hostJoinUrl, participantJoinUrl                        │  │
│  │  ├─ status, startedAt, endedAt, duration                   │  │
│  │  ├─ recordingUrl, recordingStatus                          │  │
│  │  └─ recordingFileUrl, recordingFileSize, recordingDuration │  │
│  └────────────────────────────────────────────────────────────┘  │
└──────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌──────────────────────────────────────────────────────────────────┐
│                       Zoom Cloud APIs                             │
│  ├─ OAuth: /oauth/token (Server-to-Server)                      │
│  ├─ POST /users/me/meetings (create meeting)                    │
│  ├─ GET  /meetings/:id/recordings (get recordings)              │
│  ├─ PUT  /meetings/:id/status (end meeting)                     │
│  └─ Webhook: recording.completed (auto-save recording)          │
└──────────────────────────────────────────────────────────────────┘
```

---

## File Structure

```
apps/api/src/
├── models/
│   └── ZoomMeeting.ts          # Mongoose model for Zoom meetings
├── services/
│   └── zoom.service.ts         # Zoom API integration + business logic
├── modules/zoom/
│   ├── zoom.controller.ts      # Request handlers
│   └── zoom.routes.ts          # Route definitions
├── config/
│   └── index.ts                # Zoom env vars (ZOOM_CLIENT_ID, etc.)
└── app.ts                      # Route registration: /api/zoom

apps/mobile/
├── assets/
│   └── zoom-meeting.html       # Zoom Web SDK HTML template
└── src/screens/
    ├── VideoCallScreen.tsx      # Updated: Zoom SDK integration
    ├── DoctorDetailScreen.tsx   # Updated: passes params to VideoCall
    └── AppointmentsListScreen.tsx # Updated: passes params to VideoCall
```

---

## Setup Instructions

### 1. Create a Zoom App (Server-to-Server OAuth)

1. Go to [Zoom App Marketplace](https://marketplace.zoom.us/)
2. Click **Develop** → **Build App**
3. Select **Server-to-Server OAuth**
4. Name your app (e.g., "Mission100")
5. Under **Scopes**, add:
   - `meeting:write:admin` — Create/update meetings
   - `meeting:read:admin` — Get meeting details
   - `recording:read:admin` — Get cloud recordings
6. Click **Activate** your app
7. Copy the following credentials:
   - **Account ID**
   - **Client ID**
   - **Client Secret**

### 2. Get Zoom SDK Key (for Web SDK)

1. Go to [Zoom App Marketplace](https://marketplace.zoom.us/)
2. Click **Develop** → **Build App**
3. Select **General App** (for Meeting SDK)
4. Under **App Credentials**, copy:
   - **SDK Key** (Client ID for SDK)
   - **SDK Secret** (Client Secret for SDK)

### 3. Configure Environment Variables

Add to your `.env` file:

```bash
# ─── Zoom Meeting SDK ───
ZOOM_CLIENT_ID=your-zoom-client-id
ZOOM_CLIENT_SECRET=your-zoom-client-secret
ZOOM_ACCOUNT_ID=your-zoom-account-id
ZOOM_SDK_KEY=your-zoom-sdk-key
ZOOM_SDK_SECRET=your-zoom-sdk-secret
ZOOM_WEB_DOMAIN=zoom.us
```

### 4. Install Dependencies (No new packages needed)

The mobile app already has `react-native-webview` installed. The Zoom Web SDK is loaded via CDN in the HTML template.

### 5. Run the Server

```bash
cd apps/api
npm run dev
```

The server starts on `http://localhost:4000`. The zoom routes are automatically registered at `/api/zoom`.

---

## API Reference

### Authentication

All endpoints (except webhooks) require JWT authentication:
```
Authorization: Bearer <access_token>
```

### Endpoints

#### 1. Create Meeting
```
POST /api/zoom/meetings
```

**Request Body:**
```json
{
  "appointmentId": "60f7e8a1b2c3d4e5f6a7b8c9",
  "doctorId": "60f7e8a1b2c3d4e5f6a7b8d0",
  "patientId": "60f7e8a1b2c3d4e5f6a7b8d1",
  "topic": "Consultation with Dr. Souvik",
  "duration": 60,
  "startTime": "2026-06-13T14:00:00Z"
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "Zoom meeting created successfully.",
  "data": {
    "_id": "60f7e8a1b2c3d4e5f6a7b8d2",
    "appointmentId": "60f7e8a1b2c3d4e5f6a7b8c9",
    "doctorId": "60f7e8a1b2c3d4e5f6a7b8d0",
    "patientId": "60f7e8a1b2c3d4e5f6a7b8d1",
    "zoomMeetingId": "12345678901",
    "meetingPassword": "abc123",
    "hostJoinUrl": "https://zoom.us/s/12345678901?zak=...",
    "participantJoinUrl": "https://zoom.us/j/12345678901?pwd=abc123",
    "status": "WAITING",
    "recordingStatus": "NOT_STARTED",
    "metadata": {
      "topic": "Consultation with Dr. Souvik",
      "duration": 60,
      "startTime": "2026-06-13T14:00:00Z"
    }
  }
}
```

#### 2. Join Meeting
```
GET /api/zoom/meetings/:appointmentId/join
```

**Response (200):**
```json
{
  "success": true,
  "message": "Meeting join details retrieved.",
  "data": {
    "meetingNumber": "12345678901",
    "meetingPassword": "abc123",
    "joinUrl": "https://zoom.us/j/12345678901?pwd=abc123",
    "sdkKey": "your-sdk-key",
    "sdkSecret": "your-sdk-secret",
    "isHost": false,
    "status": "WAITING"
  }
}
```

#### 3. Start Meeting
```
POST /api/zoom/meetings/:appointmentId/start
```

**Response (200):**
```json
{
  "success": true,
  "message": "Meeting started.",
  "data": {
    "_id": "60f7e8a1b2c3d4e5f6a7b8d2",
    "status": "IN_PROGRESS",
    "startedAt": "2026-06-13T14:00:05Z"
  }
}
```

#### 4. End Meeting
```
POST /api/zoom/meetings/:appointmentId/end
```

**Response (200):**
```json
{
  "success": true,
  "message": "Meeting ended and recording saved.",
  "data": {
    "_id": "60f7e8a1b2c3d4e5f6a7b8d2",
    "status": "COMPLETED",
    "endedAt": "2026-06-13T14:30:00Z",
    "duration": 30,
    "recordingUrl": "https://zoom.us/rec/play/...",
    "recordingStatus": "COMPLETED"
  }
}
```

#### 5. Get Meeting Details
```
GET /api/zoom/meetings/:appointmentId
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "_id": "60f7e8a1b2c3d4e5f6a7b8d2",
    "appointmentId": "60f7e8a1b2c3d4e5f6a7b8c9",
    "doctorId": "60f7e8a1b2c3d4e5f6a7b8d0",
    "patientId": "60f7e8a1b2c3d4e5f6a7b8d1",
    "zoomMeetingId": "12345678901",
    "meetingPassword": "abc123",
    "status": "COMPLETED",
    "startedAt": "2026-06-13T14:00:05Z",
    "endedAt": "2026-06-13T14:30:00Z",
    "duration": 30,
    "recordingUrl": "https://zoom.us/rec/play/...",
    "recordingStatus": "COMPLETED",
    "recordingFileUrl": "https://zoom.us/rec/download/...",
    "recordingDuration": 1800,
    "recordingFileSize": 52428800
  }
}
```

#### 6. Get Recording URL
```
GET /api/zoom/meetings/:appointmentId/recording
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "recordingUrl": "https://zoom.us/rec/play/...",
    "recordingFileUrl": "https://zoom.us/rec/download/...",
    "recordingStatus": "COMPLETED",
    "recordingDuration": 1800,
    "recordingFileSize": 52428800
  }
}
```

#### 7. Cancel Meeting
```
POST /api/zoom/meetings/:appointmentId/cancel
```

**Response (200):**
```json
{
  "success": true,
  "message": "Meeting cancelled.",
  "data": {
    "status": "CANCELLED"
  }
}
```

#### 8. List Doctor Meetings
```
GET /api/zoom/meetings/doctor/:doctorId?page=1&limit=20
```

#### 9. List Patient Meetings
```
GET /api/zoom/meetings/patient/:patientId?page=1&limit=20
```

#### 10. Zoom Webhook (Recording Completed)
```
POST /api/zoom/webhooks/recording
```

This endpoint is called by Zoom when a cloud recording is ready. It automatically saves the recording URL to the database.

---

## Error Handling

All errors follow this format:
```json
{
  "success": false,
  "error": "Human-readable error message",
  "code": "ERROR_CODE"
}
```

### Error Codes

| Code | HTTP Status | Description |
|------|-------------|-------------|
| `MISSING_PARAMS` | 400 | Required parameters missing |
| `APPOINTMENT_NOT_FOUND` | 404 | Appointment does not exist |
| `MEETING_NOT_FOUND` | 404 | No Zoom meeting for this appointment |
| `MEETING_CANCELLED` | 410 | Meeting has been cancelled |
| `MEETING_EXPIRED` | 410 | Meeting link has expired (24h+) |
| `NETWORK_FAILURE` | — | Client-side network error |
| `AUTH_FAILURE` | 401 | User authentication failed |

### Client-Side Error Handling (VideoCallScreen)

The [`VideoCallScreen.tsx`](apps/mobile/src/screens/VideoCallScreen.tsx) handles all error scenarios:

- **Network Failure**: Shows "Unable to connect to the server" with retry option
- **Invalid Meeting**: Shows "Meeting not found" with contact support message
- **Meeting Expired**: Shows "Meeting has expired" with booking suggestion
- **Auth Failure**: Shows "Session expired" with login redirect
- **Recording Failure**: Gracefully degrades — meeting ends normally, recording status marked as FAILED

---

## Zoom Web SDK Flow

The [`zoom-meeting.html`](apps/mobile/assets/zoom-meeting.html) template is loaded inside a React Native WebView. Here's the flow:

1. **WebView Ready**: Sends `WEBVIEW_READY` message to React Native
2. **React Native → WebView**: Sends `MEETING_CONFIG` with meeting details
3. **WebView**: Initializes Zoom Web SDK with `ZoomMtg.join()`
4. **Meeting Joined**: Sends `MEETING_JOINED` → starts the call timer
5. **Meeting Error**: Sends `MEETING_ERROR` → shows error UI
6. **User Taps "End"**: Sends `END_MEETING` → calls API to end + save recording
7. **User Taps "Go Back"**: Sends `GO_BACK` → navigates away

---

## Cloud Recording

Cloud recording is enabled by default when creating meetings:

```json
"settings": {
  "auto_recording": "cloud",
  "recording": {
    "auto_recording": "cloud",
    "cloud_recording": true,
    "cloud_recording_download": true
  }
}
```

After a meeting ends:
1. The `endMeeting` API is called
2. The server automatically fetches recording URLs from Zoom
3. Recording URLs are saved to the `ZoomMeeting` document
4. A Zoom webhook (`recording.completed`) can also trigger recording save

---

## Development Notes

- **Without Zoom credentials**: The API will return errors when trying to create meetings. Set valid `ZOOM_CLIENT_ID`, `ZOOM_CLIENT_SECRET`, `ZOOM_ACCOUNT_ID` in `.env`.
- **Zoom SDK Key**: The `ZOOM_SDK_KEY` and `ZOOM_SDK_SECRET` are used by the Web SDK in the HTML template. These must be from a **General App** (not Server-to-Server).
- **WebView on Android**: The Zoom HTML file should be placed in `android/app/src/main/assets/` for the `file:///android_asset/` path to work.
- **WebView on iOS**: The HTML file is served from the app bundle using `file:///assets/zoom-meeting.html`.

---

## Testing

1. **Create a test appointment** via the web app or API
2. **Log in** to the mobile app as the patient
3. **Navigate** to Appointments → tap "Join Video Call"
4. The meeting should open inside the app with Zoom Web SDK
5. **End the call** → recording URL is saved automatically
6. **Check recording** via `GET /api/zoom/meetings/:appointmentId/recording`