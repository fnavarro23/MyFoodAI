import { User, Bell, Heart, Clock, Settings, ChevronRight, ShieldCheck, LogOut } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

const Account = () => {
  const { user, signOut } = useAuth();
  const [profile, setProfile] = useState<any>(null);
  const [chatCount, setChatCount] = useState(0);

  useEffect(() => {
    if (user) {
      loadAccountData();
    }
  }, [user]);

  const loadAccountData = async () => {
    if (!user) return;

    const { data: profileData } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .single();

    if (profileData) {
      setProfile(profileData);
    }

    const { count } = await supabase
      .from("chat_sessions")
      .select("*", { count: "exact", head: true })
      .eq("user_id", user.id);

    setChatCount(count || 0);
  };

  const getInitials = () => {
    if (!profile?.full_name) return "CH";
    return profile.full_name
      .split(" ")
      .map((n: string) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  const preferences = [
    { label: "Sin gluten", active: false },
    { label: "Vegetariano", active: true },
    { label: "Sin lácteos", active: false },
    { label: "Bajo en sodio", active: false },
  ];

  const menuSections = [
    {
      title: "Preferencias",
      items: [
        { icon: Heart, label: "Preferencias Alimentarias", badge: "2 activas" },
        { icon: ShieldCheck, label: "Alergias e Intolerancias", badge: null },
        { icon: Bell, label: "Notificaciones", badge: null },
      ],
    },
    {
      title: "Mi Actividad",
      items: [
        { icon: Clock, label: "Historial de Recetas", badge: "12 recetas" },
        { icon: Heart, label: "Recetas Favoritas", badge: "8 guardadas" },
      ],
    },
    {
      title: "Ajustes",
      items: [
        { icon: Settings, label: "Configuración de la Aplicación", badge: null },
      ],
    },
  ];

  return (
    <div className="min-h-screen bg-background pb-24 pt-8 px-4">
      <div className="max-w-2xl mx-auto space-y-6">
        {/* Profile Header */}
        <Card className="p-6 rounded-3xl shadow-sm border-border">
          <div className="flex items-center gap-4">
            <Avatar className="w-20 h-20 bg-gradient-to-br from-primary to-accent">
              <AvatarFallback className="text-2xl font-bold text-white">
                {getInitials()}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <h2 className="text-2xl font-bold text-foreground">
                {profile?.full_name || user?.email?.split("@")[0] || "Chef"}
              </h2>
              <p className="text-sm text-muted-foreground">{user?.email}</p>
              <Badge className="mt-2 bg-accent/10 text-accent hover:bg-accent/20 border-accent/20">
                Chef Pro
              </Badge>
            </div>
          </div>
        </Card>

        {/* Active Preferences */}
        <Card className="p-6 rounded-3xl shadow-sm border-border">
          <h3 className="text-lg font-semibold text-foreground mb-4">
            Preferencias Activas
          </h3>
          <div className="flex flex-wrap gap-2">
            {preferences.map((pref, index) => (
              <Badge
                key={index}
                variant={pref.active ? "default" : "outline"}
                className={
                  pref.active
                    ? "bg-primary text-primary-foreground hover:bg-primary/90 px-4 py-2"
                    : "border-border text-muted-foreground px-4 py-2"
                }
              >
                {pref.label}
              </Badge>
            ))}
          </div>
        </Card>

        {/* Menu Sections */}
        {menuSections.map((section, sectionIndex) => (
          <Card key={sectionIndex} className="rounded-3xl shadow-sm border-border overflow-hidden">
            <div className="p-4 bg-muted/30">
              <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
                {section.title}
              </h3>
            </div>
            <div className="divide-y divide-border">
              {section.items.map((item, itemIndex) => {
                const Icon = item.icon;
                return (
                  <button
                    key={itemIndex}
                    className="w-full p-4 flex items-center gap-4 hover:bg-muted/50 transition-colors text-left"
                  >
                    <div className="bg-primary/10 rounded-xl p-2">
                      <Icon className="w-5 h-5 text-primary" />
                    </div>
                    <div className="flex-1">
                      <p className="font-medium text-foreground">{item.label}</p>
                      {item.badge && (
                        <p className="text-xs text-muted-foreground mt-0.5">
                          {item.badge}
                        </p>
                      )}
                    </div>
                    <ChevronRight className="w-5 h-5 text-muted-foreground" />
                  </button>
                );
              })}
            </div>
          </Card>
        ))}

        {/* Stats Card */}
        <Card className="p-6 rounded-3xl shadow-sm border-border bg-gradient-to-br from-accent/5 to-primary/5">
          <div className="grid grid-cols-3 gap-4 text-center">
            <div>
              <p className="text-2xl font-bold text-foreground">{chatCount}</p>
              <p className="text-xs text-muted-foreground mt-1">Conversaciones</p>
            </div>
            <Separator orientation="vertical" className="mx-auto h-12" />
            <div>
              <p className="text-2xl font-bold text-foreground">0</p>
              <p className="text-xs text-muted-foreground mt-1">Favoritas</p>
            </div>
            <Separator orientation="vertical" className="mx-auto h-12" />
            <div>
              <p className="text-2xl font-bold text-foreground">0</p>
              <p className="text-xs text-muted-foreground mt-1">Menús</p>
            </div>
          </div>
        </Card>

        {/* Logout Button */}
        <Button
          onClick={signOut}
          variant="outline"
          className="w-full rounded-2xl border-destructive/50 text-destructive hover:bg-destructive/10"
        >
          <LogOut className="w-5 h-5 mr-2" />
          Cerrar Sesión
        </Button>
      </div>
    </div>
  );
};

export default Account;
