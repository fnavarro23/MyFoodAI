import { Home, MessageCircle, User } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils";

const BottomNav = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const navItems = [
    { path: "/", icon: Home, label: "Inicio" },
    { path: "/chat", icon: MessageCircle, label: "Chat" },
    { path: "/account", icon: User, label: "Cuenta" },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-primary rounded-t-3xl shadow-lg border-t border-primary/20 z-50">
      <div className="flex justify-around items-center h-20 px-4">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          const Icon = item.icon;
          
          return (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              className={cn(
                "flex flex-col items-center justify-center gap-1 px-6 py-2 rounded-2xl transition-all duration-300",
                isActive
                  ? "bg-accent text-accent-foreground scale-110"
                  : "text-primary-foreground hover:bg-primary/80"
              )}
            >
              <Icon className="w-6 h-6" />
              <span className="text-xs font-medium">{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};

export default BottomNav;
