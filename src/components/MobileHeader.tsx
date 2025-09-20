import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { LogOut, Crown } from "lucide-react";
import nexusLogoFull from "@/assets/nexus-logo-full.png";

const MobileHeader = () => {
  const { user, logout } = useAuth();

  return (
    <header className="fixed top-0 left-0 right-0 z-40 bg-background/95 backdrop-blur-xl border-b border-border/30 pt-[env(safe-area-inset-top)]">
      <div className="flex items-center justify-between h-16 px-4">
        {/* Logo Mobile */}
        <div className="flex items-center">
          <img src={nexusLogoFull} alt="NEXUS Intelligence" className="h-12 w-auto object-contain" />
        </div>

        {/* User Actions Mobile */}
        <div className="flex items-center space-x-2">
          <div className="flex items-center space-x-2">
            <Crown className="w-4 h-4 text-primary" />
            <span className="text-xs font-medium text-foreground hidden xs:inline">
              {user?.name}
            </span>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={logout}
            className="h-8 w-8 p-0 text-muted-foreground hover:text-foreground"
            data-testid="button-logout-mobile"
          >
            <LogOut className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </header>
  );
};

export default MobileHeader;