import { Trophy, Flame, Brain } from "lucide-react";

interface HeaderProps {
  user?: {
    username: string;
    totalScore: number;
    streak: number;
  };
}

export function Header({ user }: HeaderProps) {
  const getInitials = (username: string) => {
    return username.split(' ').map(name => name[0]).join('').toUpperCase().slice(0, 2);
  };

  return (
    <header className="bg-card border-b border-border shadow-sm" data-testid="header-main">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center space-x-4">
            <div className="bg-gradient-to-r from-primary to-accent rounded-lg p-2">
              <Brain className="text-primary-foreground text-xl" data-testid="logo-brain" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-foreground" data-testid="text-title">AI Aptitude Mentor</h1>
              <p className="text-sm text-muted-foreground" data-testid="text-subtitle">Smart Preparation System</p>
            </div>
          </div>
          
          {user && (
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <Trophy className="text-yellow-500 w-4 h-4" data-testid="icon-trophy" />
                <span className="text-sm font-medium" data-testid="text-score">
                  {user.totalScore.toLocaleString()} pts
                </span>
              </div>
              <div className="flex items-center space-x-2">
                <Flame className="text-orange-500 w-4 h-4" data-testid="icon-streak" />
                <span className="text-sm font-medium" data-testid="text-streak">
                  {user.streak} days
                </span>
              </div>
              <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
                <span className="text-xs font-bold text-primary-foreground" data-testid="text-initials">
                  {getInitials(user.username)}
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
