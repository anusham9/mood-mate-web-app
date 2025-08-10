import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export const WelcomeHeader = () => {
  return (
    <div className="bg-gradient-to-br from-journal-accent via-journal-accent/90 to-pink-500 text-white p-6 rounded-3xl mb-6">
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <h1 className="text-3xl font-bold mb-2">Welcome Back</h1>
          <p className="text-white/90 text-lg">Are you ready to journal today?</p>
        </div>
        <div className="relative">
          <Avatar className="h-12 w-12 border-2 border-white/30">
            <AvatarImage src="/lovable-uploads/e8e012f7-7455-4aef-af04-595a0671d8df.png" />
            <AvatarFallback className="bg-white/20 text-white">U</AvatarFallback>
          </Avatar>
          <div className="absolute -bottom-1 -right-1 h-4 w-4 bg-green-500 rounded-full border-2 border-white"></div>
        </div>
      </div>
    </div>
  );
};