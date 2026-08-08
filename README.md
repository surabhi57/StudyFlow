# StudyFlow - Adaptive Study Planner Backend API

StudyFlow is an **adaptive study planner backend API** designed for college students. It intelligently ranks topics and automatically builds personalized daily study schedules based on exam proximity, topic difficulty, remaining workload, overdue tasks, and user availability.

---

## 🌟 Key Features

1. **Adaptive Priority Algorithm**: Dynamic priority scoring formula that factors in:
   - 📅 **Exam Proximity**: Exponential urgency boost for upcoming exam dates & exam weight (1-5).
   - ⚡ **Topic Difficulty**: Scale 1 to 5 to prioritize tougher concepts early.
   - ⏳ **Remaining Workload**: Ratio of estimated vs. completed study minutes.
   - ⚠️ **Overdue Tasks Penalty**: Boost multiplier for past missed tasks.
   - 🎯 **Mastery Urgency**: High priority for unstarted topics, 0 priority for mastered topics.

2. **Automated Daily Schedule Generator**:
   - Reschedules missed past tasks automatically.
   - Allocates optimal study blocks (e.g., 25–60 min chunks) up to user's daily budget (`availableHoursPerDay`).

3. **JWT Authentication & User Preferences**:
   - Secure registration, login, profile management, and customizable study budget & Pomodoro timer settings.

4. **Pomodoro Session Tracking & Analytics**:
   - Record active study sessions and Pomodoro intervals.
   - Updates topic progress, total study hours, and streak counter in real-time.
   - Daily & weekly breakdown analytics endpoints.

5. **AI Study Assistant (Gemini API & Fallback Engine)**:
   - Provides personalized academic advice, revision strategies, and milestone planning.
   - Seamlessly falls back to an internal deterministic advisory engine if Gemini API key is omitted.

6. **Automated Midnight Cron Job**:
   - Runs daily at midnight to auto-reschedule missed tasks and update active topic priorities.

---

## 🏗️ Architecture & Technology Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB (via Mongoose ODM)
- **Authentication**: JSON Web Tokens (JWT) & bcryptjs password hashing
- **Automation**: `node-cron` for scheduled background tasks

---

## 🚀 Quick Start Guide

### 1. Environment Setup
Copy `.env.example` to `.env` (or configure your environment variables):

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://127.0.0.1:27017/studyflow
JWT_SECRET=studyflow_super_secret_jwt_key_2026
JWT_EXPIRE=30d
GEMINI_API_KEY=your_optional_gemini_api_key_here
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Seed Demo Data (Optional)
Populate the database with sample subjects, exams, topics, and study sessions:
```bash
npm run seed
```
> **Demo Credentials**:  
> **Email**: `alex@university.edu`  
> **Password**: `password123`

### 4. Run Server
Development mode (with nodemon):
```bash
npm run dev
```

Production mode:
```bash
npm start
```

---

## 📖 API Endpoints Reference

All authenticated endpoints require the `Authorization` header:
`Authorization: Bearer <JWT_TOKEN>`

### 🔐 Authentication (`/api/auth`)
| Method | Endpoint | Description | Auth Required |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register` | Register new user account | ❌ No |
| `POST` | `/api/auth/login` | Authenticate user & receive JWT | ❌ No |
| `GET` | `/api/auth/profile` | Get current user profile & streak info | ✅ Yes |
| `PUT` | `/api/auth/preferences` | Update study budget hours & Pomodoro lengths | ✅ Yes |

### 📚 Subjects (`/api/subjects`)
| Method | Endpoint | Description | Auth Required |
| --- | --- | --- | --- |
| `GET` | `/api/subjects` | Get all subjects with completion stats | ✅ Yes |
| `POST` | `/api/subjects` | Create a new subject | ✅ Yes |
| `GET` | `/api/subjects/:id` | Get subject details with associated topics/exams | ✅ Yes |
| `PUT` | `/api/subjects/:id` | Update subject details | ✅ Yes |
| `DELETE` | `/api/subjects/:id` | Delete subject & cascade delete topics/exams | ✅ Yes |

### 📝 Exams (`/api/exams`)
| Method | Endpoint | Description | Auth Required |
| --- | --- | --- | --- |
| `GET` | `/api/exams` | Get exams with days-remaining countdown | ✅ Yes |
| `POST` | `/api/exams` | Create exam (triggers priority recalculation) | ✅ Yes |
| `PUT` | `/api/exams/:id` | Update exam | ✅ Yes |
| `DELETE` | `/api/exams/:id` | Delete exam | ✅ Yes |

### 📖 Topics (`/api/topics`)
| Method | Endpoint | Description | Auth Required |
| --- | --- | --- | --- |
| `GET` | `/api/topics` | List topics (optional `?subjectId=`, `?status=`) | ✅ Yes |
| `GET` | `/api/topics/priority` | Get top priority topics ranked by adaptive score | ✅ Yes |
| `POST` | `/api/topics` | Create new topic with subtopics | ✅ Yes |
| `PUT` | `/api/topics/:id` | Update topic status, difficulty, or progress | ✅ Yes |
| `PATCH` | `/api/topics/:id/subtopics/:subtopicId` | Toggle subtopic completion | ✅ Yes |
| `DELETE` | `/api/topics/:id` | Delete topic | ✅ Yes |

### 📅 Schedules & Auto-Rescheduling (`/api/schedules`)
| Method | Endpoint | Description | Auth Required |
| --- | --- | --- | --- |
| `GET` | `/api/schedules/today` | Fetch/generate today's adaptive schedule | ✅ Yes |
| `POST` | `/api/schedules/generate` | Generate schedule for specific date | ✅ Yes |
| `POST` | `/api/schedules/reschedule` | Manually trigger missed task auto-rescheduling | ✅ Yes |
| `PATCH` | `/api/schedules/tasks/:id/status` | Mark task as `completed`, `missed`, or `pending` | ✅ Yes |

### ⏱️ Pomodoro Sessions & Analytics (`/api/sessions`)
| Method | Endpoint | Description | Auth Required |
| --- | --- | --- | --- |
| `POST` | `/api/sessions` | Log a completed study session (updates topic & streak) | ✅ Yes |
| `GET` | `/api/sessions/history` | Get recent study session logs | ✅ Yes |
| `GET` | `/api/sessions/analytics` | Get 7-day daily study time & subject progress chart data | ✅ Yes |

### 🤖 AI Study Assistant (`/api/ai`)
| Method | Endpoint | Description | Auth Required |
| --- | --- | --- | --- |
| `POST` | `/api/ai/recommendations` | Get personalized AI study strategy & recommendations | ✅ Yes |

---

## 🧮 Adaptive Priority Algorithm Math Formula

Topic Priority ($P$) is dynamically recomputed using:

$$P = S_{\text{exam}} + S_{\text{difficulty}} + S_{\text{workload}} + S_{\text{overdue}} + S_{\text{urgency}}$$

Where:
- $S_{\text{exam}} = \max(0, 50 - \text{daysUntilExam} \times 3) \times \text{examWeight}$
- $S_{\text{difficulty}} = \text{difficulty} \times 15$
- $S_{\text{workload}} = \left(\frac{\text{estimatedMinutes} - \text{completedMinutes}}{\text{estimatedMinutes}}\right) \times 40 + \text{RemainingBonus}$
- $S_{\text{overdue}} = \text{missedTaskCount} \times 25$
- $S_{\text{urgency}} = 25 \text{ for Not Started}, 15 \text{ for In Progress}, 0 \text{ for Mastered}$

---

## 🧪 Verification & Testing

Verify JavaScript code syntax and server initialization:
```bash
node --check server.js
```
Or run the seed script to test MongoDB interaction:
```bash
node scripts/seed.js
```
