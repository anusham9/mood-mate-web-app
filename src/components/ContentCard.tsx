import { Card, CardContent } from "@/components/ui/card";
import { BookOpen } from "lucide-react";

export const ContentCard = () => {
  return (
    <Card className="bg-gradient-to-br from-yellow-50 to-orange-50 border-2 border-yellow-300 mb-8">
      <CardContent className="p-6">
        <div className="flex items-start gap-4">
          <div className="h-10 w-10 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-lg flex items-center justify-center flex-shrink-0 mt-1">
            <BookOpen className="h-5 w-5 text-white" />
          </div>
          <div className="flex-1">
            <h3 className="text-lg font-bold text-gray-800 mb-3">Mindful Practices for Stress Relief</h3>
            <p className="text-gray-600 text-sm leading-relaxed">
              Research from Harvard Medical School shows that just 10 minutes of deep breathing can reduce cortisol levels by up to 23%. Try this simple 5-4-3-2-1 grounding technique to center yourself: notice 5 things you can see, 4 things you can touch, 3 things you can hear, 2 things you can smell, and 1 thing you can taste. This mindful practice helps bring your focus back to the present moment and naturally calms your nervous system.
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};