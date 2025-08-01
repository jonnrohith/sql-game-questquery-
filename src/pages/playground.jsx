import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Play, Database, Table, Zap, RotateCcw } from "lucide-react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { motion } from "framer-motion";

const sampleTables = [
  {
    name: "employees",
    description: "Company employee data",
    columns: ["id", "name", "department", "salary", "hire_date"],
    sampleData: [
      { id: 1, name: "Alice Johnson", department: "Engineering", salary: 85000, hire_date: "2022-01-15" },
      { id: 2, name: "Bob Smith", department: "Marketing", salary: 65000, hire_date: "2021-06-10" },
      { id: 3, name: "Carol Davis", department: "Engineering", salary: 92000, hire_date: "2020-03-22" }
    ]
  },
  {
    name: "orders",
    description: "Customer order records",
    columns: ["order_id", "customer_name", "product", "quantity", "order_date"],
    sampleData: [
      { order_id: 101, customer_name: "John Doe", product: "Laptop", quantity: 1, order_date: "2024-01-15" },
      { order_id: 102, customer_name: "Jane Smith", product: "Mouse", quantity: 2, order_date: "2024-01-16" },
      { order_id: 103, customer_name: "Mike Johnson", product: "Keyboard", quantity: 1, order_date: "2024-01-17" }
    ]
  }
];

const quickQueries = [
  {
    name: "Show All Employees",
    query: "SELECT * FROM employees;",
    description: "Display all employee records"
  },
  {
    name: "High Salary Employees",
    query: "SELECT name, salary FROM employees WHERE salary > 80000;",
    description: "Find employees earning more than $80,000"
  },
  {
    name: "Recent Orders",
    query: "SELECT * FROM orders WHERE order_date >= '2024-01-16';",
    description: "Show orders from January 16th onwards"
  },
  {
    name: "Engineering Department",
    query: "SELECT name, salary FROM employees WHERE department = 'Engineering';",
    description: "List all engineering employees"
  }
];

export default function Playground() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState(null);
  const [isExecuting, setIsExecuting] = useState(false);
  const [selectedTable, setSelectedTable] = useState(null);

  const executeQuery = async () => {
    setIsExecuting(true);
    
    // Simulate query execution
    setTimeout(() => {
      // Simple query parsing and result simulation
      const queryLower = query.toLowerCase().trim();
      
      if (queryLower.includes('select') && queryLower.includes('employees')) {
        const table = sampleTables.find(t => t.name === 'employees');
        if (queryLower.includes('where salary > 80000')) {
          setResults({
            columns: ['name', 'salary'],
            data: table.sampleData.filter(emp => emp.salary > 80000).map(emp => ({
              name: emp.name,
              salary: emp.salary
            }))
          });
        } else if (queryLower.includes('engineering')) {
          setResults({
            columns: ['name', 'salary'],
            data: table.sampleData.filter(emp => emp.department === 'Engineering').map(emp => ({
              name: emp.name,
              salary: emp.salary
            }))
          });
        } else {
          setResults({
            columns: table.columns,
            data: table.sampleData
          });
        }
      } else if (queryLower.includes('select') && queryLower.includes('orders')) {
        const table = sampleTables.find(t => t.name === 'orders');
        setResults({
          columns: table.columns,
          data: table.sampleData
        });
      } else {
        setResults({
          error: "Query not recognized. Try selecting from 'employees' or 'orders' tables."
        });
      }
      
      setIsExecuting(false);
    }, 1000);
  };

  const insertQuickQuery = (quickQuery) => {
    setQuery(quickQuery.query);
    setResults(null);
  };

  const clearAll = () => {
    setQuery("");
    setResults(null);
    setSelectedTable(null);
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
              <h1 className="text-3xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">
                SQL Playground
              </h1>
              <p className="text-slate-600">Practice SQL with real data - experiment freely!</p>
            </div>
          </div>
          <Badge className="bg-gradient-to-r from-green-500 to-emerald-500 text-white px-4 py-2">
            Practice Mode
          </Badge>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Sidebar */}
          <div className="space-y-6">
            {/* Available Tables */}
            <Card className="bg-white/70 backdrop-blur-sm border-0 shadow-lg">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Database className="w-5 h-5 text-green-600" />
                  Database Tables
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {sampleTables.map((table, index) => (
                  <motion.div
                    key={table.name}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <div
                      className={`p-3 rounded-lg border-2 cursor-pointer transition-all duration-200 ${
                        selectedTable === table.name
                          ? 'border-green-500 bg-green-50'
                          : 'border-slate-200 hover:border-green-300 hover:bg-green-50/50'
                      }`}
                      onClick={() => setSelectedTable(selectedTable === table.name ? null : table.name)}
                    >
                      <div className="flex items-center gap-2 mb-1">
                        <Table className="w-4 h-4 text-green-600" />
                        <span className="font-semibold text-sm">{table.name}</span>
                      </div>
                      <p className="text-xs text-slate-600 mb-2">{table.description}</p>
                      <div className="flex flex-wrap gap-1">
                        {table.columns.map(col => (
                          <Badge key={col} variant="outline" className="text-xs">
                            {col}
                          </Badge>
                        ))}
                      </div>
                      
                      {selectedTable === table.name && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          className="mt-3 pt-3 border-t border-green-200"
                        >
                          <p className="text-xs font-medium mb-2">Sample Data:</p>
                          <div className="text-xs space-y-1 bg-white p-2 rounded border max-h-32 overflow-y-auto">
                            {table.sampleData.slice(0, 2).map((row, i) => (
                              <div key={i} className="text-slate-600">
                                {Object.entries(row).map(([key, value]) => (
                                  <span key={key} className="mr-2">
                                    <strong>{key}:</strong> {value}
                                  </span>
                                ))}
                              </div>
                            ))}
                          </div>
                        </motion.div>
                      )}
                    </div>
                  </motion.div>
                ))}
              </CardContent>
            </Card>

            {/* Quick Queries */}
            <Card className="bg-white/70 backdrop-blur-sm border-0 shadow-lg">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Zap className="w-5 h-5 text-yellow-600" />
                  Quick Start
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {quickQueries.map((quickQuery, index) => (
                  <motion.div
                    key={quickQuery.name}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => insertQuickQuery(quickQuery)}
                      className="w-full justify-start text-left h-auto p-3 hover:bg-yellow-50 hover:border-yellow-200"
                    >
                      <div>
                        <div className="font-medium text-sm">{quickQuery.name}</div>
                        <div className="text-xs text-slate-500 mt-1">{quickQuery.description}</div>
                      </div>
                    </Button>
                  </motion.div>
                ))}
              </CardContent>
            </Card>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Query Editor */}
            <Card className="bg-white/70 backdrop-blur-sm border-0 shadow-lg">
              <CardHeader>
                <CardTitle className="text-lg">SQL Editor</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Textarea
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Write your SQL query here...

Examples:
SELECT * FROM employees;
SELECT name, salary FROM employees WHERE salary > 75000;
SELECT * FROM orders WHERE order_date >= '2024-01-16';"
                  className="min-h-40 font-mono text-sm bg-slate-50 border-slate-200 focus:border-green-300 focus:ring-green-200"
                />
                
                <div className="flex gap-3">
                  <Button
                    onClick={executeQuery}
                    disabled={!query.trim() || isExecuting}
                    className="bg-gradient-to-r from-green-500 to-emerald-500 hover:shadow-lg transition-all duration-300"
                  >
                    {isExecuting ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                        Executing...
                      </>
                    ) : (
                      <>
                        <Play className="w-4 h-4 mr-2" />
                        Execute Query
                      </>
                    )}
                  </Button>
                  <Button variant="outline" onClick={clearAll}>
                    <RotateCcw className="w-4 h-4 mr-2" />
                    Clear All
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Results */}
            {results && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <Card className="bg-white/70 backdrop-blur-sm border-0 shadow-lg">
                  <CardHeader>
                    <CardTitle className="text-lg">Query Results</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {results.error ? (
                      <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                        <p className="text-red-800 font-medium">Error:</p>
                        <p className="text-red-600 text-sm mt-1">{results.error}</p>
                      </div>
                    ) : (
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
                                    {row[col]}
                                  </td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                        <div className="mt-3 text-xs text-slate-500">
                          {results.data.length} row(s) returned
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </motion.div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}