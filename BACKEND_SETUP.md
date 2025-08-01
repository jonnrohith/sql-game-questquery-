# Backend Setup Guide - Making QueryCraft a Real Application

## 🎯 What Makes an Application "Real"

### Current State (Frontend Only)
- ✅ Beautiful UI with mock data
- ✅ Local storage for temporary persistence
- ✅ Static game challenges
- ❌ No real user accounts
- ❌ No persistent data
- ❌ No real SQL execution
- ❌ No multiplayer features

### Target State (Full Stack)
- ✅ Real user authentication
- ✅ Persistent database storage
- ✅ Real SQL query execution
- ✅ User progress tracking
- ✅ Achievement system
- ✅ Leaderboards
- ✅ Multiplayer features

## 🗄️ Database Schema

### Users Table
```sql
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  name VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  last_login TIMESTAMP
);
```

### User Progress Table
```sql
CREATE TABLE user_progress (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id),
  total_points INTEGER DEFAULT 0,
  current_level INTEGER DEFAULT 1,
  games_completed TEXT[],
  achievements JSONB,
  game_stats JSONB,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Game Sessions Table
```sql
CREATE TABLE game_sessions (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id),
  game_type VARCHAR(50) NOT NULL,
  difficulty VARCHAR(20),
  score INTEGER DEFAULT 0,
  queries_attempted INTEGER DEFAULT 0,
  queries_correct INTEGER DEFAULT 0,
  time_spent INTEGER DEFAULT 0,
  completed BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Challenges Table
```sql
CREATE TABLE challenges (
  id SERIAL PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  target_query TEXT NOT NULL,
  difficulty VARCHAR(20),
  points INTEGER DEFAULT 100,
  hint TEXT,
  category VARCHAR(50),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

## 🚀 Backend Implementation Options

### Option 1: Node.js + Express + PostgreSQL (Recommended)

#### Setup Steps:
1. **Create backend directory:**
```bash
mkdir backend
cd backend
npm init -y
```

2. **Install dependencies:**
```bash
npm install express cors bcryptjs jsonwebtoken pg dotenv
npm install --save-dev nodemon
```

3. **Basic Express server structure:**
```
backend/
├── src/
│   ├── routes/
│   │   ├── auth.js
│   │   ├── users.js
│   │   ├── games.js
│   │   └── challenges.js
│   ├── middleware/
│   │   ├── auth.js
│   │   └── validation.js
│   ├── models/
│   │   ├── User.js
│   │   ├── UserProgress.js
│   │   └── GameSession.js
│   ├── config/
│   │   └── database.js
│   └── app.js
├── package.json
└── .env
```

### Option 2: Supabase (Easiest - BaaS)

#### Setup Steps:
1. **Create Supabase project**
2. **Set up database tables**
3. **Configure authentication**
4. **Update frontend to use Supabase client**

#### Frontend Integration:
```bash
npm install @supabase/supabase-js
```

```javascript
// src/lib/supabase.js
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export const supabase = createClient(supabaseUrl, supabaseKey)
```

### Option 3: Python + FastAPI + PostgreSQL

#### Setup Steps:
1. **Create backend directory:**
```bash
mkdir backend
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install fastapi uvicorn sqlalchemy psycopg2-binary python-jose[cryptography] passlib[bcrypt] python-multipart
```

2. **Basic FastAPI structure:**
```
backend/
├── app/
│   ├── __init__.py
│   ├── main.py
│   ├── models.py
│   ├── schemas.py
│   ├── database.py
│   ├── auth.py
│   └── routers/
│       ├── auth.py
│       ├── users.py
│       └── games.py
├── requirements.txt
└── .env
```

## 🔐 Authentication Implementation

### JWT Token System
```javascript
// Backend - Generate token
const token = jwt.sign(
  { userId: user.id, email: user.email },
  process.env.JWT_SECRET,
  { expiresIn: '24h' }
);

// Frontend - Store token
localStorage.setItem('token', token);

// Frontend - Use token in requests
const response = await fetch('/api/user/progress', {
  headers: {
    'Authorization': `Bearer ${localStorage.getItem('token')}`
  }
});
```

## 🎮 Real SQL Execution

### SQL Query Validation & Execution
```javascript
// Backend - Safe SQL execution
const executeQuery = async (query, userId) => {
  // 1. Validate query syntax
  // 2. Check for dangerous operations
  // 3. Execute against test database
  // 4. Return results safely
  
  const result = await db.query(query);
  return {
    success: true,
    data: result.rows,
    rowCount: result.rowCount
  };
};
```

## 📊 Sample Data for Testing

### Insert Sample Challenges
```sql
INSERT INTO challenges (title, description, target_query, difficulty, points, hint) VALUES
('Your First SELECT', 'Select all columns from the users table', 'SELECT * FROM users', 'beginner', 100, 'Use SELECT * to get all columns'),
('Specific Columns', 'Select only name and email from users', 'SELECT name, email FROM users', 'beginner', 150, 'List column names separated by commas'),
('Adding Conditions', 'Find users older than 25', 'SELECT * FROM users WHERE age > 25', 'intermediate', 200, 'Use WHERE clause for conditions');
```

### Insert Sample Users Table
```sql
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100),
  email VARCHAR(100),
  age INTEGER,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO users (name, email, age) VALUES
('John Doe', 'john@example.com', 30),
('Jane Smith', 'jane@example.com', 25),
('Bob Johnson', 'bob@example.com', 35);
```

## 🌐 Deployment Options

### Frontend Deployment
- **Vercel** (Recommended for React)
- **Netlify**
- **GitHub Pages**

### Backend Deployment
- **Railway** (Easy PostgreSQL + Node.js)
- **Heroku**
- **DigitalOcean**
- **AWS/GCP/Azure**

### Database Hosting
- **Supabase** (PostgreSQL)
- **Railway** (PostgreSQL)
- **PlanetScale** (MySQL)
- **AWS RDS**

## 🚀 Quick Start with Supabase

1. **Create Supabase project**
2. **Run database migrations**
3. **Set up authentication**
4. **Update frontend entities to use Supabase**

```javascript
// Replace mock entities with real Supabase calls
export class UserProgress {
  static async create(data) {
    const { data: progress, error } = await supabase
      .from('user_progress')
      .insert([data])
      .select()
      .single();
    
    if (error) throw error;
    return progress;
  }
}
```

## 📈 Next Steps Priority

1. **Set up Supabase** (Easiest path to production)
2. **Implement real authentication**
3. **Replace mock entities with real database calls**
4. **Add real SQL query execution**
5. **Implement user progress tracking**
6. **Add achievement system**
7. **Create leaderboards**
8. **Deploy to production**

This will transform your beautiful frontend into a fully functional, production-ready SQL learning application! 