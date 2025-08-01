import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Trophy } from "lucide-react";
import { motion } from "framer-motion";

export default function AchievementCard({ achievement, index }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: index * 0.1 }}
      whileHover={{ scale: 1.05 }}
    >
      <Card className="bg-gradient-to-r from-yellow-400 to-orange-500 text-white border-0 shadow-lg hover:shadow-xl transition-all duration-300">
        <CardContent className="p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
              <Trophy className="w-5 h-5" />
            </div>
            <div className="flex-1">
              <h3 className="font-semibold">{achievement.name}</h3>
              <p className="text-xs text-orange-100">{achievement.description}</p>
            </div>
            <Badge className="bg-white/20 text-white border-white/30">
              +{achievement.points}
            </Badge>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}