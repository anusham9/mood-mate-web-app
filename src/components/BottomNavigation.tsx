import { Home, FileText, BarChart3, User } from "lucide-react";
import { Button } from "@/components/ui/button";

interface BottomNavigationProps {
  activeTab?: string;
  onTabChange?: (tab: string) => void;
}

export const BottomNavigation = ({ activeTab = "home", onTabChange }: BottomNavigationProps) => {
  const tabs = [
    { id: "home", icon: Home, label: "Home" },
    { id: "journal", icon: FileText, label: "Journal" },
    { id: "trends", icon: BarChart3, label: "Trends" },
    { id: "profile", icon: User, label: "Profile" },
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-border/50 backdrop-blur-sm">
      <div className="max-w-4xl mx-auto px-4 py-2">
        <div className="grid grid-cols-4 gap-1">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            
            return (
              <Button
                key={tab.id}
                variant="ghost"
                className={`h-16 flex-col gap-1 ${
                  isActive 
                    ? "text-journal-accent bg-journal-accent/10" 
                    : "text-gray-600 hover:text-journal-accent hover:bg-journal-accent/5"
                }`}
                onClick={() => onTabChange?.(tab.id)}
              >
                <Icon className="h-6 w-6" />
                <span className="text-xs font-medium">{tab.label}</span>
              </Button>
            );
          })}
        </div>
      </div>
    </div>
  );
};