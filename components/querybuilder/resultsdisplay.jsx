import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CheckCircle, XCircle, Trophy } from "lucide-react";
import { motion } from "framer-motion";

export default function ResultDisplay({ isCorrect, targetQuery, builtQuery, points }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <Card className={`border-0 shadow-lg ${
        isCorrect 
          ? 'bg-gradient-to-r from-green-50 to-emerald-50 border-green-200' 
          : 'bg-gradient-to-r from-red-50 to-pink-50 border-red-200'
      }`}>
        <CardContent className="p-6">
          <div className="flex items-center gap-3 mb-4">
            {isCorrect ? (
              <>
                <div className="w-10 h-10 bg-gradient-to-r from-green-500 to-emerald-500 rounded-full flex items-center justify-center">
                  <CheckCircle className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-green-800">Perfect! 🎉</h3>
                  <p className="text-green-600">Your query is correct!</p>
                </div>
                <div className="ml-auto">
                  <Badge className="bg-gradient-to-r from-green-500 to-emerald-500 text-white">
                    <Trophy className="w-3 h-3 mr-1" />
                    +{points} XP
                  </Badge>
                </div>
              </>
            ) : (
              <>
                <div className="w-10 h-10 bg-gradient-to-r from-red-500 to-pink-500 rounded-full flex items-center justify-center">
                  <XCircle className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-red-800">Not quite right</h3>
                  <p className="text-red-600">Let's compare your query</p>
                </div>
              </>
            )}
          </div>

          {!isCorrect && (
            <div className="space-y-3">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <h4 className="font-semibold text-sm text-slate-700 mb-2">Your Query:</h4>
                  <div className="bg-white p-3 rounded-lg border font-mono text-sm">
                    {builtQuery || "Empty query"}
                  </div>
                </div>
                <div>
                  <h4 className="font-semibold text-sm text-slate-700 mb-2">Expected Query:</h4>
                  <div className="bg-green-50 p-3 rounded-lg border border-green-200 font-mono text-sm text-green-800">
                    {targetQuery}
                  </div>
                </div>
              </div>
              <p className="text-sm text-slate-600">
                💡 Compare the queries above and try again. Pay attention to spacing and keywords.
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}