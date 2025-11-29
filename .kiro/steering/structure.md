# Project Structure

## Directory Layout

```
chore-board/
├── backend/              # FastAPI backend
│   ├── main.py          # API routes, database logic, Pydantic models
│   ├── requirements.txt # Python dependencies
│   ├── chores.db        # SQLite database (auto-generated)
│   └── venv/            # Python virtual environment
├── frontend/            # React frontend
│   ├── src/
│   │   ├── components/  # React components
│   │   │   ├── AddChoreModal.jsx      # Modal for creating chores
│   │   │   ├── BoardView.jsx          # Kanban board layout
│   │   │   ├── ChoreCard.jsx          # Individual chore card
│   │   │   ├── Dashboard.jsx          # Stats and analytics view
│   │   │   └── FamilyMemberFilter.jsx # Member filter chips
│   │   ├── App.jsx      # Main app component
│   │   ├── main.jsx     # React entry point
│   │   └── index.css    # Global styles with Tailwind directives
│   ├── index.html       # HTML entry point
│   ├── package.json     # Node dependencies and scripts
│   ├── vite.config.js   # Vite configuration
│   ├── tailwind.config.js  # Tailwind configuration
│   ├── postcss.config.js   # PostCSS configuration
│   └── node_modules/    # Node dependencies
└── README.md            # Project documentation
```

## Code Organization

### Backend (`backend/main.py`)

- Single-file backend with all logic in `main.py`
- Database initialization with sample data on startup
- Context manager pattern for database connections
- Pydantic models for request/response validation
- RESTful API endpoints under `/api` prefix

### Frontend Components

- **App.jsx**: Root component managing state and view switching
- **BoardView.jsx**: Kanban board with drag-and-drop columns
- **Dashboard.jsx**: Analytics view with stats and filters
- **ChoreCard.jsx**: Reusable card component with drag support
- **AddChoreModal.jsx**: Form modal for creating new chores
- **FamilyMemberFilter.jsx**: Filter chips for member selection

## Conventions

- Components use functional components with hooks
- State management via useState and useEffect
- API calls use native fetch API
- Inline styles used for dynamic colors (member colors)
- TailwindCSS utility classes for styling
- Gradient backgrounds for visual appeal
- Emoji icons for friendly UI elements
