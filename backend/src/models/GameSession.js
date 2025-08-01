const db = require('../config/database');

class GameSession {
  static async create(sessionData) {
    const query = `
      INSERT INTO game_sessions (
        user_id, game_type, difficulty, score, 
        queries_attempted, queries_correct, time_spent, completed
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      RETURNING *
    `;
    
    const result = await db.query(query, [
      sessionData.user_id,
      sessionData.game_type,
      sessionData.difficulty,
      sessionData.score || 0,
      sessionData.queries_attempted || 0,
      sessionData.queries_correct || 0,
      sessionData.time_spent || 0,
      sessionData.completed || false
    ]);
    
    return result.rows[0];
  }

  static async findByUserId(userId, limit = 10) {
    const query = `
      SELECT * FROM game_sessions 
      WHERE user_id = $1 
      ORDER BY created_at DESC 
      LIMIT $2
    `;
    const result = await db.query(query, [userId, limit]);
    return result.rows;
  }

  static async getStats(userId) {
    const query = `
      SELECT 
        COUNT(*) as total_sessions,
        SUM(score) as total_score,
        AVG(score) as avg_score,
        SUM(queries_correct) as total_correct,
        SUM(queries_attempted) as total_attempted,
        AVG(time_spent) as avg_time
      FROM game_sessions 
      WHERE user_id = $1
    `;
    const result = await db.query(query, [userId]);
    return result.rows[0];
  }
}

module.exports = GameSession; 