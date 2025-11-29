from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel
from typing import Optional, List
from datetime import date
import sqlite3
from contextlib import contextmanager
import os

app = FastAPI()

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:8000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Database path configuration
DB_PATH = os.getenv("DATABASE_PATH", "chores.db")

@contextmanager
def get_db():
    # Ensure data directory exists
    db_dir = os.path.dirname(DB_PATH)
    if db_dir and not os.path.exists(db_dir):
        os.makedirs(db_dir)
    
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    try:
        yield conn
    finally:
        conn.close()

def init_db():
    with get_db() as conn:
        conn.execute("""
            CREATE TABLE IF NOT EXISTS family_members (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                color TEXT NOT NULL
            )
        """)
        conn.execute("""
            CREATE TABLE IF NOT EXISTS chores (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                title TEXT NOT NULL,
                assigned_to INTEGER,
                status TEXT DEFAULT 'todo',
                due_date TEXT,
                estimated_minutes INTEGER,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (assigned_to) REFERENCES family_members(id)
            )
        """)
        
        # Add sample family members if empty
        cursor = conn.execute("SELECT COUNT(*) as count FROM family_members")
        if cursor.fetchone()["count"] == 0:
            conn.execute("INSERT INTO family_members (name, color) VALUES (?, ?)", ("Mom", "#FF6B6B"))
            conn.execute("INSERT INTO family_members (name, color) VALUES (?, ?)", ("Dad", "#4ECDC4"))
            conn.execute("INSERT INTO family_members (name, color) VALUES (?, ?)", ("Alex", "#FFE66D"))
            conn.execute("INSERT INTO family_members (name, color) VALUES (?, ?)", ("Sam", "#95E1D3"))
        
        # Add sample chores if empty
        cursor = conn.execute("SELECT COUNT(*) as count FROM chores")
        if cursor.fetchone()["count"] == 0:
            from datetime import datetime, timedelta
            today = datetime.now().date()
            yesterday = today - timedelta(days=1)
            tomorrow = today + timedelta(days=1)
            next_week = today + timedelta(days=7)
            
            sample_chores = [
                # To Do tasks
                ("Wash dishes", 1, "todo", str(today), 30),
                ("Vacuum living room", 2, "todo", str(tomorrow), 45),
                ("Take out trash", 3, "todo", str(today), 15),
                ("Water plants", 4, "todo", str(tomorrow), 15),
                ("Clean bathroom", 1, "todo", str(next_week), 60),
                ("Grocery shopping", 2, "todo", str(tomorrow), 120),
                
                # In Progress tasks
                ("Mow the lawn", 2, "in_progress", str(today), 60),
                ("Fold laundry", 1, "in_progress", str(today), 30),
                ("Organize garage", 3, "in_progress", str(next_week), 120),
                
                # Done tasks
                ("Make breakfast", 1, "done", str(today), 30),
                ("Walk the dog", 4, "done", str(today), 30),
                ("Clean kitchen", 2, "done", str(yesterday), 45),
                ("Do homework", 3, "done", str(yesterday), 60),
                
                # Overdue tasks
                ("Fix leaky faucet", 2, "todo", str(yesterday), 60),
                ("Return library books", 4, "todo", str(yesterday - timedelta(days=2)), 15),
            ]
            
            for chore in sample_chores:
                conn.execute(
                    "INSERT INTO chores (title, assigned_to, status, due_date, estimated_minutes) VALUES (?, ?, ?, ?, ?)",
                    chore
                )
        
        conn.commit()

init_db()

class FamilyMember(BaseModel):
    name: str
    color: str

class Chore(BaseModel):
    title: str
    assigned_to: int
    status: str = "todo"
    due_date: Optional[str] = None
    estimated_minutes: Optional[int] = None

class ChoreUpdate(BaseModel):
    title: Optional[str] = None
    assigned_to: Optional[int] = None
    status: Optional[str] = None
    due_date: Optional[str] = None
    estimated_minutes: Optional[int] = None

@app.get("/api/family-members")
def get_family_members():
    with get_db() as conn:
        members = conn.execute("SELECT * FROM family_members").fetchall()
        return [dict(m) for m in members]

@app.post("/api/family-members")
def create_family_member(member: FamilyMember):
    with get_db() as conn:
        cursor = conn.execute(
            "INSERT INTO family_members (name, color) VALUES (?, ?)",
            (member.name, member.color)
        )
        conn.commit()
        return {"id": cursor.lastrowid, **member.dict()}

@app.get("/api/chores")
def get_chores(assigned_to: Optional[int] = None):
    with get_db() as conn:
        if assigned_to:
            chores = conn.execute(
                "SELECT * FROM chores WHERE assigned_to = ?", (assigned_to,)
            ).fetchall()
        else:
            chores = conn.execute("SELECT * FROM chores").fetchall()
        return [dict(c) for c in chores]

@app.post("/api/chores")
def create_chore(chore: Chore):
    with get_db() as conn:
        cursor = conn.execute(
            """INSERT INTO chores (title, assigned_to, status, due_date, estimated_minutes)
               VALUES (?, ?, ?, ?, ?)""",
            (chore.title, chore.assigned_to, chore.status, chore.due_date, chore.estimated_minutes)
        )
        conn.commit()
        return {"id": cursor.lastrowid, **chore.dict()}

@app.patch("/api/chores/{chore_id}")
def update_chore(chore_id: int, chore: ChoreUpdate):
    with get_db() as conn:
        updates = {k: v for k, v in chore.dict().items() if v is not None}
        if not updates:
            raise HTTPException(400, "No fields to update")
        
        set_clause = ", ".join(f"{k} = ?" for k in updates.keys())
        values = list(updates.values()) + [chore_id]
        
        conn.execute(f"UPDATE chores SET {set_clause} WHERE id = ?", values)
        conn.commit()
        
        updated = conn.execute("SELECT * FROM chores WHERE id = ?", (chore_id,)).fetchone()
        return dict(updated) if updated else None

@app.delete("/api/chores/{chore_id}")
def delete_chore(chore_id: int):
    with get_db() as conn:
        conn.execute("DELETE FROM chores WHERE id = ?", (chore_id,))
        conn.commit()
        return {"message": "Chore deleted"}

# Serve static files in production (if static folder exists)
if os.path.exists("static"):
    app.mount("/", StaticFiles(directory="static", html=True), name="static")
