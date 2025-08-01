class GameSession {
  constructor(data = {}) {
    this.id = data.id;
    this.user_id = data.user_id;
    this.game_type = data.game_type;
    this.difficulty = data.difficulty;
    this.score = data.score || 0;
    this.queries_attempted = data.queries_attempted || 0;
    this.queries_correct = data.queries_correct || 0;
    this.time_spent = data.time_spent || 0;
    this.completed = data.completed || false;
    this.created_at = data.created_at;
  }

  static async create(sessionData) {
    const token = localStorage.getItem('token');
    if (!token) throw new Error('No authentication token');

    try {
      const response = await fetch('http://localhost:3001/api/games/sessions', {
        method: 'POST',
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(sessionData)
      });
      
      if (!response.ok) throw new Error('Failed to create session');
      
      const data = await response.json();
      return new GameSession(data);
    } catch (error) {
      console.error('Error creating session:', error);
      throw error;
    }
  }

  static async filter(query, sortBy = null, limit = null) {
    const token = localStorage.getItem('token');
    if (!token) return [];

    try {
      const url = new URL('http://localhost:3001/api/games/sessions');
      if (limit) url.searchParams.append('limit', limit);
      
      const response = await fetch(url, {
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (!response.ok) return [];
      
      const data = await response.json();
      return data.map(session => new GameSession(session));
    } catch (error) {
      console.error('Error filtering sessions:', error);
      return [];
    }
  }
}

export { GameSession }; 