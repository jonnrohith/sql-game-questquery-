class User {
  constructor(data = {}) {
    this.id = data.id;
    this.email = data.email;
    this.name = data.name;
    this.created_at = data.created_at;
  }

  static async me() {
    const token = localStorage.getItem('token');
    if (!token) return null;
    
    try {
      const response = await fetch('http://localhost:3001/api/auth/me', {
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (!response.ok) {
        localStorage.removeItem('token');
        return null;
      }
      
      const data = await response.json();
      return new User(data.user);
    } catch (error) {
      console.error('Error fetching user:', error);
      return null;
    }
  }

  static async login(email, password) {
    try {
      const response = await fetch('http://localhost:3001/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Login failed');
      }
      
      const data = await response.json();
      localStorage.setItem('token', data.token);
      return new User(data.user);
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    }
  }

  static async register(email, password, name) {
    try {
      const response = await fetch('http://localhost:3001/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, name })
      });
      
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Registration failed');
      }
      
      const data = await response.json();
      localStorage.setItem('token', data.token);
      return new User(data.user);
    } catch (error) {
      console.error('Registration error:', error);
      throw error;
    }
  }

  static async logout() {
    localStorage.removeItem('token');
  }
}

export { User }; 