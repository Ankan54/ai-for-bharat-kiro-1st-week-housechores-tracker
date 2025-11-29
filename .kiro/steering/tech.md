# Technology Stack

## Frontend

- **Framework**: React 18 with Vite as the build tool
- **Styling**: TailwindCSS with PostCSS and Autoprefixer
- **Drag & Drop**: @dnd-kit/core and @dnd-kit/sortable
- **Language**: JavaScript (JSX)

### Frontend Commands

```bash
cd chore-board/frontend
npm install              # Install dependencies
npm run dev              # Start dev server (http://localhost:5173)
npm run build            # Production build
npm run preview          # Preview production build
```

## Backend

- **Framework**: FastAPI (Python)
- **Database**: SQLite with context manager pattern
- **Validation**: Pydantic models
- **Server**: Uvicorn

### Backend Commands

```bash
cd chore-board/backend
python -m venv venv                    # Create virtual environment
venv\Scripts\activate                  # Activate venv (Windows)
pip install -r requirements.txt        # Install dependencies
uvicorn main:app --reload             # Start dev server (http://localhost:8000)
```

## API Communication

- Frontend communicates with backend via REST API at `http://localhost:8000/api`
- CORS configured to allow requests from `http://localhost:5173`
- All API endpoints prefixed with `/api`

## Development Setup

1. Start backend server first (port 8000)
2. Start frontend dev server (port 5173)
3. Database auto-initializes with sample data on first run
