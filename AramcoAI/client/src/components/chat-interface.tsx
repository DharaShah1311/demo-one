import { useState, useRef, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import ChatChart from "@/components/chat-chart";

interface ChartData {
  type: 'bar' | 'line' | 'pie';
  data: any[];
  title: string;
  xKey?: string;
  yKey?: string;
  nameKey?: string;
  valueKey?: string;
}

interface ChatMessage {
  id: string;
  content: string;
  isUser: number;
  createdAt: string;
  chartData?: ChartData;
}

interface ChatInterfaceProps {
  sessionId: string;
  "data-testid"?: string;
}

export default function ChatInterface({ sessionId, "data-testid": testId }: ChatInterfaceProps) {
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: messages = [], isLoading } = useQuery<ChatMessage[]>({
    queryKey: ["/api/chat", sessionId],
  });

  const chatMutation = useMutation({
    mutationFn: async (query: string) => {
      const response = await apiRequest("POST", "/api/chat", {
        query,
        sessionId,
      });
      return response.json();
    },
    onMutate: () => {
      setIsTyping(true);
    },
    onSuccess: (data) => {
      // If there's chart data, temporarily store it to display in the latest message
      if (data.chartData && data.messageId) {
        queryClient.setQueryData(["/api/chat", sessionId], (oldData: any) => {
          if (!oldData) return oldData;
          
          // Find the AI message and add chart data
          const updatedData = oldData.map((msg: ChatMessage) => 
            msg.id === data.messageId ? { ...msg, chartData: data.chartData } : msg
          );
          return updatedData;
        });
      }
      
      queryClient.invalidateQueries({
        queryKey: ["/api/chat", sessionId],
      });
      setIsTyping(false);
    },
    onError: (error) => {
      setIsTyping(false);
      toast({
        title: "Error",
        description: "Failed to process your query. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim() && !chatMutation.isPending) {
      chatMutation.mutate(input.trim());
      setInput("");
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  return (
    <div className="w-[500px] bg-card border-l border-border flex flex-col" data-testid={testId}>
      {/* Chat Header */}
      <div className="p-4 border-b border-border">
        <h2 className="text-lg font-semibold text-foreground" data-testid={`${testId}-title`}>AI Assistant</h2>
        <p className="text-sm text-muted-foreground" data-testid={`${testId}-subtitle`}>Ask questions about your data</p>
      </div>

      {/* Chat Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4" data-testid={`${testId}-messages`}>
        {/* Welcome Message */}
        <div className="chat-bubble">
          <div className="flex items-start space-x-3">
            <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center flex-shrink-0" data-testid={`${testId}-ai-avatar`}>
              <svg className="w-4 h-4 text-primary-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"></path>
              </svg>
            </div>
            <div className="bg-muted p-3 rounded-lg flex-1">
              <p className="text-sm text-foreground" data-testid={`${testId}-welcome-message`}>
                Hello! I'm your AI assistant for Aramco data insights. You can ask me questions about sales, operations, finance, HR, and more. Try one of the sample queries or ask your own question!
              </p>
            </div>
          </div>
        </div>

        {/* Chat Messages */}
        {isLoading ? (
          <div className="flex justify-center" data-testid={`${testId}-loading`}>
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        ) : (
          (messages as ChatMessage[]).map((message: ChatMessage) => (
            <div key={message.id} className="chat-bubble">
              {message.isUser ? (
                <div className="flex items-start space-x-3 justify-end">
                  <div className="bg-primary p-3 rounded-lg text-primary-foreground text-sm max-w-xs" data-testid={`${testId}-user-message-${message.id}`}>
                    {message.content}
                  </div>
                  <div className="w-8 h-8 bg-secondary rounded-full flex items-center justify-center flex-shrink-0" data-testid={`${testId}-user-avatar`}>
                    <span className="text-secondary-foreground text-xs font-medium">U</span>
                  </div>
                </div>
              ) : (
                <div className="flex items-start space-x-3">
                  <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center flex-shrink-0" data-testid={`${testId}-ai-avatar`}>
                    <svg className="w-4 h-4 text-primary-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"></path>
                    </svg>
                  </div>
                  <div className="bg-muted p-3 rounded-lg flex-1">
                    <p className="text-sm text-foreground" data-testid={`${testId}-ai-message-${message.id}`}>{message.content}</p>
                    {message.chartData && (
                      <ChatChart 
                        chartData={message.chartData} 
                        data-testid={`${testId}-chart-${message.id}`}
                      />
                    )}
                  </div>
                </div>
              )}
            </div>
          ))
        )}

        {/* Typing Indicator */}
        {isTyping && (
          <div className="chat-bubble typing-indicator" data-testid={`${testId}-typing-indicator`}>
            <div className="flex items-start space-x-3">
              <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center flex-shrink-0">
                <svg className="w-4 h-4 text-primary-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"></path>
                </svg>
              </div>
              <div className="bg-muted p-3 rounded-lg">
                <div className="flex space-x-1">
                  <div className="w-2 h-2 bg-muted-foreground rounded-full animate-pulse"></div>
                  <div className="w-2 h-2 bg-muted-foreground rounded-full animate-pulse" style={{animationDelay: "0.2s"}}></div>
                  <div className="w-2 h-2 bg-muted-foreground rounded-full animate-pulse" style={{animationDelay: "0.4s"}}></div>
                </div>
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Chat Input */}
      <div className="p-4 border-t border-border">
        <form onSubmit={handleSubmit} className="flex space-x-2" data-testid={`${testId}-form`}>
          <Input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about sales, production, finances..."
            className="flex-1"
            disabled={chatMutation.isPending}
            data-testid={`${testId}-input`}
          />
          <Button
            type="submit"
            disabled={!input.trim() || chatMutation.isPending}
            data-testid={`${testId}-send-button`}
          >
            Send
          </Button>
        </form>
        <p className="text-xs text-muted-foreground mt-2" data-testid={`${testId}-hint`}>
          💡 Try asking specific questions about data trends, comparisons, or forecasts
        </p>
      </div>
    </div>
  );
}
