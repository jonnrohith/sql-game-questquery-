-- QueryCraft Database Setup Script
-- PostgreSQL 17.4

-- Create the main database (if not exists)
-- Note: You may need to create this manually in AWS RDS console
-- Database name: querycraft

-- Users table for authentication
CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  name VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  last_login TIMESTAMP,
  is_active BOOLEAN DEFAULT TRUE
);

-- User progress tracking
CREATE TABLE IF NOT EXISTS user_progress (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  total_points INTEGER DEFAULT 0,
  current_level INTEGER DEFAULT 1,
  games_completed TEXT[],
  achievements JSONB DEFAULT '[]',
  game_stats JSONB DEFAULT '{
    "query_builder_completed": 0,
    "detective_cases_solved": 0,
    "speed_challenges_won": 0,
    "total_queries_written": 0
  }',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Game sessions tracking
CREATE TABLE IF NOT EXISTS game_sessions (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  game_type VARCHAR(50) NOT NULL,
  difficulty VARCHAR(20),
  score INTEGER DEFAULT 0,
  queries_attempted INTEGER DEFAULT 0,
  queries_correct INTEGER DEFAULT 0,
  time_spent INTEGER DEFAULT 0,
  completed BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- SQL Challenges
CREATE TABLE IF NOT EXISTS challenges (
  id SERIAL PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  target_query TEXT NOT NULL,
  difficulty VARCHAR(20),
  points INTEGER DEFAULT 100,
  hint TEXT,
  category VARCHAR(50),
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Sample data tables for SQL practice
CREATE TABLE IF NOT EXISTS users_sample (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100),
  email VARCHAR(100),
  age INTEGER,
  department VARCHAR(50),
  salary DECIMAL(10,2),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS orders_sample (
  id SERIAL PRIMARY KEY,
  user_id INTEGER,
  product_name VARCHAR(100),
  quantity INTEGER,
  price DECIMAL(10,2),
  order_date DATE,
  status VARCHAR(20)
);

CREATE TABLE IF NOT EXISTS products_sample (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100),
  category VARCHAR(50),
  price DECIMAL(10,2),
  stock_quantity INTEGER,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert sample data for SQL practice
INSERT INTO users_sample (name, email, age, department, salary) VALUES
('John Doe', 'john@example.com', 30, 'Engineering', 75000.00),
('Jane Smith', 'jane@example.com', 25, 'Marketing', 65000.00),
('Bob Johnson', 'bob@example.com', 35, 'Sales', 80000.00),
('Alice Brown', 'alice@example.com', 28, 'Engineering', 70000.00),
('Charlie Wilson', 'charlie@example.com', 32, 'HR', 60000.00),
('Diana Prince', 'diana@example.com', 29, 'Engineering', 72000.00),
('Eve Adams', 'eve@example.com', 31, 'Marketing', 68000.00),
('Frank Miller', 'frank@example.com', 27, 'Sales', 75000.00);

INSERT INTO products_sample (name, category, price, stock_quantity) VALUES
('Laptop Pro', 'Electronics', 1200.00, 50),
('Wireless Mouse', 'Electronics', 25.00, 200),
('Office Chair', 'Furniture', 150.00, 30),
('Coffee Mug', 'Kitchen', 15.00, 100),
('Desk Lamp', 'Furniture', 45.00, 75),
('USB Cable', 'Electronics', 10.00, 300),
('Notebook', 'Office', 8.00, 500),
('Water Bottle', 'Kitchen', 20.00, 150);

INSERT INTO orders_sample (user_id, product_name, quantity, price, order_date, status) VALUES
(1, 'Laptop Pro', 1, 1200.00, '2024-01-15', 'completed'),
(2, 'Wireless Mouse', 2, 25.00, '2024-01-16', 'completed'),
(3, 'Office Chair', 1, 150.00, '2024-01-17', 'pending'),
(1, 'Coffee Mug', 3, 15.00, '2024-01-18', 'completed'),
(4, 'Desk Lamp', 1, 45.00, '2024-01-19', 'shipped'),
(2, 'USB Cable', 5, 10.00, '2024-01-20', 'completed'),
(5, 'Notebook', 10, 8.00, '2024-01-21', 'pending'),
(3, 'Water Bottle', 2, 20.00, '2024-01-22', 'completed');

-- Insert SQL challenges
INSERT INTO challenges (title, description, target_query, difficulty, points, hint, category) VALUES
-- Beginner Challenges
('Your First SELECT', 'Select all columns from the users_sample table', 'SELECT * FROM users_sample', 'beginner', 100, 'Use SELECT * to get all columns', 'basic_select'),
('Specific Columns', 'Select only name and email from users_sample', 'SELECT name, email FROM users_sample', 'beginner', 150, 'List column names separated by commas', 'basic_select'),
('Adding Conditions', 'Find users older than 30', 'SELECT * FROM users_sample WHERE age > 30', 'intermediate', 200, 'Use WHERE clause for conditions', 'where_clause'),
('Ordering Results', 'Get all users ordered by age descending', 'SELECT * FROM users_sample ORDER BY age DESC', 'intermediate', 250, 'Use ORDER BY with DESC for descending order', 'ordering'),
('Aggregate Functions', 'Find the average salary', 'SELECT AVG(salary) FROM users_sample', 'intermediate', 300, 'Use AVG() function for average', 'aggregates'),
('Group By', 'Count users by department', 'SELECT department, COUNT(*) FROM users_sample GROUP BY department', 'advanced', 400, 'Use GROUP BY with COUNT()', 'grouping'),
('Joins', 'Get user names with their order details', 'SELECT u.name, o.product_name, o.quantity FROM users_sample u JOIN orders_sample o ON u.id = o.user_id', 'advanced', 500, 'Use JOIN to combine tables', 'joins'),
('Subqueries', 'Find users who have placed orders', 'SELECT * FROM users_sample WHERE id IN (SELECT DISTINCT user_id FROM orders_sample)', 'advanced', 600, 'Use IN with a subquery', 'subqueries'),
('Complex Query', 'Find departments with average salary above 70000', 'SELECT department, AVG(salary) FROM users_sample GROUP BY department HAVING AVG(salary) > 70000', 'expert', 800, 'Use HAVING after GROUP BY', 'complex'),
('Data Analysis', 'Get total sales by product category', 'SELECT p.category, SUM(o.quantity * o.price) as total_sales FROM products_sample p JOIN orders_sample o ON p.name = o.product_name GROUP BY p.category', 'expert', 1000, 'Join tables and use aggregate functions', 'analysis');

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_user_progress_user_id ON user_progress(user_id);
CREATE INDEX IF NOT EXISTS idx_game_sessions_user_id ON game_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_game_sessions_created_at ON game_sessions(created_at);
CREATE INDEX IF NOT EXISTS idx_challenges_difficulty ON challenges(difficulty);
CREATE INDEX IF NOT EXISTS idx_challenges_category ON challenges(category);

-- Create a function to update the updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create trigger for user_progress table
CREATE TRIGGER update_user_progress_updated_at 
    BEFORE UPDATE ON user_progress 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();

-- Grant permissions (if needed)
-- GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO postgres;
-- GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO postgres;

-- Show success message
SELECT 'QueryCraft database setup completed successfully!' as status; 