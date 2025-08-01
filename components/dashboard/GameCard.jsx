import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { ArrowRight, Clock } from "lucide-react";
import { motion } from "framer-motion";

export default function GameCard({ game, index }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
      whileHover={{ scale: 1.02 }}
    >
      <Card className="group relative overflow-hidden bg-white/70 backdrop-blur-sm border-0 shadow-lg hover:shadow-2xl transition-all duration-500">
        <div className={`absolute inset-0 bg-gradient-to-br ${game.color} opacity-0 group-hover:opacity-10 transition-opacity duration-500`} />
        
        <CardHeader className="relative z-10">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div className={`p-3 rounded-xl bg-gradient-to-r ${game.color} shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                <game.icon className="w-6 h-6 text-white" />
              </div>
              <div>
                <CardTitle className="text-xl group-hover:text-transparent group-hover:bg-gradient-to-r group-hover:bg-clip-text group-hover:from-purple-600 group-hover:to-blue-600 transition-all duration-300">
                  {game.title}
                </CardTitle>
                <Badge variant="outline" className="mt-1 text-xs">
                  {game.difficulty}
                </Badge>
              </div>
            </div>
          </div>
        </CardHeader>

        <CardContent className="relative z-10 space-y-4">
          <p className="text-slate-600 leading-relaxed">{game.description}</p>
          
          <div className="flex items-center gap-2 text-sm text-slate-500">
            <Clock className="w-4 h-4" />
            <span>{game.estimatedTime}</span>
          </div>

          <Link to={createPageUrl(game.path)}>
            <Button 
              className={`w-full bg-gradient-to-r ${game.color} hover:shadow-lg transition-all duration-300 group-hover:scale-105`}
            >
              Start Playing
              <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform duration-200" />
            </Button>
          </Link>
        </CardContent>
      </Card>
    </motion.div>
  );
}