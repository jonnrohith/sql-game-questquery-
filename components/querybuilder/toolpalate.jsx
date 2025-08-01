import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Database, Filter, SortAsc, Group } from "lucide-react";
import { motion } from "framer-motion";

const toolCategories = [
  {
    name: "Basic",
    icon: Database,
    tools: [
      { name: "SELECT", description: "Choose columns", syntax: "SELECT" },
      { name: "FROM", description: "Choose table", syntax: "FROM" },
      { name: "*", description: "All columns", syntax: "*" },
      { name: ",", description: "Separator", syntax: "," }
    ]
  },
  {
    name: "Filtering",
    icon: Filter,
    tools: [
      { name: "WHERE", description: "Add conditions", syntax: "WHERE" },
      { name: "AND", description: "Multiple conditions", syntax: "AND" },
      { name: "OR", description: "Alternative conditions", syntax: "OR" },
      { name: ">", description: "Greater than", syntax: ">" },
      { name: "<", description: "Less than", syntax: "<" },
      { name: "=", description: "Equals", syntax: "=" }
    ]
  },
  {
    name: "Sorting",
    icon: SortAsc,
    tools: [
      { name: "ORDER BY", description: "Sort results", syntax: "ORDER BY" },
      { name: "ASC", description: "Ascending", syntax: "ASC" },
      { name: "DESC", description: "Descending", syntax: "DESC" }
    ]
  }
];

export default function ToolPalette({ onToolSelect }) {
  return (
    <Card className="bg-white/70 backdrop-blur-sm border-0 shadow-lg h-fit">
      <CardHeader>
        <CardTitle className="text-lg">SQL Tools</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {toolCategories.map((category, categoryIndex) => (
          <motion.div
            key={category.name}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: categoryIndex * 0.1 }}
            className="space-y-2"
          >
            <div className="flex items-center gap-2">
              <category.icon className="w-4 h-4 text-purple-600" />
              <h3 className="font-medium text-sm">{category.name}</h3>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {category.tools.map((tool, toolIndex) => (
                <motion.div
                  key={tool.name}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onToolSelect(tool.syntax)}
                    className="w-full justify-start text-xs h-12 hover:bg-purple-50 hover:border-purple-200 transition-all duration-200"
                    title={tool.description}
                  >
                    <div className="text-left">
                      <div className="font-mono font-bold">{tool.name}</div>
                      <div className="text-xs text-slate-500 truncate">{tool.description}</div>
                    </div>
                  </Button>
                </motion.div>
              ))}
            </div>
          </motion.div>
        ))}
        
        <div className="pt-2 border-t">
          <h3 className="font-medium text-sm mb-2">Sample Data</h3>
          <div className="space-y-1 text-xs">
            <Badge variant="outline" className="text-xs">users (name, email, age)</Badge>
            <Badge variant="outline" className="text-xs">orders (id, user_id, total)</Badge>
            <Badge variant="outline" className="text-xs">products (name, price, category)</Badge>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}