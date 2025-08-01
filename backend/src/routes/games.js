const express = require('express');
const UserProgress = require('../models/UserProgress');
const GameSession = require('../models/GameSession');
const Challenge = require('../models/Challenge');
const auth = require('../middleware/auth');

const router = express.Router();

// Get user progress
router.get('/progress', auth, async (req, res) => {
  try {
    const progress = await UserProgress.getOrCreate(req.user.id);
    res.json(progress);
  } catch (error) {
    console.error('Get progress error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Update user progress
router.put('/progress', auth, async (req, res) => {
  try {
    const { total_points, current_level, game_stats } = req.body;
    
    const progress = await UserProgress.updateProgress(req.user.id, {
      total_points,
      current_level,
      game_stats
    });
    
    res.json(progress);
  } catch (error) {
    console.error('Update progress error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get recent game sessions
router.get('/sessions', auth, async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 10;
    const sessions = await GameSession.findByUserId(req.user.id, limit);
    res.json(sessions);
  } catch (error) {
    console.error('Get sessions error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Create new game session
router.post('/sessions', auth, async (req, res) => {
  try {
    const sessionData = {
      ...req.body,
      user_id: req.user.id
    };
    
    const session = await GameSession.create(sessionData);
    res.status(201).json(session);
  } catch (error) {
    console.error('Create session error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get game statistics
router.get('/stats', auth, async (req, res) => {
  try {
    const stats = await GameSession.getStats(req.user.id);
    res.json(stats);
  } catch (error) {
    console.error('Get stats error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get challenges
router.get('/challenges', auth, async (req, res) => {
  try {
    const { difficulty, category } = req.query;
    const challenges = await Challenge.findAll({ difficulty, category });
    res.json(challenges);
  } catch (error) {
    console.error('Get challenges error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get random challenge
router.get('/challenges/random', auth, async (req, res) => {
  try {
    const { difficulty } = req.query;
    const challenge = await Challenge.getRandomChallenge(difficulty);
    
    if (!challenge) {
      return res.status(404).json({ error: 'No challenges found' });
    }
    
    res.json(challenge);
  } catch (error) {
    console.error('Get random challenge error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Validate SQL query
router.post('/validate-query', auth, async (req, res) => {
  try {
    const { query, challengeId } = req.body;
    
    if (!query || !challengeId) {
      return res.status(400).json({ error: 'Query and challengeId are required' });
    }
    
    const result = await Challenge.validateQuery(query, challengeId);
    res.json(result);
  } catch (error) {
    console.error('Validate query error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Execute SQL query (for playground)
router.post('/execute-query', auth, async (req, res) => {
  try {
    const { query } = req.body;
    
    if (!query) {
      return res.status(400).json({ error: 'Query is required' });
    }
    
    // Basic security check - only allow SELECT queries for now
    const normalizedQuery = query.trim().toLowerCase();
    if (!normalizedQuery.startsWith('select')) {
      return res.status(400).json({ error: 'Only SELECT queries are allowed' });
    }
    
    // Execute query against sample tables
    const db = require('../config/database');
    const result = await db.query(query);
    
    res.json({
      success: true,
      data: result.rows,
      rowCount: result.rowCount
    });
  } catch (error) {
    console.error('Execute query error:', error);
    res.status(500).json({ 
      error: 'Query execution failed',
      details: error.message 
    });
  }
});

module.exports = router; 