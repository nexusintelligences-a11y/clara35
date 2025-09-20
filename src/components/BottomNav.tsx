import { useNavigate, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { 
  LayoutDashboard,
  BarChart3,
  Users,
  Calendar,
  Settings,
} from "lucide-react";

const BottomNav = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const navItems = [
    { 
      path: "/dashboard", 
      label: "Dashboard", 
      icon: LayoutDashboard,
      active: location.pathname === "/dashboard"
    },
    { 
      path: "/analise", 
      label: "Análise", 
      icon: BarChart3,
      active: location.pathname === "/analise"
    },
    { 
      path: "/clients", 
      label: "Clientes", 
      icon: Users,
      active: location.pathname === "/clients"
    },
    { 
      path: "/calendar", 
      label: "Calendário", 
      icon: Calendar,
      active: location.pathname === "/calendar"
    },
    { 
      path: "/settings", 
      label: "Configurações", 
      icon: Settings,
      active: location.pathname === "/settings"
    }
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-background/95 backdrop-blur-xl border-t border-border/30 pb-[env(safe-area-inset-bottom)]">
      <div className="flex items-center justify-around px-2 pt-2 pb-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <Button
              key={item.path}
              variant="ghost"
              size="sm"
              onClick={() => navigate(item.path)}
              className={`flex-1 flex flex-col items-center justify-center h-14 px-1 py-2 rounded-lg transition-all duration-200 ${
                item.active 
                  ? 'bg-primary/10 text-primary' 
                  : 'text-muted-foreground hover:text-foreground hover:bg-accent/50'
              }`}
              data-testid={`nav-${item.path.replace('/', '')}`}
            >
              <Icon className={`w-5 h-5 ${item.active ? 'text-primary' : ''}`} />
              <span className={`text-[10px] font-medium mt-1 ${item.active ? 'text-primary' : ''}`}>
                {item.label}
              </span>
            </Button>
          );
        })}
      </div>
    </nav>
  );
};

export default BottomNav;