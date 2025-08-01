const db = require('../config/database');

class UserProgress {
  static async findByUserId(userId) {
    const query = 'SELECT * FROM user_progress WHERE user_id = $1';
    const result = await db.query(query, [userId]);
    return result.rows[0];
  }

  static async create(userId) {
    const query = `
      INSERT INTO user_progress (user_id)
      VALUES ($1)
      RETURNING *
    `;
    const result = await db.query(query, [userId]);
    return result.rows[0];
  }

  static async updateProgress(userId, updates) {
    const query = `
      UPDATE user_progress 
      SET total_points = $2, current_level = $3, game_stats = $4, updated_at = CURRENT_TIMESTAMP
      WHERE user_id = $1
      RETURNING *
    `;
    const result = await db.query(query, [
      userId, 
      updates.total_points, 
      updates.current_level, 
      JSON.stringify(updates.game_stats)
    ]);
    return result.rows[0];
  }

  static async addAchievement(userId, achievement) {
    const query = `
      UPDATE user_progress 
      SET achievements = array_append(achievements, $2)
      WHERE user_id = $1
      RETURNING *
    `;
    const result = await db.query(query, [userId, JSON.stringify(achievement)]);
    return result.rows[0];
  }

  static async getOrCreate(userId) {
    let progress = await this.findByUserId(userId);
    if (!progress) {
      progress = await this.create(userId);
    }
    return progress;
  }
}

module.exports = UserProgress; 