
import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card.jsx";
import { Button } from "../components/ui/button.jsx";
import { Badge } from "../components/ui/badge.jsx";
import { ArrowLeft, Play, CheckCircle, XCircle, Lightbulb } from "lucide-react";
import { Link } from "react-router-dom";
import { createPageUrl } from "../utils/index.js";
import { motion, AnimatePresence } from "framer-motion";

import { UserProgress, GameSession } from "../entities/all.js";
import { User } from "../entities/User.js";

import QueryCanvas from "../components/querybuilder/QueryCanvas.jsx";
import ToolPalette from "../components/querybuilder/ToolPalette.jsx";
import ResultDisplay from "../components/querybuilder/ResultDisplay.jsx";

const challenges = [
  {
    id: 1,
    title: "Your First SELECT",
    description: "Select all columns from the 'users' table",
    targetQuery: "SELECT * FROM users",
    difficulty: "beginner",
    points: 100,
    hint: "Use SELECT * to get all columns, and FROM to specify the table"
  },
  {
    id: 2,
    title: "Specific Columns",
    description: "Select only 'name' and 'email' from the 'users' table",
    targetQuery: "SELECT name, email FROM users",
    difficulty: "beginner",
    points: 150,
    hint: "List column names separated by commas after SELECT"
  },
  {
    id: 3,
    title: "Adding Conditions",
    description: "Find all users where age is greater than 25",
    targetQuery: "SELECT * FROM users WHERE age > 25",
    difficulty: "intermediate",
    points: 200,
    hint: "Use WHERE clause to add conditions to your query"
  }
];

export default function QueryBuilder() {
  const [currentChallenge, setCurrentChallenge] = useState(0);
  const [builtQuery, setBuiltQuery] = useState("");
  const [isCorrect, setIsCorrect] = useState(null);
  const [showHint, setShowHint] = useState(false);
  const [completedChallenges, setCompletedChallenges] = useState(new Set());
  const [isUpdatingProgress, setIsUpdatingProgress] = useState(false);

  const challenge = challenges[currentChallenge];

  const updateUserProgress = async (points) => {
    setIsUpdatingProgress(true);
    try {
      const user = await User.me();
      const progressData = await UserProgress.filter({ created_by: user.email });
            
      if (progressData.length > 0) {
        const currentProgress = progressData[0];
        const newTotalPoints = (currentProgress.total_points || 0) + points;
        const newLevel = Math.floor(newTotalPoints / 1000) + 1;
                
        await UserProgress.update(currentProgress.id, {
          total_points: newTotalPoints,
          current_level: newLevel,
          game_stats: {
            ...currentProgress.game_stats,
            query_builder_completed: (currentProgress.game_stats?.query_builder_completed || 0) + 1,
            total_queries_written: (currentProgress.game_stats?.total_queries_written || 0) + 1
          }
        });

        // Create game session record
        await GameSession.create({
          game_type: "query_builder",
          difficulty: challenge.difficulty,
          score: points,
          queries_attempted: 1,
          queries_correct: 1,
          time_spent: 5, // approximate time
          completed: true
        });

        // Show level up notification if applicable
        if (newLevel > currentProgress.current_level) {
          // You could add a level up animation/notification here
          console.log(`Level up! You are now level ${newLevel}!`);
        }
      }
    } catch (error) {
      console.error("Error updating progress:", error);
    }
    setIsUpdatingProgress(false);
  };

  const checkQuery = async () => {
    const normalizedBuilt = builtQuery.trim().toLowerCase().replace(/\s+/g, ' ');
    const normalizedTarget = challenge.targetQuery.toLowerCase().replace(/\s+/g, ' ');
    
    const correct = normalizedBuilt === normalizedTarget;
    setIsCorrect(correct);
    
    if (correct) {
      setCompletedChallenges(prev => new Set([...prev, challenge.id]));
      
      // Update user progress
      await updateUserProgress(challenge.points);
      
      setTimeout(() => {
        if (currentChallenge < challenges.length - 1) {
          setCurrentChallenge(prev => prev + 1);
          setBuiltQuery("");
          setIsCorrect(null);
          setShowHint(false);
        }
      }, 2000);
    }
  };

  const resetQuery = () => {
    setBuiltQuery("");
    setIsCorrect(null);
    setShowHint(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-purple-50 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link to={createPageUrl("Dashboard")}>
              <Button variant="outline" size="icon" className="hover:bg-purple-100">
                <ArrowLeft className="w-4 h-4" />
              </Button>
            </Link>
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
                Query Builder
              </h1>
              <p className="text-slate-600">Learn SQL by building queries visually</p>
            </div>
          </div>
          <Badge className="bg-gradient-to-r from-purple-500 to-blue-500 text-white px-4 py-2">
            Challenge {currentChallenge + 1} of {challenges.length}
          </Badge>
        </div>

        {/* Challenge Card */}
        <motion.div
          key={challenge.id}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid lg:grid-cols-3 gap-6"
        >
          {/* Challenge Instructions */}
          <Card className="lg:col-span-1 bg-white/70 backdrop-blur-sm border-0 shadow-lg">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-xl">{challenge.title}</CardTitle>
                <Badge variant={challenge.difficulty === 'beginner' ? 'default' : 'secondary'}>
                  {challenge.difficulty}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-slate-600">{challenge.description}</p>
              
              <div className="space-y-3">
                <Button
                  variant="outline"
                  onClick={() => setShowHint(!showHint)}
                  className="w-full"
                >
                  <Lightbulb className="w-4 h-4 mr-2" />
                  {showHint ? 'Hide Hint' : 'Show Hint'}
                </Button>
                
                <AnimatePresence>
                  {showHint && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg"
                    >
                      <p className="text-sm text-yellow-800">{challenge.hint}</p>
                    </motion.div>
                  )}
                </AnimatePresence>

                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-500">Points:</span>
                  <Badge className="bg-gradient-to-r from-green-500 to-emerald-500 text-white">
                    {challenge.points} XP
                  </Badge>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Query Builder */}
          <div className="lg:col-span-2 space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <ToolPalette onToolSelect={(tool) => setBuiltQuery(prev => prev + tool + " ")} />
              <QueryCanvas query={builtQuery} setQuery={setBuiltQuery} />
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3">
              <Button
                onClick={checkQuery}
                disabled={!builtQuery.trim() || isUpdatingProgress}
                className="bg-gradient-to-r from-green-500 to-emerald-500 hover:shadow-lg transition-all duration-300"
              >
                <Play className="w-4 h-4 mr-2" />
                {isUpdatingProgress ? 'Processing...' : 'Run Query'}
              </Button>
              <Button variant="outline" onClick={resetQuery} disabled={isUpdatingProgress}>
                Reset
              </Button>
            </div>

            {/* Result Display */}
            <AnimatePresence>
              {isCorrect !== null && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                >
                  <ResultDisplay 
                    isCorrect={isCorrect}
                    targetQuery={challenge.targetQuery}
                    builtQuery={builtQuery}
                    points={challenge.points}
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>

        {/* Progress Tracker */}
        <Card className="bg-white/70 backdrop-blur-sm border-0 shadow-lg">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">Progress</h3>
              <span className="text-sm text-slate-500">
                {completedChallenges.size} of {challenges.length} completed
              </span>
            </div>
            <div className="grid grid-cols-3 md:grid-cols-6 lg:grid-cols-12 gap-2">
              {challenges.map((ch, index) => (
                <div
                  key={ch.id}
                  className={`w-full h-8 rounded-lg flex items-center justify-center text-xs font-medium transition-all duration-300 ${
                    completedChallenges.has(ch.id)
                      ? 'bg-gradient-to-r from-green-500 to-emerald-500 text-white shadow-lg'
                      : index === currentChallenge
                      ? 'bg-gradient-to-r from-purple-500 to-blue-500 text-white'
                      : 'bg-slate-200 text-slate-500'
                  }`}
                >
                  {index + 1}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
