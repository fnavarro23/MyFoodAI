import { useState, useRef, useEffect } from "react";
import { Send, Bot, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { supabase } from "@/integrations/supabase/client";
import { streamChat } from "@/utils/chatStream";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";

interface Message {
  id: number | string;
  text: string;
  sender: "user" | "ai";
  timestamp: Date;
}

const Chat = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [sessionId, setSessionId] = useState<string>("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { user } = useAuth();
  const { toast } = useToast();

  useEffect(() => {
    initializeChat();
  }, [user]);

  const initializeChat = async () => {
    if (!user) return;

    const { data: existingSessions } = await supabase
      .from("chat_sessions")
      .select("id")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(1);

    let currentSessionId: string;

    if (existingSessions && existingSessions.length > 0) {
      currentSessionId = existingSessions[0].id;
      
      const { data: existingMessages } = await supabase
        .from("chat_messages")
        .select("*")
        .eq("session_id", currentSessionId)
        .order("created_at", { ascending: true });

      if (existingMessages && existingMessages.length > 0) {
        setMessages(
          existingMessages.map((msg) => ({
            id: msg.created_at,
            text: msg.content,
            sender: msg.role === "user" ? "user" : "ai",
            timestamp: new Date(msg.created_at),
          }))
        );
      } else {
        addWelcomeMessage();
      }
    } else {
      const { data: newSession } = await supabase
        .from("chat_sessions")
        .insert({ user_id: user.id, title: "Nueva conversación" })
        .select()
        .single();

      currentSessionId = newSession!.id;
      addWelcomeMessage();
    }

    setSessionId(currentSessionId);
  };

  const addWelcomeMessage = () => {
    setMessages([
      {
        id: Date.now(),
        text: "¡Hola! Soy tu Chef IA personal. Puedo ayudarte con recetas, sugerencias de menú, sustituciones de ingredientes y mucho más. ¿En qué puedo ayudarte hoy?",
        sender: "ai",
        timestamp: new Date(),
      },
    ]);
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const saveMessage = async (role: "user" | "assistant", content: string) => {
    if (!user || !sessionId) return;

    await supabase.from("chat_messages").insert({
      session_id: sessionId,
      user_id: user.id,
      role,
      content,
    });
  };

  const handleSend = async () => {
    if (inputValue.trim() === "" || !user || !sessionId) return;

    const userMessageText = inputValue;
    const newMessage: Message = {
      id: Date.now(),
      text: userMessageText,
      sender: "user",
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, newMessage]);
    setInputValue("");
    
    await saveMessage("user", userMessageText);

    setIsTyping(true);

    let assistantContent = "";
    const messagesToSend = [
      ...messages.map((m) => ({
        role: m.sender === "user" ? ("user" as const) : ("assistant" as const),
        content: m.text,
      })),
      { role: "user" as const, content: userMessageText },
    ];

    await streamChat({
      messages: messagesToSend,
      sessionId,
      onDelta: (chunk) => {
        assistantContent += chunk;
        setMessages((prev) => {
          const last = prev[prev.length - 1];
          if (last?.sender === "ai") {
            return prev.map((m, i) =>
              i === prev.length - 1 ? { ...m, text: assistantContent } : m
            );
          }
          return [
            ...prev,
            {
              id: Date.now(),
              text: assistantContent,
              sender: "ai" as const,
              timestamp: new Date(),
            },
          ];
        });
      },
      onDone: async () => {
        setIsTyping(false);
        await saveMessage("assistant", assistantContent);
      },
      onError: (error) => {
        setIsTyping(false);
        toast({
          title: "Error",
          description: error,
          variant: "destructive",
        });
      },
    });
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="flex flex-col h-screen bg-background pb-24">
      {/* Header */}
      <div className="bg-primary text-primary-foreground p-4 shadow-md">
        <div className="max-w-2xl mx-auto flex items-center gap-3">
          <div className="bg-accent rounded-full p-2">
            <Bot className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-semibold">Chef IA</h1>
            <p className="text-xs text-primary-foreground/80">
              Siempre disponible para ayudarte
            </p>
          </div>
        </div>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto px-4 py-6 space-y-4">
        <div className="max-w-2xl mx-auto space-y-4">
          {messages.map((message) => (
            <div
              key={message.id}
              className={cn(
                "flex gap-3 animate-in slide-in-from-bottom-2",
                message.sender === "user" ? "flex-row-reverse" : "flex-row"
              )}
            >
              <div
                className={cn(
                  "flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center",
                  message.sender === "ai"
                    ? "bg-primary text-primary-foreground"
                    : "bg-accent text-accent-foreground"
                )}
              >
                {message.sender === "ai" ? (
                  <Bot className="w-5 h-5" />
                ) : (
                  <User className="w-5 h-5" />
                )}
              </div>
              <div
                className={cn(
                  "max-w-[75%] rounded-2xl px-4 py-3 shadow-sm",
                  message.sender === "ai"
                    ? "bg-card text-card-foreground rounded-tl-none"
                    : "bg-accent text-accent-foreground rounded-tr-none"
                )}
              >
                <p className="text-sm whitespace-pre-line leading-relaxed">
                  {message.text}
                </p>
                <span
                  className={cn(
                    "text-xs mt-1 block",
                    message.sender === "ai"
                      ? "text-muted-foreground"
                      : "text-accent-foreground/70"
                  )}
                >
                  {message.timestamp.toLocaleTimeString("es-ES", {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </span>
              </div>
            </div>
          ))}
          
          {isTyping && (
            <div className="flex gap-3">
              <div className="flex-shrink-0 w-10 h-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center">
                <Bot className="w-5 h-5" />
              </div>
              <div className="bg-card text-card-foreground rounded-2xl rounded-tl-none px-4 py-3 shadow-sm">
                <div className="flex gap-1">
                  <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                  <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                  <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
                </div>
              </div>
            </div>
          )}
          
          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Input Area */}
      <div className="border-t border-border bg-card p-4 shadow-lg">
        <div className="max-w-2xl mx-auto flex gap-2">
          <Input
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Escribe tu mensaje..."
            className="flex-1 rounded-full bg-background border-border focus-visible:ring-primary"
          />
          <Button
            onClick={handleSend}
            size="icon"
            className="rounded-full bg-accent hover:bg-accent/90 text-accent-foreground w-12 h-12 flex-shrink-0"
          >
            <Send className="w-5 h-5" />
          </Button>
        </div>
      </div>
    </div>
  );
};

export default Chat;
