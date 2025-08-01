
import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { ArrowLeft, Timer, Zap, Trophy, Play, RotateCcw, Target } from "lucide-react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { motion, AnimatePresence } from "framer-motion";
import { UserProgress, GameSession } from "@/entities/all";
import { User } from "@/entities/User";

const speedChallenges = [
  {
    id: 1,
    question: "Select all columns from the 'products' table",
    answer: "SELECT * FROM products",
    timeLimit: 30,
    points: 100,
    difficulty: "Easy"
  },
  {
    id: 2,
    question: "Find all customers with age greater than 25",
    answer: "SELECT * FROM customers WHERE age > 25",
    timeLimit: 45,
    points: 150,
    difficulty: "Easy"
  },
  {
    id: 3,
    question: "Select name and email from users, ordered by name",
    answer: "SELECT name, email FROM users ORDER BY name",
    timeLimit: 60,
    points: 200,
    difficulty: "Medium"
  },
  {
    id: 4,
    question: "Count the total number of orders in the orders table",
    answer: "SELECT COUNT(*) FROM orders",
    timeLimit: 45,
    points: 180,
    difficulty: "Medium"
  },
  {
    id: 5,
    question: "Find products with price between 50 and 100",
    answer: "SELECT * FROM products WHERE price BETWEEN 50 AND 100",
    timeLimit: 75,
    points: 250,
    difficulty: "Hard"
  },
  {
    id: 6,
    question: "Get the average salary by department from employees table",
    answer: "SELECT department, AVG(salary) FROM employees GROUP BY department",
    timeLimit: 90,
    points: 300,
    difficulty: "Hard"
  },
  {
    id: 7,
    question: "Find employees hired in 2023 (hire_date)",
    answer: "SELECT * FROM employees WHERE hire_date LIKE '2023%'",
    timeLimit: 60,
    points: 220,
    difficulty: "Medium"
  },
  {
    id: 8,
    question: "Update all products in 'Electronics' category to have 10% discount",
    answer: "UPDATE products SET price = price * 0.9 WHERE category = 'Electronics'",
    timeLimit: 120,
    points: 400,
    difficulty: "Expert"
  }
];

export default function SpeedChallenge() {
  const [gameState, setGameState] = useState('menu'); // menu, playing, finished
  const [currentChallenge, setCurrentChallenge] = useState(0);
  const [query, setQuery] = useState("");
  const [timeLeft, setTimeLeft] = useState(0);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [correctAnswers, setCorrectAnswers] = useState(0);
  const [gameResults, setGameResults] = useState([]);
  const [difficulty, setDifficulty] = useState('all');
  const [totalGameTime, setTotalGameTime] = useState(0); // Track total time spent in game

  const filteredChallenges = difficulty === 'all' 
    ? speedChallenges 
    : speedChallenges.filter(c => c.difficulty.toLowerCase() === difficulty);

  const currentChallengeData = filteredChallenges[currentChallenge];

  useEffect(() => {
    let timer;
    if (gameState === 'playing') {
      timer = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            handleTimeUp();
            return 0;
          }
          return prev - 1;
        });
        setTotalGameTime(prev => prev + 1); // Increment total game time
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [gameState, timeLeft]);

  const updateUserProgress = async (totalScore, correctAnswersCount, totalQuestionsCount, totalTime) => {
    try {
        const user = await User.me();
        const progressData = await UserProgress.filter({ created_by: user.email });
        
        if (progressData.length > 0) {
            const currentProgress = progressData[0];
            const newTotalPoints = (currentProgress.total_points || 0) + totalScore;
            // Assuming 1000 points per level for simplicity
            const newLevel = Math.floor(newTotalPoints / 1000) + 1;
            
            await UserProgress.update(currentProgress.id, {
                total_points: newTotalPoints,
                current_level: newLevel,
                game_stats: {
                    ...currentProgress.game_stats,
                    speed_challenges_won: (currentProgress.game_stats?.speed_challenges_won || 0) + (correctAnswersCount >= totalQuestionsCount / 2 ? 1 : 0),
                    total_queries_written: (currentProgress.game_stats?.total_queries_written || 0) + totalQuestionsCount
                }
            });

            // Create game session record
            await GameSession.create({
                game_type: "speed_challenge",
                difficulty: difficulty,
                score: totalScore,
                queries_attempted: totalQuestionsCount,
                queries_correct: correctAnswersCount,
                time_spent: totalTime,
                completed: true,
                user_id: user.id
            });

            // Show level up notification if applicable
            if (newLevel > (currentProgress.current_level || 1)) {
                console.log(`⚡ Level up! You are now level ${newLevel}!`);
            }
        } else {
            // If no progress record exists, create one for the new user
            const initialLevel = Math.floor(totalScore / 1000) + 1;
            await UserProgress.create({
                user_id: user.id,
                created_by: user.email,
                total_points: totalScore,
                current_level: initialLevel,
                game_stats: {
                    speed_challenges_won: (correctAnswersCount >= totalQuestionsCount / 2 ? 1 : 0),
                    total_queries_written: totalQuestionsCount
                }
            });

            await GameSession.create({
                game_type: "speed_challenge",
                difficulty: difficulty,
                score: totalScore,
                queries_attempted: totalQuestionsCount,
                queries_correct: correctAnswersCount,
                time_spent: totalTime,
                completed: true,
                user_id: user.id
            });
        }
    } catch (error) {
        console.error("Error updating progress:", error);
    }
  };

  const startGame = (selectedDifficulty = 'all') => {
    setDifficulty(selectedDifficulty);
    setGameState('playing');
    setCurrentChallenge(0);
    setQuery("");
    setScore(0);
    setStreak(0);
    setCorrectAnswers(0);
    setGameResults([]);
    setTotalGameTime(0); // Reset total game time for new game
    
    const challenges = selectedDifficulty === 'all' 
      ? speedChallenges 
      : speedChallenges.filter(c => c.difficulty.toLowerCase() === selectedDifficulty);
    
    if (challenges.length > 0) {
      setTimeLeft(challenges[0].timeLimit);
    }
  };

  const submitAnswer = () => {
    const normalizedQuery = query.trim().toLowerCase().replace(/\s+/g, ' ');
    const normalizedAnswer = currentChallengeData.answer.toLowerCase().replace(/\s+/g, ' ');
    const isCorrect = normalizedQuery === normalizedAnswer;
    
    const timeBonus = Math.max(0, Math.floor(timeLeft / 5) * 10);
    const streakBonus = streak >= 3 ? 50 : 0;
    const challengeScore = isCorrect ? currentChallengeData.points + timeBonus + streakBonus : 0;

    setGameResults(prev => [...prev, {
      challenge: currentChallengeData,
      userAnswer: query,
      correct: isCorrect,
      timeUsed: currentChallengeData.timeLimit - timeLeft,
      score: challengeScore
    }]);

    if (isCorrect) {
      setScore(prev => prev + challengeScore);
      setStreak(prev => prev + 1);
      setCorrectAnswers(prev => prev + 1);
    } else {
      setStreak(0);
    }

    // Move to next challenge or finish game
    if (currentChallenge < filteredChallenges.length - 1) {
      setCurrentChallenge(prev => prev + 1);
      setQuery("");
      setTimeLeft(filteredChallenges[currentChallenge + 1].timeLimit);
    } else {
      finishGame();
    }
  };

  const handleTimeUp = () => {
    setGameResults(prev => [...prev, {
      challenge: currentChallengeData,
      userAnswer: query,
      correct: false,
      timeUsed: currentChallengeData.timeLimit,
      score: 0
    }]);
    
    setStreak(0);

    if (currentChallenge < filteredChallenges.length - 1) {
      setCurrentChallenge(prev => prev + 1);
      setQuery("");
      setTimeLeft(filteredChallenges[currentChallenge + 1].timeLimit);
    } else {
      finishGame();
    }
  };

  const finishGame = async () => {
    // Update user progress before showing results
    await updateUserProgress(score, correctAnswers, filteredChallenges.length, totalGameTime);
    setGameState('finished');
  };

  const resetGame = () => {
    setGameState('menu');
    setQuery("");
    setCurrentChallenge(0);
    setTimeLeft(0);
    setScore(0);
    setStreak(0);
    setCorrectAnswers(0);
    setGameResults([]);
    setTotalGameTime(0);
  };

  if (gameState === 'menu') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-orange-50 to-red-50 p-6">
        <div className="max-w-4xl mx-auto space-y-6">
          <div className="flex items-center gap-4 mb-8">
            <Link to={createPageUrl("Dashboard")}>
              <Button variant="outline" size="icon" className="hover:bg-orange-100">
                <ArrowLeft className="w-4 h-4" />
              </Button>
            </Link>
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-orange-600 to-red-600 bg-clip-text text-transparent">
                SQL Speed Challenge ⚡
              </h1>
              <p className="text-slate-600">Test your SQL skills under time pressure!</p>
            </div>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center space-y-8"
          >
            <Card className="bg-white/70 backdrop-blur-sm border-0 shadow-xl p-8">
              <div className="space-y-6">
                <div className="w-20 h-20 mx-auto bg-gradient-to-r from-orange-500 to-red-500 rounded-full flex items-center justify-center shadow-lg">
                  <Timer className="w-10 h-10 text-white" />
                </div>
                
                <div>
                  <h2 className="text-2xl font-bold mb-4">Choose Your Challenge</h2>
                  <p className="text-slate-600 mb-6">
                    Answer SQL questions as fast as you can. Each question has a time limit!
                  </p>
                </div>

                <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
                  <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                    <Button
                      onClick={() => startGame('easy')}
                      className="w-full h-20 bg-gradient-to-r from-green-500 to-emerald-500 hover:shadow-lg"
                    >
                      <div className="text-center">
                        <div className="font-bold">Easy Mode</div>
                        <div className="text-xs opacity-90">Basic queries</div>
                      </div>
                    </Button>
                  </motion.div>

                  <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                    <Button
                      onClick={() => startGame('medium')}
                      className="w-full h-20 bg-gradient-to-r from-yellow-500 to-orange-500 hover:shadow-lg"
                    >
                      <div className="text-center">
                        <div className="font-bold">Medium Mode</div>
                        <div className="text-xs opacity-90">Intermediate queries</div>
                      </div>
                    </Button>
                  </motion.div>

                  <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                    <Button
                      onClick={() => startGame('hard')}
                      className="w-full h-20 bg-gradient-to-r from-red-500 to-pink-500 hover:shadow-lg"
                    >
                      <div className="text-center">
                        <div className="font-bold">Hard Mode</div>
                        <div className="text-xs opacity-90">Advanced queries</div>
                      </div>
                    </Button>
                  </motion.div>

                  <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                    <Button
                      onClick={() => startGame('all')}
                      className="w-full h-20 bg-gradient-to-r from-purple-500 to-blue-500 hover:shadow-lg"
                    >
                      <div className="text-center">
                        <div className="font-bold">All Levels</div>
                        <div className="text-xs opacity-90">Mixed difficulty</div>
                      </div>
                    </Button>
                  </motion.div>
                </div>

                <div className="grid md:grid-cols-3 gap-6 mt-8 text-sm text-slate-600">
                  <div className="flex items-center gap-2">
                    <Timer className="w-4 h-4 text-orange-500" />
                    <span>Time pressure builds skill</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Zap className="w-4 h-4 text-yellow-500" />
                    <span>Bonus points for speed</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Target className="w-4 h-4 text-green-500" />
                    <span>Streak multipliers</span>
                  </div>
                </div>
              </div>
            </Card>
          </motion.div>
        </div>
      </div>
    );
  }

  if (gameState === 'finished') {
    const accuracy = filteredChallenges.length > 0 ? Math.round((correctAnswers / filteredChallenges.length) * 100) : 0;
    const averageTime = gameResults.length > 0 ? gameResults.reduce((sum, r) => sum + r.timeUsed, 0) / gameResults.length : 0;

    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-orange-50 to-red-50 p-6">
        <div className="max-w-4xl mx-auto space-y-6">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center"
          >
            <Card className="bg-white/70 backdrop-blur-sm border-0 shadow-xl p-8">
              <div className="space-y-6">
                <div className="w-20 h-20 mx-auto bg-gradient-to-r from-yellow-500 to-orange-500 rounded-full flex items-center justify-center shadow-lg">
                  <Trophy className="w-10 h-10 text-white" />
                </div>
                
                <div>
                  <h2 className="text-3xl font-bold mb-2">Challenge Complete! 🎉</h2>
                  <p className="text-slate-600">Here's how you performed:</p>
                </div>

                <div className="grid md:grid-cols-4 gap-6">
                  <div className="text-center">
                    <div className="text-3xl font-bold text-orange-600">{score}</div>
                    <div className="text-sm text-slate-500">Total Score</div>
                  </div>
                  <div className="text-center">
                    <div className="text-3xl font-bold text-green-600">{accuracy}%</div>
                    <div className="text-sm text-slate-500">Accuracy</div>
                  </div>
                  <div className="text-center">
                    <div className="text-3xl font-bold text-blue-600">{correctAnswers}</div>
                    <div className="text-sm text-slate-500">Correct Answers</div>
                  </div>
                  <div className="text-center">
                    <div className="text-3xl font-bold text-purple-600">{Math.round(averageTime)}s</div>
                    <div className="text-sm text-slate-500">Avg Time</div>
                  </div>
                </div>

                <div className="flex gap-4 justify-center">
                  <Button
                    onClick={() => startGame(difficulty)}
                    className="bg-gradient-to-r from-orange-500 to-red-500"
                  >
                    <Play className="w-4 h-4 mr-2" />
                    Play Again
                  </Button>
                  <Button variant="outline" onClick={resetGame}>
                    <RotateCcw className="w-4 h-4 mr-2" />
                    Main Menu
                  </Button>
                </div>
              </div>
            </Card>
          </motion.div>

          {/* Detailed Results */}
          <Card className="bg-white/70 backdrop-blur-sm border-0 shadow-lg">
            <CardHeader>
              <CardTitle>Detailed Results</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {gameResults.map((result, index) => (
                  <div
                    key={index}
                    className={`p-4 rounded-lg border ${
                      result.correct ? 'border-green-200 bg-green-50' : 'border-red-200 bg-red-50'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-medium">Q{index + 1}: {result.challenge.question}</span>
                      <div className="flex items-center gap-2">
                        <Badge className={result.correct ? 'bg-green-500' : 'bg-red-500'}>
                          {result.correct ? '✓' : '✗'}
                        </Badge>
                        <span className="text-sm text-slate-500">{result.timeUsed}s</span>
                        <span className="text-sm font-bold">+{result.score}</span>
                      </div>
                    </div>
                    {!result.correct && (
                      <div className="text-sm space-y-1">
                        <div><strong>Your answer:</strong> <code className="bg-white px-2 py-1 rounded">{result.userAnswer || 'No answer'}</code></div>
                        <div><strong>Correct answer:</strong> <code className="bg-white px-2 py-1 rounded">{result.challenge.answer}</code></div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  // Playing state
  const progressPercentage = ((currentChallenge + 1) / filteredChallenges.length) * 100;
  const timePercentage = (timeLeft / currentChallengeData.timeLimit) * 100;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-orange-50 to-red-50 p-6">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Game Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="outline" onClick={resetGame} size="icon">
              <ArrowLeft className="w-4 h-4" />
            </Button>
            <div>
              <h1 className="text-2xl font-bold text-orange-600">Speed Challenge</h1>
              <p className="text-sm text-slate-500">
                Question {currentChallenge + 1} of {filteredChallenges.length}
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-orange-600">{score}</div>
              <div className="text-xs text-slate-500">Score</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-600">{streak}</div>
              <div className="text-xs text-slate-500">Streak</div>
            </div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="space-y-2">
          <div className="flex justify-between text-sm text-slate-600">
            <span>Progress</span>
            <span>{currentChallenge + 1}/{filteredChallenges.length}</span>
          </div>
          <Progress value={progressPercentage} className="h-2" />
        </div>

        {/* Timer */}
        <motion.div
          animate={{ scale: timeLeft <= 10 ? [1, 1.05, 1] : 1 }}
          transition={{ duration: 0.5, repeat: timeLeft <= 10 ? Infinity : 0 }}
        >
          <Card className={`border-0 shadow-lg ${timeLeft <= 10 ? 'bg-red-50 border-red-200' : 'bg-white/70 backdrop-blur-sm'}`}>
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <Timer className={`w-5 h-5 ${timeLeft <= 10 ? 'text-red-500' : 'text-orange-500'}`} />
                  <span className="font-medium">Time Left: {timeLeft}s</span>
                </div>
                <Badge className={`${
                  currentChallengeData.difficulty === 'Easy' ? 'bg-green-500' :
                  currentChallengeData.difficulty === 'Medium' ? 'bg-yellow-500' :
                  currentChallengeData.difficulty === 'Hard' ? 'bg-red-500' : 'bg-purple-500'
                }`}>
                  {currentChallengeData.difficulty}
                </Badge>
              </div>
              <Progress value={timePercentage} className="h-2" />
            </CardContent>
          </Card>
        </motion.div>

        {/* Challenge */}
        <motion.div
          key={currentChallenge}
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.3 }}
        >
          <Card className="bg-white/70 backdrop-blur-sm border-0 shadow-lg">
            <CardHeader>
              <CardTitle className="text-xl">{currentChallengeData.question}</CardTitle>
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-500">
                  Write your SQL query below
                </span>
                <Badge className="bg-gradient-to-r from-orange-500 to-red-500 text-white">
                  {currentChallengeData.points} points
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <Textarea
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Type your SQL query here..."
                className="min-h-32 font-mono text-sm bg-slate-50 border-slate-200 focus:border-orange-300 focus:ring-orange-200"
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && e.ctrlKey) {
                    submitAnswer();
                  }
                }}
              />
              
              <div className="flex gap-3">
                <Button
                  onClick={submitAnswer}
                  disabled={!query.trim()}
                  className="bg-gradient-to-r from-orange-500 to-red-500 hover:shadow-lg transition-all duration-300"
                >
                  <Zap className="w-4 h-4 mr-2" />
                  Submit Answer
                </Button>
                <span className="text-xs text-slate-500 self-center">
                  Tip: Press Ctrl+Enter to submit quickly
                </span>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
