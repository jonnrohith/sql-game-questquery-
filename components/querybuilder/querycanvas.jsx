import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Code } from "lucide-react";

export default function QueryCanvas({ query, onQueryChange }) {
  return (
    <Card className="bg-white/70 backdrop-blur-sm border-0 shadow-lg">
      <CardHeader>
        <CardTitle className="text-lg flex items-center gap-2">
          <Code className="w-5 h-5 text-purple-600" />
          Your Query
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Textarea
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          placeholder="Build your SQL query here..."
          className="min-h-32 font-mono text-sm bg-slate-50 border-slate-200 focus:border-purple-300 focus:ring-purple-200"
        />
        <div className="mt-3 text-xs text-slate-500">
          <p>💡 Tip: Use the tools on the left or type directly</p>
        </div>
      </CardContent>
    </Card>
  );
}