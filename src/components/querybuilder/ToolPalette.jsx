import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

const sqlKeywords = [
  { keyword: "SELECT", description: "Select columns" },
  { keyword: "FROM", description: "Specify table" },
  { keyword: "WHERE", description: "Add conditions" },
  { keyword: "ORDER BY", description: "Sort results" },
  { keyword: "GROUP BY", description: "Group results" },
  { keyword: "HAVING", description: "Filter groups" },
  { keyword: "JOIN", description: "Combine tables" },
  { keyword: "INSERT", description: "Add data" },
  { keyword: "UPDATE", description: "Modify data" },
  { keyword: "DELETE", description: "Remove data" }
];

export default function ToolPalette({ onKeywordClick }) {
  return (
    <Card className="bg-white/70 backdrop-blur-sm border-0 shadow-lg">
      <CardHeader>
        <CardTitle className="text-lg font-bold text-slate-800">SQL Tools</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          <div>
            <h4 className="text-sm font-semibold text-slate-700 mb-2">Keywords</h4>
            <div className="grid grid-cols-2 gap-2">
              {sqlKeywords.map((item) => (
                <Button
                  key={item.keyword}
                  variant="outline"
                  size="sm"
                  onClick={() => onKeywordClick(item.keyword)}
                  className="text-xs h-8"
                >
                  {item.keyword}
                </Button>
              ))}
            </div>
          </div>
          
          <div>
            <h4 className="text-sm font-semibold text-slate-700 mb-2">Common Tables</h4>
            <div className="space-y-1">
              <Badge variant="secondary" className="text-xs">users</Badge>
              <Badge variant="secondary" className="text-xs">orders</Badge>
              <Badge variant="secondary" className="text-xs">products</Badge>
              <Badge variant="secondary" className="text-xs">categories</Badge>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
} 