import { ChefHat, BookOpen, ShoppingCart, Sparkles, ChevronRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { useAuth } from "@/contexts/AuthContext";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

const Home = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [userName, setUserName] = useState("Chef");

  useEffect(() => {
    if (user) loadProfile();
  }, [user]);

  const loadProfile = async () => {
    const { data } = await supabase
      .from("profiles")
      .select("full_name")
      .eq("id", user!.id)
      .single();
    if (data?.full_name) setUserName(data.full_name);
  };

  const quickActions = [
    {
      title: "¿Qué puedo cocinar con pollo?",
      icon: ChefHat,
      color: "bg-accent/10 hover:bg-accent/20",
      action: () => navigate("/chat"),
    },
    {
      title: "Dame un menú semanal",
      icon: BookOpen,
      color: "bg-primary/10 hover:bg-primary/20",
      action: () => navigate("/chat"),
    },
    {
      title: "Mi lista de compras",
      icon: ShoppingCart,
      color: "bg-secondary hover:bg-secondary/80",
      action: () => navigate("/chat"),
    },
  ];

  return (
    <div className="min-h-screen bg-background pb-24 pt-8 px-4">
      <div className="max-w-2xl mx-auto space-y-8">
        {/* Header */}
        <div className="space-y-2">
          <h1 className="text-3xl font-bold text-foreground">
            Hola, {userName} 👋
          </h1>
          <p className="text-muted-foreground">
            ¿Qué te apetece cocinar hoy?
          </p>
        </div>

        {/* AI Welcome Card */}
        <Card className="p-6 bg-gradient-to-br from-primary to-primary/80 text-primary-foreground shadow-xl rounded-3xl border-0">
          <div className="flex items-start gap-4">
            <div className="bg-accent rounded-2xl p-3">
              <Sparkles className="w-6 h-6 text-white" />
            </div>
            <div className="flex-1 space-y-2">
              <h2 className="text-xl font-semibold">Tu Chef IA está listo</h2>
              <p className="text-primary-foreground/90 text-sm">
                Pregúntame cualquier cosa sobre recetas, ingredientes, técnicas
                culinarias o planificación de menús.
              </p>
              <Button
                onClick={() => navigate("/chat")}
                variant="secondary"
                className="mt-3 rounded-full font-medium"
              >
                Comenzar a cocinar
              </Button>
            </div>
          </div>
        </Card>

        {/* Quick Actions */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-foreground">
            Acciones Rápidas
          </h3>
          <div className="grid gap-4">
            {quickActions.map((action, index) => {
              const Icon = action.icon;
              return (
                <Card
                  key={index}
                  onClick={action.action}
                  className={cn(
                    "p-6 cursor-pointer transition-all duration-300 hover:scale-105 hover:shadow-lg rounded-2xl border-border",
                    action.color
                  )}
                >
                  <div className="flex items-center gap-4">
                    <div className="bg-white/80 rounded-xl p-3 shadow-sm">
                      <Icon className="w-6 h-6 text-primary" />
                    </div>
                    <span className="font-medium text-foreground flex-1">
                      {action.title}
                    </span>
                    <ChevronRight className="w-5 h-5 text-muted-foreground" />
                  </div>
                </Card>
              );
            })}
          </div>
        </div>

        {/* Daily Inspiration */}
        <Card className="p-6 bg-gradient-to-r from-accent/10 to-accent/5 border-accent/20 rounded-2xl">
          <div className="space-y-2">
            <h3 className="text-lg font-semibold text-foreground">
              Inspiración del Día
            </h3>
            <p className="text-sm text-muted-foreground">
              "La cocina es como el amor, ¡debes entregarte por completo o no
              te molestes!"
            </p>
            <p className="text-xs text-accent font-medium">
              - Harriet van Horne
            </p>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default Home;
