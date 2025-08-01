
import React, { useState, useEffect } from "react";
import { UserProgress, GameSession } from "../entities/all.js";
import { User } from "../entities/User.js";
import { Button } from "../components/ui/button.jsx";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card.jsx";
import { Badge } from "../components/ui/badge.jsx";
import { Progress } from "../components/ui/progress.jsx";
import { Link } from "react-router-dom";
import { createPageUrl } from "../utils/index.js";
import { 
  Trophy, 
  Target, 
  Zap, 
  Play, 
  Star,
  Database,
  Timer,
  Award,
  TrendingUp,
  Users // Added Users icon
} from "lucide-react";
import { motion } from "framer-motion";

import StatsCard from "../components/dashboard/StatsCard.jsx";
import AchievementCard from "../components/dashboard/AchievementCard.jsx";
import GameCard from "../components/dashboard/GameCard.jsx";

export default function Dashboard() {
  const [userProgress, setUserProgress] = useState(null);
  const [recentSessions, setRecentSessions] = useState([]);
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [showLoginForm, setShowLoginForm] = useState(false);
  const [loginData, setLoginData] = useState({ email: '', password: '', name: '' });
  const [isRegistering, setIsRegistering] = useState(false);
  const [authError, setAuthError] = useState('');

  useEffect(() => {
    loadUserData();
  }, []);

  const calculateLevel = (totalPoints) => {
    // Level formula: every 1000 points = 1 level, starting from level 1
    return Math.floor(totalPoints / 1000) + 1;
  };

  const getPointsForNextLevel = (currentLevel) => {
    return currentLevel * 1000;
  };

  const getPointsInCurrentLevel = (totalPoints) => {
    return totalPoints % 1000;
  };

  const loadUserData = async () => {
    setIsLoading(true);
    try {
      const currentUser = await User.me();
      if (!currentUser) {
        setIsAuthenticated(false);
        setIsLoading(false);
        return;
      }
      
      setUser(currentUser);
      setIsAuthenticated(true);
      
      // Get user progress
      const progress = await UserProgress.getOrCreate(currentUser.id);
      setUserProgress(progress);

      // Get recent game sessions
      const sessions = await GameSession.filter({}, null, 5);
      setRecentSessions(sessions);
    } catch (error) {
      console.error("Error loading user data:", error);
      setIsAuthenticated(false);
    }
    setIsLoading(false);
  };

  const handleAuth = async (e) => {
    e.preventDefault();
    setAuthError('');
    
    try {
      if (isRegistering) {
        await User.register(loginData.email, loginData.password, loginData.name);
      } else {
        await User.login(loginData.email, loginData.password);
      }
      setShowLoginForm(false);
      setLoginData({ email: '', password: '', name: '' });
      loadUserData(); // Reload user data after successful auth
    } catch (error) {
      setAuthError(error.message);
    }
  };

  const gamesList = [
    {
      title: "Query Builder",
      description: "Learn SQL with drag-and-drop query building",
      icon: Database,
      color: "from-blue-500 to-cyan-500",
      path: "QueryBuilder",
      difficulty: "Beginner Friendly",
      estimatedTime: "15-30 min"
    },
    {
      title: "Database Detective",
      description: "Solve mysteries using SQL investigations",
      icon: Target,
      color: "from-purple-500 to-pink-500",
      path: "Detective",
      difficulty: "Intermediate",
      estimatedTime: "20-45 min"
    },
    {
      title: "Speed Challenge",
      description: "Test your SQL skills under time pressure",
      icon: Zap,
      color: "from-orange-500 to-red-500",
      path: "SpeedChallenge",
      difficulty: "Advanced",
      estimatedTime: "10-15 min"
    },
    {
      title: "SQL Playground",
      description: "Free-form practice with real databases",
      icon: Play,
      color: "from-green-500 to-emerald-500",
      path: "Playground",
      difficulty: "All Levels",
      estimatedTime: "Unlimited"
    }
  ];

  const currentLevel = userProgress?.current_level || 1;
  const totalPoints = userProgress?.total_points || 0;
  const pointsForNextLevel = getPointsForNextLevel(currentLevel);
  const pointsInCurrentLevel = getPointsInCurrentLevel(totalPoints);
  const pointsNeededForNext = 1000 - pointsInCurrentLevel;

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-blue-50 to-purple-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-blue-50 to-purple-50 p-6">
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}>
          <Card className="text-center p-8 bg-white/70 backdrop-blur-sm shadow-xl max-w-md border-0">
            <CardHeader>
              <div className="mx-auto w-16 h-16 bg-gradient-to-r from-purple-500 to-blue-500 rounded-full flex items-center justify-center mb-4 shadow-lg">
                <Users className="w-8 h-8 text-white" />
              </div>
              <CardTitle className="text-2xl font-bold text-slate-800">
                {showLoginForm ? (isRegistering ? 'Join QueryCraft' : 'Welcome Back') : 'Access Your Quest'}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {!showLoginForm ? (
                <>
                  <p className="text-slate-600 mb-6">Please log in or sign up to save your progress and access all game features.</p>
                  <div className="space-y-3">
                    <Button 
                      onClick={() => setShowLoginForm(true)} 
                      className="bg-gradient-to-r from-purple-600 to-blue-600 text-white shadow-lg hover:shadow-xl transition-all w-full"
                    >
                      Log In
                    </Button>
                    <Button 
                      onClick={() => {
                        setIsRegistering(true);
                        setShowLoginForm(true);
                      }} 
                      variant="outline"
                      className="w-full"
                    >
                      Sign Up
                    </Button>
                  </div>
                </>
              ) : (
                <form onSubmit={handleAuth} className="space-y-4">
                  {isRegistering && (
                    <input
                      type="text"
                      placeholder="Full Name"
                      value={loginData.name}
                      onChange={(e) => setLoginData({...loginData, name: e.target.value})}
                      className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                      required
                    />
                  )}
                  <input
                    type="email"
                    placeholder="Email"
                    value={loginData.email}
                    onChange={(e) => setLoginData({...loginData, email: e.target.value})}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    required
                  />
                  <input
                    type="password"
                    placeholder="Password"
                    value={loginData.password}
                    onChange={(e) => setLoginData({...loginData, password: e.target.value})}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    required
                  />
                  {authError && (
                    <p className="text-red-500 text-sm">{authError}</p>
                  )}
                  <div className="space-y-3">
                    <Button 
                      type="submit"
                      className="bg-gradient-to-r from-purple-600 to-blue-600 text-white shadow-lg hover:shadow-xl transition-all w-full"
                    >
                      {isRegistering ? 'Sign Up' : 'Log In'}
                    </Button>
                    <Button 
                      type="button"
                      onClick={() => {
                        setShowLoginForm(false);
                        setAuthError('');
                        setLoginData({ email: '', password: '', name: '' });
                      }} 
                      variant="outline"
                      className="w-full"
                    >
                      Cancel
                    </Button>
                  </div>
                </form>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-purple-50 p-6">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center space-y-4"
        >
          <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-purple-600 via-blue-600 to-cyan-600 bg-clip-text text-transparent">
            Welcome to QueryCraft
          </h1>
          <p className="text-xl text-slate-600 max-w-2xl mx-auto">
            Master SQL through interactive games and challenges. Level up your database skills while having fun!
          </p>
        </motion.div>

        {/* Level Progress */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 }}
        >
          <Card className="bg-gradient-to-r from-purple-500 to-blue-600 text-white border-0 shadow-xl">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center">
                    <Star className="w-6 h-6" />
                  </div>
                  <div>
                    <CardTitle className="text-2xl">Level {currentLevel}</CardTitle>
                    <p className="text-purple-100">SQL Master in Training</p>
                  </div>
                </div>
                <Badge className="bg-white/20 text-white border-white/30 text-lg px-3 py-1">
                  {totalPoints} XP
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Progress to Level {currentLevel + 1}</span>
                  <span>{pointsInCurrentLevel} / 1000 XP</span>
                </div>
                <Progress 
                  value={(pointsInCurrentLevel / 1000) * 100} 
                  className="h-3 bg-white/20"
                />
                <p className="text-xs text-purple-100">
                    {pointsNeededForNext} XP needed for next level
                </p>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatsCard
            title="Queries Written"
            value={userProgress?.game_stats?.total_queries_written || 0}
            icon={Database}
            gradient="from-blue-500 to-cyan-500"
          />
          <StatsCard
            title="Cases Solved"
            value={userProgress?.game_stats?.detective_cases_solved || 0}
            icon={Target}
            gradient="from-purple-500 to-pink-500"
          />
          <StatsCard
            title="Speed Wins"
            value={userProgress?.game_stats?.speed_challenges_won || 0}
            icon={Timer}
            gradient="from-orange-500 to-red-500"
          />
          <StatsCard
            title="Achievements"
            value={userProgress?.achievements?.length || 0}
            icon={Award}
            gradient="from-green-500 to-emerald-500"
          />
        </div>

        {/* Games Grid */}
        <div className="space-y-6">
          <h2 className="text-3xl font-bold text-slate-800 flex items-center gap-3">
            <Play className="w-8 h-8 text-purple-600" />
            Choose Your Adventure
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {gamesList.map((game, index) => (
              <GameCard key={game.title} game={game} index={index} />
            ))}
          </div>
        </div>

        {/* Recent Activity */}
        {recentSessions.length > 0 && (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-3">
              <TrendingUp className="w-6 h-6 text-purple-600" />
              Recent Activity
            </h2>
            <div className="grid gap-4">
              {recentSessions.map((session, index) => (
                <motion.div
                  key={session.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Card className="hover:shadow-lg transition-all duration-300 bg-white/70 backdrop-blur-sm">
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-blue-500 rounded-lg flex items-center justify-center">
                            <Database className="w-5 h-5 text-white" />
                          </div>
                          <div>
                            <p className="font-semibold capitalize">{session.game_type.replace('_', ' ')}</p>
                            <p className="text-sm text-slate-500">
                              {session.queries_correct}/{session.queries_attempted} correct
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <Badge className="bg-gradient-to-r from-purple-500 to-blue-500 text-white">
                            +{session.score} XP
                          </Badge>
                          <p className="text-xs text-slate-500 mt-1">
                            {Math.round(session.time_spent)} min
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
