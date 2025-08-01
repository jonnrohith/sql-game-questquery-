const db = require('../config/database');

class Challenge {
  static async findAll(options = {}) {
    let query = 'SELECT * FROM challenges WHERE is_active = true';
    const params = [];
    
    if (options.difficulty) {
      query += ' AND difficulty = $1';
      params.push(options.difficulty);
    }
    
    if (options.category) {
      const paramIndex = params.length + 1;
      query += ` AND category = $${paramIndex}`;
      params.push(options.category);
    }
    
    query += ' ORDER BY difficulty, points';
    
    const result = await db.query(query, params);
    return result.rows;
  }

  static async findById(id) {
    const query = 'SELECT * FROM challenges WHERE id = $1 AND is_active = true';
    const result = await db.query(query, [id]);
    return result.rows[0];
  }

  static async findByDifficulty(difficulty) {
    const query = 'SELECT * FROM challenges WHERE difficulty = $1 AND is_active = true ORDER BY points';
    const result = await db.query(query, [difficulty]);
    return result.rows;
  }

  static async getRandomChallenge(difficulty = null) {
    let query = 'SELECT * FROM challenges WHERE is_active = true';
    const params = [];
    
    if (difficulty) {
      query += ' AND difficulty = $1';
      params.push(difficulty);
    }
    
    query += ' ORDER BY RANDOM() LIMIT 1';
    
    const result = await db.query(query, params);
    return result.rows[0];
  }

  static async validateQuery(userQuery, challengeId) {
    const challenge = await this.findById(challengeId);
    if (!challenge) {
      throw new Error('Challenge not found');
    }

    // Normalize queries for comparison (remove extra spaces, convert to lowercase)
    const normalizeQuery = (query) => {
      return query.trim().toLowerCase().replace(/\s+/g, ' ');
    };

    const normalizedUserQuery = normalizeQuery(userQuery);
    const normalizedTargetQuery = normalizeQuery(challenge.target_query);

    return {
      isCorrect: normalizedUserQuery === normalizedTargetQuery,
      targetQuery: challenge.target_query,
      hint: challenge.hint,
      points: challenge.points
    };
  }
}

module.exports = Challenge; 