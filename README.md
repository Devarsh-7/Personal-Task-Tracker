# Personal Task Tracker

A lightweight, high-performance, and responsive MERN stack web application designed to help individuals manage daily personal tasks with ease. The app features a premium dashboard using glassmorphism styling, real-time stats overview, robust filtering and sorting, and inline updates.

---

## Features

- **Interactive Dashboard**: A real-time stats panel summarizing Total, Pending, In Progress, Completed, and Overdue tasks.
- **Inline Status Updates**: Change task status (Pending, In Progress, Completed) directly inside the task card without reloads.
- **Priority and Deadline Badges**: Color-coded badges for task priorities (High, Medium, Low) and explicit "Overdue" indicators for tasks past their due dates.
- **Combinable Filters & Sorting**: Filter tasks by status and priority concurrently, and sort them dynamically by due date, priority, or creation date.
- **Full Form Validation**: Client-side character length tracking (max 100 characters for titles, 300 characters for descriptions) and due date checks, paired with server-side API schema validation.
- **Responsive Layout**: Designed using Tailwind CSS to look stunning on mobile, tablet, and desktop screens.

---

## Tech Stack

- **Frontend**: React.js, Tailwind CSS (v4), Axios, Lucide Icons, Vite (build tool)
- **Backend**: Node.js, Express.js, Mongoose (MongoDB ODM)
- **Database**: MongoDB (Atlas or local instance)

---

## Getting Started

### Prerequisites
- Node.js (v18+)
- npm (v9+)
- MongoDB database (local or Atlas)

### Setup Instructions

#### 1. Clone the repository
```bash
git clone https://github.com/your-username/personal-task-tracker.git
cd personal-task-tracker
```

#### 2. Backend Configuration
1. Navigate to the `server/` directory:
   ```bash
   cd server
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file based on `.env.example` and set your MongoDB URI:
   ```env
   MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/task_tracker
   PORT=5000
   ```
4. Start the backend development server:
   ```bash
   npm run dev
   ```

#### 3. Frontend Configuration
1. Navigate to the `client/` directory:
   ```bash
   cd ../client
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file based on `.env.example` and set the backend API URL:
   ```env
   VITE_API_BASE_URL=http://localhost:5000/api
   ```
4. Start the frontend development server:
   ```bash
   npm run dev
   ```

Open your browser and navigate to `http://localhost:5173` to run the application locally.
