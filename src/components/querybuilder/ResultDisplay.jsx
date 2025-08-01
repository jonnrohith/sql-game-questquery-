import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CheckCircle, XCircle } from "lucide-react";

export default function ResultDisplay({ isCorrect, message, expectedQuery, actualQuery }) {
  if (isCorrect === null) {
    return null;
  }

  return (
    <Card className={`bg-white/70 backdrop-blur-sm border-0 shadow-lg ${
      isCorrect ? 'border-green-200' : 'border-red-200'
    }`}>
      <CardContent className="p-6">
        <div className="flex items-center gap-3 mb-4">
          {isCorrect ? (
            <CheckCircle className="w-6 h-6 text-green-600" />
          ) : (
            <XCircle className="w-6 h-6 text-red-600" />
          )}
          <div>
            <h3 className={`font-semibold ${isCorrect ? 'text-green-800' : 'text-red-800'}`}>
              {isCorrect ? 'Correct!' : 'Try Again'}
            </h3>
            <p className="text-sm text-slate-600">{message}</p>
          </div>
        </div>
        
        {!isCorrect && expectedQuery && (
          <div className="space-y-2">
            <div>
              <p className="text-sm font-medium text-slate-700">Expected Query:</p>
              <div className="bg-green-50 border border-green-200 rounded p-3 mt-1">
                <code className="text-sm text-green-800">{expectedQuery}</code>
              </div>
            </div>
            {actualQuery && (
              <div>
                <p className="text-sm font-medium text-slate-700">Your Query:</p>
                <div className="bg-red-50 border border-red-200 rounded p-3 mt-1">
                  <code className="text-sm text-red-800">{actualQuery}</code>
                </div>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
} 