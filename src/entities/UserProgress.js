class UserProgress {
  constructor(data = {}) {
    this.id = data.id;
    this.user_id = data.user_id;
    this.total_points = data.total_points || 0;
    this.current_level = data.current_level || 1;
    this.games_completed = data.games_completed || [];
    this.achievements = data.achievements || [];
    this.game_stats = data.game_stats || {
      query_builder_completed: 0,
      detective_cases_solved: 0,
      speed_challenges_won: 0,
      total_queries_written: 0
    };
    this.created_at = data.created_at;
    this.updated_at = data.updated_at;
  }

  static async getOrCreate(userId) {
    const token = localStorage.getItem('token');
    if (!token) throw new Error('No authentication token');

    try {
      const response = await fetch('http://localhost:3001/api/games/progress', {
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (!response.ok) throw new Error('Failed to fetch progress');
      
      const data = await response.json();
      return new UserProgress(data);
    } catch (error) {
      console.error('Error fetching progress:', error);
      throw error;
    }
  }

  static async updateProgress(userId, updates) {
    const token = localStorage.getItem('token');
    if (!token) throw new Error('No authentication token');

    try {
      const response = await fetch('http://localhost:3001/api/games/progress', {
        method: 'PUT',
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(updates)
      });
      
      if (!response.ok) throw new Error('Failed to update progress');
      
      const data = await response.json();
      return new UserProgress(data);
    } catch (error) {
      console.error('Error updating progress:', error);
      throw error;
    }
  }

  static async create(userId) {
    // This is handled automatically by the backend when a user registers
    return this.getOrCreate(userId);
  }

  static async filter(query, sortBy = null, limit = null) {
    // For now, just return the current user's progress
    const token = localStorage.getItem('token');
    if (!token) return [];

    try {
      const response = await fetch('http://localhost:3001/api/games/progress', {
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (!response.ok) return [];
      
      const data = await response.json();
      return [new UserProgress(data)];
    } catch (error) {
      console.error('Error filtering progress:', error);
      return [];
    }
  }

  static async update(id, data) {
    // This is handled by updateProgress method
    return this.updateProgress(data.user_id || id, data);
  }
}

export { UserProgress }; 