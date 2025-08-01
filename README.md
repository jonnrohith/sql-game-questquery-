# QueryCraft - SQL Learning Game 🎮

A modern, interactive web application designed to help users master SQL through gamified learning experiences. Built with React, Node.js, and PostgreSQL.

## 🚀 Features

### 🎯 Multiple Learning Modes
- **Dashboard**: Track your progress, level up, and view achievements
- **Query Builder**: Learn SQL with drag-and-drop query building and visual feedback
- **Database Detective**: Solve mysteries using SQL investigations with real scenarios
- **Speed Challenge**: Test your SQL skills under time pressure with strict syntax validation
- **SQL Playground**: Free-form practice with real database tables

### 🏆 Gamification Elements
- **XP System**: Earn experience points for completing challenges
- **Level Progression**: Level up every 1000 XP points
- **Achievements**: Unlock achievements as you master different SQL concepts
- **Progress Tracking**: Monitor your learning journey with detailed statistics

### 🎨 Modern UI/UX
- **Responsive Design**: Works seamlessly on desktop and mobile devices
- **Beautiful Animations**: Smooth transitions and engaging visual feedback
- **Dark/Light Theme**: Modern interface with gradient backgrounds
- **Interactive Components**: Drag-and-drop tools and real-time feedback

## 🛠️ Tech Stack

### Frontend
- **React 18** with Vite for fast development
- **React Router** for navigation
- **Tailwind CSS** for styling
- **Framer Motion** for animations
- **Lucide React** for icons
- **Radix UI** for accessible components

### Backend
- **Node.js** with Express.js
- **PostgreSQL** database
- **JWT** for authentication
- **bcryptjs** for password hashing
- **CORS** and **Helmet** for security

## 📋 Prerequisites

Before running this application, make sure you have:

- **Node.js** (v16 or higher)
- **PostgreSQL** (v12 or higher)
- **npm** or **yarn** package manager

## 🚀 Installation & Setup

### 1. Clone the Repository
```bash
git clone <your-repository-url>
cd "SQL Game"
```

### 2. Install Dependencies
```bash
# Install frontend dependencies
npm install

# Install backend dependencies
cd backend
npm install
cd ..
```

### 3. Database Setup
```bash
# Start PostgreSQL (if not already running)
# On macOS with Homebrew:
brew services start postgresql

# Create the database
createdb querycraft

# Set up the database schema
psql -d querycraft -f database_setup.sql
```

### 4. Environment Configuration
Create a `.env` file in the `backend` directory:
```env
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
PORT=3001
CORS_ORIGIN=http://localhost:5173
DB_HOST=localhost
DB_PORT=5432
DB_NAME=querycraft
DB_USER=your_postgres_username
DB_PASSWORD=your_postgres_password
```

### 5. Start the Application
```bash
# Start the backend server (in one terminal)
cd backend
npm start

# Start the frontend development server (in another terminal)
npm run dev
```

The application will be available at:
- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:3001

## 🎮 How to Play

### Getting Started
1. **Sign Up/Login**: Create an account or log in to save your progress
2. **Choose Your Mode**: Select from 5 different learning modes
3. **Complete Challenges**: Solve SQL problems and earn XP
4. **Track Progress**: Monitor your improvement on the dashboard

### Learning Modes

#### 🧩 Query Builder
- **Beginner-friendly** drag-and-drop interface
- **Visual feedback** for query construction
- **Step-by-step** learning with hints
- **3 progressive challenges** to master basic SQL

#### 🕵️ Database Detective
- **Real-world scenarios** to solve with SQL
- **3 mystery cases** of increasing difficulty
- **Flexible validation** based on results, not exact syntax
- **Story-driven** learning experience

#### ⚡ Speed Challenge
- **Timed challenges** to test your SQL skills
- **Strict syntax validation** for exact SQL formatting
- **Multiple choice** and **free-form** questions
- **Performance tracking** with accuracy and speed metrics

#### 🎯 SQL Playground
- **Free-form practice** with real database tables
- **Sample data** for experimentation
- **Safe environment** for learning and testing
- **No time pressure** or scoring

## 📊 Database Schema

The application includes sample data tables for learning:

### Users Table
```sql
CREATE TABLE users_sample (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100),
  email VARCHAR(100),
  age INTEGER,
  department VARCHAR(50),
  salary DECIMAL(10,2),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Orders Table
```sql
CREATE TABLE orders_sample (
  id SERIAL PRIMARY KEY,
  user_id INTEGER,
  product_name VARCHAR(100),
  quantity INTEGER,
  price DECIMAL(10,2),
  order_date DATE,
  status VARCHAR(20)
);
```

### Products Table
```sql
CREATE TABLE products_sample (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100),
  category VARCHAR(50),
  price DECIMAL(10,2),
  stock_quantity INTEGER,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

## 🔧 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user

### Games & Progress
- `GET /api/games/progress` - Get user progress
- `PUT /api/games/progress` - Update user progress
- `GET /api/games/sessions` - Get game sessions
- `POST /api/games/sessions` - Create game session
- `GET /api/games/challenges` - Get SQL challenges
- `POST /api/games/execute-query` - Execute SQL query (playground)

## 🎯 Learning Objectives

### Beginner Level
- Basic SELECT statements
- WHERE clauses and conditions
- ORDER BY for sorting
- Simple filtering

### Intermediate Level
- JOIN operations
- Aggregate functions (COUNT, AVG, SUM)
- GROUP BY and HAVING
- Complex WHERE conditions

### Advanced Level
- Subqueries
- Window functions
- Date/time operations
- Performance optimization

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **React Team** for the amazing framework
- **Vite** for the fast build tool
- **Tailwind CSS** for the utility-first CSS framework
- **PostgreSQL** for the robust database system

## 📞 Support

If you encounter any issues or have questions:
1. Check the [Issues](https://github.com/yourusername/querycraft/issues) page
2. Create a new issue with detailed information
3. Include your environment details and error messages

---

**Happy SQL Learning! 🎉**

*Built with ❤️ for the SQL learning community* 