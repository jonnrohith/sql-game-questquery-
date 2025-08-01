import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";

export default function QueryCanvas({ query, setQuery, isCorrect, showHint, hint }) {
  return (
    <Card className="bg-white/70 backdrop-blur-sm border-0 shadow-lg">
      <CardHeader>
        <CardTitle className="text-xl font-bold text-slate-800">Your SQL Query</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <Textarea
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Write your SQL query here..."
          className={`min-h-[120px] text-sm font-mono ${
            isCorrect === true ? 'border-green-500 bg-green-50' : 
            isCorrect === false ? 'border-red-500 bg-red-50' : ''
          }`}
        />
        {showHint && hint && (
          <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
            <p className="text-sm text-blue-800">
              <strong>Hint:</strong> {hint}
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
} 