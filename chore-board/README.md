# Family Chore Board 🏠

A simple, visual chore management board for families. Drag and drop tasks between columns, assign to family members, and track completion.

## Features

- 📋 Kanban-style board (To Do, In Progress, Done)
- 👨‍👩‍👧‍👦 Family member assignment with color coding
- 🎯 Drag and drop chore cards between columns
- 📅 Due dates with overdue indicators
- ⏱️ Time estimates for tasks
- 🔍 Filter by family member
- 📊 Dashboard with performance metrics
- 🎨 Modern UI with gradient header and card-based design

## Tech Stack

**Frontend:**
- React 18 with Vite
- TailwindCSS for styling
- @dnd-kit for drag-and-drop
- Plus Jakarta Sans & Inter fonts

**Backend:**
- FastAPI (Python)
- SQLite database

## Quick Start with Docker

### Development Mode (with hot-reload)

```bash
cd chore-board
docker-compose -f docker-compose.dev.yml up
```

- Frontend: http://localhost:5173
- Backend API: http://localhost:8000
- API Docs: http://localhost:8000/docs

### Production Mode

```bash
cd chore-board
docker-compose up -d
```

- Application: http://localhost:8000

## Local Development Setup

### Backend Setup

1. Navigate to the backend folder:
```bash
cd chore-board/backend
```

2. Create a virtual environment:
```bash
python -m venv venv
venv\Scripts\activate  # Windows
source venv/bin/activate  # Mac/Linux
```

3. Install dependencies:
```bash
pip install -r requirements.txt
```

4. Run the FastAPI server:
```bash
uvicorn main:app --reload
```

The API will be available at `http://localhost:8000`

### Frontend Setup

1. Navigate to the frontend folder:
```bash
cd chore-board/frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

The app will be available at `http://localhost:5173`

## Usage

1. **Add a Chore**: Click the "+ Add Chore" button, fill in the details, and submit
2. **Assign Tasks**: Select a family member from the dropdown when creating a chore
3. **Move Tasks**: Drag chore cards between columns or use the dropdown to update status
4. **Filter View**: Click on family member chips to see only their tasks
5. **View Dashboard**: Click "📊 Dashboard" to see statistics and performance metrics
6. **Delete Tasks**: Hover over a chore card and click the × button to remove it

## Default Family Members

The app comes pre-populated with sample family members and demo tasks:
- Mom (Red - #FF6B6B)
- Dad (Teal - #4ECDC4)
- Alex (Yellow - #FFE66D)
- Sam (Green - #95E1D3)

## API Endpoints

- `GET /api/family-members` - List all family members
- `POST /api/family-members` - Add a new family member
- `GET /api/chores` - Get all chores (optional: `?assigned_to=member_id`)
- `POST /api/chores` - Create new chore
- `PATCH /api/chores/{id}` - Update chore
- `DELETE /api/chores/{id}` - Delete chore

## Database

SQLite database is automatically created on first run with:
- `family_members` table - Stores family member info and colors
- `chores` table - Stores all chore data with status, assignments, and dates

Database location:
- Local development: `backend/chores.db`
- Docker: `data/chores.db` (persisted volume)

## Docker Commands

```bash
# Development mode with hot-reload
docker-compose -f docker-compose.dev.yml up

# Production mode
docker-compose up -d

# View logs
docker-compose logs -f

# Stop containers
docker-compose down

# Rebuild containers
docker-compose build --no-cache
```

## Project Structure

```
chore-board/
├── backend/              # FastAPI backend
│   ├── main.py          # API routes and database logic
│   └── requirements.txt # Python dependencies
├── frontend/            # React frontend
│   ├── src/
│   │   ├── components/  # React components
│   │   ├── App.jsx      # Main app component
│   │   └── index.css    # Global styles
│   ├── index.html       # HTML entry point
│   └── package.json     # Node dependencies
├── data/                # Persistent database storage (Docker)
├── Dockerfile           # Production Docker image
├── Dockerfile.dev       # Development Docker image
├── docker-compose.yml   # Production compose file
└── docker-compose.dev.yml # Development compose file
```

## Environment Variables

- `DATABASE_PATH` - Path to SQLite database (default: `chores.db`)
- `VITE_API_URL` - Backend API URL for frontend (default: `http://localhost:8000`)

## License

MIT
