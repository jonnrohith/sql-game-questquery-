
import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { ArrowLeft, Search, CheckCircle, XCircle, Eye, Lightbulb } from "lucide-react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { motion, AnimatePresence } from "framer-motion";
import { UserProgress, GameSession } from "@/entities/all";
import { User } from "@/entities/User";

const mysteries = [
  {
    id: 1,
    title: "The Missing Employee",
    difficulty: "Beginner",
    points: 250,
    scenario: "An employee named 'Sarah Chen' has gone missing from our records. Find Sarah Chen in the employees table.",
    database: {
      employees: [
        { id: 1, name: "John Smith", department: "Engineering", salary: 75000, active: true },
        { id: 2, name: "Sarah Chen", department: "Marketing", salary: 65000, active: false },
        { id: 3, name: "Mike Johnson", department: "Sales", salary: 70000, active: true },
        { id: 4, name: "Lisa Wong", department: "Marketing", salary: 68000, active: true }
      ]
    },
    expectedQuery: "SELECT * FROM employees WHERE name = 'Sarah Chen'",
    solution: "Sarah Chen was found! She is in the Marketing department with a salary of $65,000, but she is marked as inactive (active: false).",
    hint: "Use SELECT with WHERE clause to find Sarah Chen by name"
  },
  {
    id: 2,
    title: "The Salary Investigation",
    difficulty: "Intermediate",
    points: 400,
    scenario: "Find all employees in the Engineering department who earn more than $80,000 per year.",
    database: {
      employees: [
        { id: 1, name: "John Smith", department: "Engineering", salary: 75000, active: true },
        { id: 2, name: "Alice Johnson", department: "Engineering", salary: 95000, active: true },
        { id: 3, name: "Bob Wilson", department: "Engineering", salary: 85000, active: true },
        { id: 4, name: "Carol Davis", department: "Marketing", salary: 90000, active: true },
        { id: 5, name: "David Brown", department: "Engineering", salary: 82000, active: true }
      ]
    },
    expectedQuery: "SELECT * FROM employees WHERE department = 'Engineering' AND salary > 80000",
    solution: "Found 3 Engineering employees with salaries over $80,000: Alice Johnson ($95,000), Bob Wilson ($85,000), and David Brown ($82,000).",
    hint: "Use WHERE with AND to combine department and salary conditions"
  },
  {
    id: 3,
    title: "The Recent Orders Mystery",
    difficulty: "Advanced",
    points: 600,
    scenario: "Find all orders placed after January 15, 2024, and identify the customer who made the most expensive order.",
    database: {
      orders: [
        { id: 101, customer: "John Doe", product: "Laptop", amount: 1200, order_date: "2024-01-16" },
        { id: 102, customer: "Jane Smith", product: "Phone", amount: 800, order_date: "2024-01-17" },
        { id: 103, customer: "Mike Brown", product: "Tablet", amount: 1500, order_date: "2024-01-18" },
        { id: 104, customer: "Lisa Wilson", product: "Mouse", amount: 25, order_date: "2024-01-14" },
        { id: 105, customer: "Tom Davis", product: "Monitor", amount: 350, order_date: "2024-01-17" }
      ]
    },
    expectedQuery: "SELECT * FROM orders WHERE order_date > '2024-01-15' ORDER BY amount DESC",
    solution: "Found 4 recent orders. Mike Brown made the most expensive order: $1,500 for a Tablet on January 18, 2024.",
    hint: "Use WHERE for date filtering and ORDER BY to sort by amount in descending order"
  }
];

export default function Detective() {
  const [currentMystery, setCurrentMystery] = useState(0);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState(null);
  const [isSolved, setIsSolved] = useState(null);
  const [showHint, setShowHint] = useState(false);
  const [solvedMysteries, setSolvedMysteries] = useState(new Set());
  const [isUpdatingProgress, setIsUpdatingProgress] = useState(false);

  const mystery = mysteries[currentMystery];

  const updateUserProgress = async (points) => {
    setIsUpdatingProgress(true);
    try {
      const user = await User.me();
      if (!user || !user.id) {
        console.error("User not authenticated or ID missing.");
        return;
      }
      
      // Get or create user progress
      const progress = await UserProgress.getOrCreate(user.id);
      
      const newTotalPoints = (progress.total_points || 0) + points;
      const newLevel = Math.floor(newTotalPoints / 1000) + 1;
      
      // Update progress
      await UserProgress.updateProgress(user.id, {
        total_points: newTotalPoints,
        current_level: newLevel,
        game_stats: {
          ...progress.game_stats,
          detective_cases_solved: (progress.game_stats?.detective_cases_solved || 0) + 1,
          total_queries_written: (progress.game_stats?.total_queries_written || 0) + 1
        }
      });

      // Create game session record
      await GameSession.create({
        game_type: "detective",
        difficulty: mystery.difficulty.toLowerCase(),
        score: points,
        queries_attempted: 1,
        queries_correct: 1,
        time_spent: 10,
        completed: true
      });

      // Show level up notification if applicable
      if (newLevel > (progress.current_level || 1)) {
        console.log(`🎉 Level up! You are now level ${newLevel}!`);
      }
    } catch (error) {
      console.error("Error updating progress:", error);
    } finally {
      setIsUpdatingProgress(false);
    }
  };

  const executeQuery = async () => {
    console.log('Original query:', query);
    const normalizedQuery = query.trim().toLowerCase().replace(/\s+/g, ' ');
    const expectedNormalized = mystery.expectedQuery.toLowerCase().replace(/\s+/g, ' ');
    
    console.log('Current case:', mystery.id, mystery.title);
    console.log('Your query:', normalizedQuery);
    console.log('Expected query:', expectedNormalized);

    // Check if query matches exactly or is very close
    let isCorrect = false;
    
    // Exact match
    if (normalizedQuery === expectedNormalized) {
      isCorrect = true;
    } else {
      // Allow some flexibility for common variations
      if (mystery.id === 1) {
        // Case 1: Accept queries that find Sarah Chen
        isCorrect = normalizedQuery.includes('select') && 
                   normalizedQuery.includes('employees') && 
                   normalizedQuery.includes('sarah') && 
                   normalizedQuery.includes('chen');
      } else if (mystery.id === 2) {
        // Case 2: Accept queries that find Engineering employees with salary > 80000
        isCorrect = normalizedQuery.includes('select') && 
                   normalizedQuery.includes('employees') && 
                   normalizedQuery.includes('engineering') && 
                   normalizedQuery.includes('80000');
      } else if (mystery.id === 3) {
        // Case 3: Accept queries that find orders after 2024-01-15
        isCorrect = normalizedQuery.includes('select') && 
                   normalizedQuery.includes('orders') && 
                   normalizedQuery.includes('2024-01-15');
      }
    }

    // Simulate query execution based on the mystery's database
    const tableName = Object.keys(mystery.database)[0];
    const tableData = mystery.database[tableName];
    
    let queryResults = [];
    
    if (normalizedQuery.includes('select') && normalizedQuery.includes(tableName)) {
      if (mystery.id === 1) {
        // Sarah Chen case
        queryResults = tableData.filter(row => 
          row.name && row.name.toLowerCase().includes('sarah chen')
        );
      } else if (mystery.id === 2) {
        // Salary investigation case
        queryResults = tableData.filter(row => 
          row.department === 'Engineering' && row.salary > 80000
        );
      } else if (mystery.id === 3) {
        // Recent orders case
        queryResults = tableData.filter(row => 
          row.order_date > '2024-01-15'
        ).sort((a, b) => b.amount - a.amount);
      }
    }

    console.log('Query results:', queryResults);
    console.log('Is correct:', isCorrect);

    setResults({
      data: queryResults,
      columns: queryResults.length > 0 ? Object.keys(queryResults[0]) : [],
      isCorrect
    });
    
    setIsSolved(isCorrect);
    
    if (isCorrect) {
      console.log('Case solved! Updating progress...');
      setSolvedMysteries(prev => new Set([...prev, mystery.id]));
      // Update user progress
      await updateUserProgress(mystery.points);
      console.log('Progress updated successfully');
    } else {
      console.log('Query not correct. Try again.');
    }
  };

  const nextMystery = () => {
    console.log('Next mystery called. Current:', currentMystery, 'Total:', mysteries.length);
    if (currentMystery < mysteries.length - 1) {
      console.log('Advancing to next mystery...');
      setCurrentMystery(prev => prev + 1);
      setQuery("");
      setResults(null);
      setIsSolved(null);
      setShowHint(false);
      console.log('Advanced to mystery:', currentMystery + 1);
    } else {
      console.log('All mysteries completed!');
    }
  };

  const resetCase = () => {
    setQuery("");
    setResults(null);
    setIsSolved(null);
    setShowHint(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-purple-50 to-pink-50 p-6">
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
              <h1 className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                Database Detective 🕵️
              </h1>
              <p className="text-slate-600">Solve mysteries using your SQL investigation skills</p>
            </div>
          </div>
          <Badge className="bg-gradient-to-r from-purple-500 to-pink-500 text-white px-4 py-2">
            Case {currentMystery + 1} of {mysteries.length}
          </Badge>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Case File */}
          <motion.div
            key={mystery.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-4"
          >
            <Card className="bg-white/70 backdrop-blur-sm border-0 shadow-lg">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-xl text-purple-800">📁 Case File</CardTitle>
                  <Badge variant={mystery.difficulty === 'Beginner' ? 'default' : mystery.difficulty === 'Intermediate' ? 'secondary' : 'destructive'}>
                    {mystery.difficulty}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <h3 className="font-bold text-lg mb-2">{mystery.title}</h3>
                  <p className="text-slate-600 leading-relaxed">{mystery.scenario}</p>
                </div>
                
                <div className="space-y-3">
                  <Button
                    variant="outline"
                    onClick={() => setShowHint(!showHint)}
                    className="w-full"
                  >
                    <Lightbulb className="w-4 h-4 mr-2" />
                    {showHint ? 'Hide Hint' : 'Need a Clue?'}
                  </Button>
                  
                  <AnimatePresence>
                    {showHint && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg"
                      >
                        <p className="text-sm text-yellow-800">🔍 {mystery.hint}</p>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <div className="flex items-center justify-between text-sm">
                    <span className="text-slate-500">Reward:</span>
                    <Badge className="bg-gradient-to-r from-purple-500 to-pink-500 text-white">
                      {mystery.points} XP
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Evidence Database */}
            <Card className="bg-white/70 backdrop-blur-sm border-0 shadow-lg">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Eye className="w-5 h-5 text-purple-600" />
                  Evidence Database
                </CardTitle>
              </CardHeader>
              <CardContent>
                {Object.entries(mystery.database).map(([tableName, data]) => (
                  <div key={tableName} className="space-y-2">
                    <h4 className="font-semibold text-sm capitalize">{tableName} Table:</h4>
                    <div className="text-xs bg-slate-50 p-3 rounded border max-h-32 overflow-y-auto">
                      {data.slice(0, 3).map((row, i) => (
                        <div key={i} className="mb-1 text-slate-600">
                          {Object.entries(row).map(([key, value]) => (
                            <span key={key} className="mr-2">
                              <strong>{key}:</strong> {value}
                            </span>
                          ))}
                        </div>
                      ))}
                      {data.length > 3 && <div className="text-slate-500">... and {data.length - 3} more rows</div>}
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </motion.div>

          {/* Investigation Area */}
          <div className="lg:col-span-2 space-y-6">
            {/* SQL Investigation */}
            <Card className="bg-white/70 backdrop-blur-sm border-0 shadow-lg">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Search className="w-5 h-5 text-purple-600" />
                  SQL Investigation
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Textarea
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Write your investigation query here...

Example: SELECT * FROM employees WHERE department = 'Marketing'"
                  className="min-h-32 font-mono text-sm bg-slate-50 border-slate-200 focus:border-purple-300 focus:ring-purple-200"
                />
                
                <div className="flex gap-3">
                  <Button
                    onClick={executeQuery}
                    disabled={!query.trim() || isUpdatingProgress}
                    className="bg-gradient-to-r from-purple-500 to-pink-500 hover:shadow-lg transition-all duration-300"
                  >
                    <Search className="w-4 h-4 mr-2" />
                    {isUpdatingProgress ? 'Updating Progress...' : 'Investigate'}
                  </Button>
                  <Button variant="outline" onClick={resetCase} disabled={isUpdatingProgress}>
                    Reset Case
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Results */}
            <AnimatePresence>
              {results && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                >
                  <Card className={`border-0 shadow-lg ${
                    results.isCorrect 
                      ? 'bg-gradient-to-r from-green-50 to-emerald-50' 
                      : 'bg-gradient-to-r from-blue-50 to-cyan-50'
                  }`}>
                    <CardHeader>
                      <div className="flex items-center gap-3">
                        {results.isCorrect ? (
                          <>
                            <div className="w-10 h-10 bg-gradient-to-r from-green-500 to-emerald-500 rounded-full flex items-center justify-center">
                              <CheckCircle className="w-6 h-6 text-white" />
                            </div>
                            <div>
                              <CardTitle className="text-green-800">Case Solved! 🎉</CardTitle>
                              <p className="text-green-600">Excellent detective work!</p>
                            </div>
                            <div className="ml-auto">
                              <Badge className="bg-gradient-to-r from-green-500 to-emerald-500 text-white">
                                +{mystery.points} XP
                              </Badge>
                            </div>
                          </>
                        ) : (
                          <>
                            <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-full flex items-center justify-center">
                              <Search className="w-6 h-6 text-white" />
                            </div>
                            <div>
                              <CardTitle className="text-blue-800">Investigation Results</CardTitle>
                              <p className="text-blue-600">Keep investigating...</p>
                            </div>
                          </>
                        )}
                      </div>
                    </CardHeader>
                    <CardContent>
                      {results.data.length > 0 ? (
                        <div className="overflow-x-auto">
                          <table className="w-full text-sm">
                            <thead>
                              <tr className="border-b border-slate-200 bg-slate-50">
                                {results.columns.map(col => (
                                  <th key={col} className="px-4 py-2 text-left font-semibold text-slate-700">
                                    {col}
                                  </th>
                                ))}
                              </tr>
                            </thead>
                            <tbody>
                              {results.data.map((row, index) => (
                                <tr key={index} className="border-b border-slate-100 hover:bg-slate-50">
                                  {results.columns.map(col => (
                                    <td key={col} className="px-4 py-2 text-slate-600">
                                      {String(row[col])}
                                    </td>
                                  ))}
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      ) : (
                        <p className="text-slate-500 italic">No evidence found with this query.</p>
                      )}

                      {results.isCorrect && (
                        <div className="mt-4 p-4 bg-green-100 border border-green-200 rounded-lg">
                          <p className="text-green-800 font-medium">🔍 Case Evidence:</p>
                          <p className="text-green-700 text-sm mt-1">{mystery.solution}</p>
                          
                          {currentMystery < mysteries.length - 1 && (
                            <Button 
                              onClick={() => {
                                console.log('Next Case button clicked!');
                                nextMystery();
                              }}
                              className="mt-3 bg-gradient-to-r from-purple-500 to-pink-500"
                              disabled={isUpdatingProgress}
                            >
                              Next Case →
                            </Button>
                          )}
                          {currentMystery >= mysteries.length - 1 && (
                            <div className="mt-3 p-3 bg-purple-100 border border-purple-200 rounded-lg">
                              <p className="text-purple-800 font-medium">🎉 All cases completed!</p>
                              <p className="text-purple-700 text-sm">You've solved all the mysteries!</p>
                            </div>
                          )}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Progress */}
        <Card className="bg-white/70 backdrop-blur-sm border-0 shadow-lg">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">Investigation Progress</h3>
              <span className="text-sm text-slate-500">
                {solvedMysteries.size} of {mysteries.length} cases solved
              </span>
            </div>
            <div className="grid grid-cols-3 md:grid-cols-6 lg:grid-cols-12 gap-2">
              {mysteries.map((mystery, index) => (
                <div
                  key={mystery.id}
                  className={`w-full h-8 rounded-lg flex items-center justify-center text-xs font-medium transition-all duration-300 ${
                    solvedMysteries.has(mystery.id)
                      ? 'bg-gradient-to-r from-green-500 to-emerald-500 text-white shadow-lg'
                      : index === currentMystery
                      ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white'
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
