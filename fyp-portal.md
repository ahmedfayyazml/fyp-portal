=== Project Overview & Goal ===
You are a senior full-stack engineer. Build a Final Year Project (FYP) Supervision Portal — a role-based web application where university students submit work and track progress, and supervisors manage all their students from a Kanban dashboard.

This must be production-ready, fully functional, and deployable in a single session. Do not scaffold or leave TODOs. Write every file completely.

=== Tech Stack (Non-negotiable) ===
Framework:      Next.js 14 (App Router, TypeScript)
Database:       MongoDB Atlas M0 Free Tier via Mongoose
Auth:           NextAuth.js v5 (JWT strategy, custom credentials provider)
Styling:        Tailwind CSS (pre-configured)
File/Video:     Cloudinary Free Tier (direct presigned upload — never proxy through Vercel)
Real-time:      Socket.io on a SEPARATE Express server (hosted on Render — NOT inside Next.js)
Deployment:     Next.js → Vercel | Socket server → Render

Constraints:
- No paid services. Every piece must run on free tiers.
- Do not use socket.io inside Next.js API routes (serverless = no persistent connection).
- Never stream large files through Vercel (100MB limit — use Cloudinary presigned URLs).

=== Folder Structure ===
fyp-portal/
├── app/
│   ├── page.tsx                         ← Public landing + login page
│   ├── layout.tsx                       ← Root layout with SessionProvider
│   ├── (auth)/
│   │   └── login/page.tsx              ← Login form (Client Component)
│   ├── (student)/
│   │   └── dashboard/
│   │       ├── page.tsx                ← Student dashboard (Server Component)
│   │       ├── submit/page.tsx         ← Task submission form
│   │       └── chat/page.tsx           ← Chat UI (Client Component)
│   ├── (supervisor)/
│   │   └── dashboard/
│   │       ├── page.tsx                ← Kanban board (Client Component)
│   │       ├── students/[id]/page.tsx  ← Individual student detail view
│   │       └── chat/[studentId]/page.tsx
│   └── api/
│       ├── auth/[...nextauth]/route.ts ← NextAuth handler
│       ├── upload/route.ts             ← Cloudinary presigned URL generator
│       ├── submissions/route.ts        ← GET/POST submissions
│       ├── tasks/route.ts              ← Supervisor creates/updates tasks
│       ├── kanban/route.ts             ← Drag-drop stage updates
│       └── notifications/route.ts     ← Mark read / fetch
├── socket-server/
│   ├── index.js                        ← Standalone Express + Socket.io server
│   └── package.json
├── lib/
│   ├── db.ts                           ← Mongoose connection singleton
│   ├── auth.ts                         ← NextAuth config + role guard helpers
│   └── cloudinary.ts                  ← Presigned URL generation logic
├── models/
│   ├── User.ts
│   ├── Task.ts
│   ├── Submission.ts
│   ├── Message.ts
│   └── Notification.ts
├── components/
│   ├── KanbanBoard.tsx                 ← drag-and-drop (dnd-kit)
│   ├── ChatWindow.tsx                  ← socket.io client component
│   ├── FileUploader.tsx               ← Cloudinary direct upload
│   ├── NotificationBell.tsx
│   ├── ProgressTimeline.tsx
│   └── SubmissionCard.tsx
├── scripts/
│   └── seed.ts                         ← Creates first supervisor account
├── middleware.ts                        ← Route protection by role
└── .env.local.example

=== MongoDB Schemas ===
--- User ---
{
  name: String,
  email: String (unique),
  password: String (bcrypt hashed),
  role: enum ['student', 'supervisor'],
  supervisorId: ObjectId (ref: User) — only on students,
  createdAt: Date
}

--- Task ---
{
  title: String,
  description: String,
  assignedTo: ObjectId (ref: User),            ← student
  createdBy: ObjectId (ref: User),             ← supervisor
  stage: enum ['proposal', 'literature', 'methodology', 'draft', 'revision', 'final'],
  deadline: Date,
  priority: enum ['low', 'medium', 'high'],
  status: enum ['pending', 'in_progress', 'submitted', 'approved', 'rejected'],
  supervisorFeedback: String,
  createdAt: Date
}

--- Submission ---
{
  taskId: ObjectId (ref: Task),
  studentId: ObjectId (ref: User),
  fileUrl: String,                              ← Cloudinary URL
  fileType: enum ['pdf', 'video', 'image', 'doc'],
  publicId: String,                             ← Cloudinary public_id for deletion
  comment: String,
  submittedAt: Date
}

--- Message ---
{
  senderId: ObjectId (ref: User),
  receiverId: ObjectId (ref: User),
  content: String,
  read: Boolean (default false),
  createdAt: Date
}

--- Notification ---
{
  userId: ObjectId (ref: User),
  type: enum ['submission', 'feedback', 'approval', 'rejection', 'message', 'deadline'],
  message: String,
  relatedId: ObjectId,                          ← taskId or messageId
  read: Boolean (default false),
  createdAt: Date
}

=== Auth & Role Protection ===
NextAuth.js v5 configuration:
- Use CredentialsProvider with email + password
- On login: verify bcrypt password, attach { id, role, name } to JWT token
- Expose role in session via callbacks: jwt() and session()

middleware.ts (protects routes before rendering):
- /student/* → redirect to /login if no session OR role !== 'student'
- /supervisor/* → redirect to /login if no session OR role !== 'supervisor'
- /api/* → check session and role in each route handler

Helper: lib/auth.ts must export:
- getServerSession() wrapper
- requireRole(role) — throws 401 if role mismatch
- Use this in every Server Component and API route

=== Student Dashboard Features ===
Page: app/(student)/dashboard/page.tsx (Server Component — fetch from DB server-side)

Sections to render:
1. PROGRESS TIMELINE
   - Visual horizontal stepper: Proposal → Literature Review → Methodology → Draft → Revision → Final
   - Current stage highlighted. Completed stages checkmarked.
   - Pull current stage from the student's most recent active Task.

2. TASK LIST
   - Cards showing: title, deadline, priority badge, status badge
   - Deadline countdown (e.g. "5 days left" / "Overdue" in red)
   - Each card has a "Submit Work" button → opens submission form

3. SUBMISSION FORM (Client Component)
   - Fields: task selection dropdown, comment textarea, file upload (FileUploader component)
   - FileUploader flow:
     a. Call POST /api/upload → get Cloudinary presigned URL + signature
     b. Upload file directly from browser to Cloudinary (no server proxy)
     c. On success, save { fileUrl, publicId, taskId, comment } to POST /api/submissions
   - Accept: PDF, DOCX, MP4, PNG, JPG. Max size guidance shown to user.

4. NOTIFICATIONS PANEL
   - Bell icon in header. Dot badge for unread count.
   - Dropdown shows: feedback received, task approved/rejected, deadline reminders
   - Mark all as read button → PATCH /api/notifications

5. CHAT (Client Component)
   - Simple two-pane layout: message history (scrollable) + input box + send button
   - Connect to Socket server on Render via: const socket = io(process.env.NEXT_PUBLIC_SOCKET_URL)
   - Emit: socket.emit('send_message', { senderId, receiverId, content })
   - Listen: socket.on('receive_message', handler)
   - Persist every message to MongoDB via POST /api/messages

=== Supervisor Kanban Board ===
Page: app/(supervisor)/dashboard/page.tsx (Client Component — needs drag interaction)

KANBAN BOARD (dnd-kit library):
- Columns = FYP stages: Proposal | Literature | Methodology | Draft | Revision | Final
- Each column shows student cards (max 5 students per supervisor)
- Student card shows: name, avatar initials, current task title, deadline, priority badge, submission indicator
- Drag a student card between columns → PATCH /api/kanban with { studentId, newStage }
- On drop, optimistically update UI then confirm with server response

STUDENT DETAIL MODAL (click on card):
- Slide-in panel (not new page) showing:
  a. Student profile + contact
  b. Full task history with submission files (clickable links to Cloudinary)
  c. Feedback input: textarea + "Approve" / "Reject" / "Send Feedback" buttons
     → PATCH /api/tasks/:id with { status, supervisorFeedback }
     → Creates a Notification for the student automatically
  d. Deadline editor: date picker → PATCH /api/tasks/:id

SUPERVISOR ACTIONS PANEL:
- "Create Task" button → modal form: assign to student, title, description, stage, deadline, priority
- "View All Submissions" → table of recent submissions across all students, sorted by date
- "Deadline Alerts" → sidebar list of tasks due within 7 days (highlight in amber)

CHAT:
- Per-student chat tab at bottom of student detail modal
- Same Socket.io setup as student side
- Supervisor sees all conversations; clicking student switches active chat room
- room = studentId + supervisorId combined as a string key

NOTIFICATIONS:
- Real-time: when a student submits work, supervisor gets a socket event → toast notification appears
- socket.on('new_submission', handler) → show toast + update Kanban badge

=== Socket Server (Render) ===
File: socket-server/index.js

const express = require('express')
const http = require('http')
const { Server } = require('socket.io')
const cors = require('cors')

const app = express()
app.use(cors({ origin: process.env.NEXT_PUBLIC_APP_URL }))
const server = http.createServer(app)
const io = new Server(server, { cors: { origin: '*' } })

io.on('connection', (socket) => {
  socket.on('join_room', (roomId) => socket.join(roomId))

  socket.on('send_message', async ({ senderId, receiverId, content, roomId }) => {
    io.to(roomId).emit('receive_message', { senderId, content, createdAt: new Date() })
    // POST to Next.js /api/messages to persist (use fetch with internal API key header)
  })

  socket.on('new_submission', ({ supervisorId, studentName, taskTitle }) => {
    io.to('supervisor_' + supervisorId).emit('new_submission', { studentName, taskTitle })
  })

  socket.on('disconnect', () => console.log('client disconnected'))
})

server.listen(process.env.PORT || 4000)

Deploy instructions:
- Push socket-server/ to its own GitHub repo (or subfolder)
- Connect to Render.com → New Web Service → Free tier
- Set env: NEXT_PUBLIC_APP_URL = your Vercel URL
- Set start command: node index.js

=== Cloudinary Upload Flow ===
lib/cloudinary.ts:
- Install: npm install cloudinary
- Use v2 SDK
- Export generatePresignedUrl(folder: string): { url, signature, timestamp, api_key, cloud_name }
- Signature = SHA1 of (folder + timestamp + upload_preset + api_secret)

app/api/upload/route.ts:
- POST handler
- Verify session (student only)
- Call generatePresignedUrl('fyp-portal/student_id')
- Return { url, fields } to frontend

FileUploader.tsx (Client Component):
- Accept file input
- On file select: POST /api/upload to get presigned data
- Use FormData to POST directly to Cloudinary endpoint:
  https://api.cloudinary.com/v1_1/{cloud_name}/auto/upload
- Include: file, api_key, timestamp, signature, folder
- On success: receive { secure_url, public_id } → pass up to parent form
- Show progress bar during upload (use XMLHttpRequest with onprogress, not fetch)

Accepted formats:
- PDF, DOCX → resource_type: 'raw'
- MP4, MOV → resource_type: 'video'
- PNG, JPG → resource_type: 'image'

=== Seed Script & First Login ===
File: scripts/seed.ts

Purpose: Creates the first supervisor account so the app is immediately usable.

Steps:
1. Connect to MongoDB using MONGODB_URI from .env
2. Hash a default password with bcrypt (rounds: 10)
3. Upsert a User with:
   { name: 'Dr. Admin', email: 'supervisor@fyp.com', password: hashedPw, role: 'supervisor' }
4. Create 2 sample student accounts linked to this supervisor
5. Create sample tasks in various stages for each student
6. Log credentials to console on completion

Run with: npx ts-node scripts/seed.ts

First login:
  Supervisor: supervisor@fyp.com / password123
  Student 1:  student1@fyp.com / password123
  Student 2:  student2@fyp.com / password123

=== Environment Variables ===
# .env.local (Next.js)
MONGODB_URI=mongodb+srv://...
NEXTAUTH_SECRET=generate-with-openssl-rand-base64-32
NEXTAUTH_URL=http://localhost:3000

CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

NEXT_PUBLIC_SOCKET_URL=https://your-render-app.onrender.com
NEXT_PUBLIC_APP_URL=https://your-vercel-app.vercel.app

# socket-server/.env (Render)
PORT=4000
NEXT_PUBLIC_APP_URL=https://your-vercel-app.vercel.app
NEXT_INTERNAL_API_KEY=a-secret-key-for-socket-to-next-communication

=== Build Order (Follow This Exactly) ===
1. Setup Next.js project with TypeScript + Tailwind
2. Configure MongoDB connection (lib/db.ts) + all Mongoose models
3. Set up NextAuth.js with CredentialsProvider + JWT + role in token
4. Build middleware.ts for route protection
5. Run seed script — confirm login works for both roles
6. Build Student Dashboard (Server Component, hardcoded data first)
7. Build Submission form + Cloudinary upload flow
8. Build Supervisor Kanban board with dnd-kit (mock data first)
9. Wire Kanban to real MongoDB via /api/kanban
10. Build task approval/feedback flow (modal + API)
11. Set up Socket server (socket-server/index.js) — test locally
12. Build Chat components (student + supervisor) wired to socket
13. Build Notifications (DB + bell UI + real-time socket events)
14. Build Progress Timeline component
15. Build Deadline Alerts panel for supervisor
16. End-to-end test: student submits → supervisor gets notified → approves → student sees update
17. Deploy: Socket server to Render first → copy URL → deploy Next.js to Vercel