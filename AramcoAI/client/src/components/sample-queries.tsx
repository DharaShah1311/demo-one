import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const sampleQueries = {
  sales: [
    "Show me sales by region for Q4 2024",
    "Which products had the highest growth this quarter?",
    "Compare revenue vs last year by division",
  ],
  operations: [
    "What's the current production capacity utilization?",
    "Show me maintenance schedules for next month",
    "Where are delivery delays most frequent?",
  ],
  finance: [
    "Show expense variance against budget",
    "What are the top cost centers this quarter?",
    "Forecast cash flow for next 6 months",
  ],
  hr: [
    "What's the turnover rate by department?",
    "Show employee satisfaction scores",
    "Which departments need more hiring?",
  ],
};

interface SampleQueriesProps {
  sessionId: string;
  "data-testid"?: string;
}

export default function SampleQueries({ sessionId, "data-testid": testId }: SampleQueriesProps) {
  const queryClient = useQueryClient();

  const chatMutation = useMutation({
    mutationFn: async (query: string) => {
      const response = await apiRequest("POST", "/api/chat", {
        query,
        sessionId,
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["/api/chat", sessionId],
      });
    },
  });

  const handleQueryClick = (query: string) => {
    chatMutation.mutate(query);
  };

  return (
    <Card data-testid={testId}>
      <CardHeader>
        <CardTitle data-testid={`${testId}-title`}>Try These Sample Queries</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <h4 className="text-sm font-medium text-muted-foreground mb-3" data-testid={`${testId}-sales-header`}>Sales & Revenue</h4>
            <div className="space-y-2">
              {sampleQueries.sales.map((query, index) => (
                <Button
                  key={index}
                  variant="outline"
                  className="w-full text-left justify-start h-auto p-3 text-sm hover:bg-accent/80 transition-colors"
                  onClick={() => handleQueryClick(query)}
                  disabled={chatMutation.isPending}
                  data-testid={`${testId}-sales-query-${index}`}
                >
                  "{query}"
                </Button>
              ))}
            </div>
          </div>

          <div>
            <h4 className="text-sm font-medium text-muted-foreground mb-3" data-testid={`${testId}-operations-header`}>Operations & Production</h4>
            <div className="space-y-2">
              {sampleQueries.operations.map((query, index) => (
                <Button
                  key={index}
                  variant="outline"
                  className="w-full text-left justify-start h-auto p-3 text-sm hover:bg-accent/80 transition-colors"
                  onClick={() => handleQueryClick(query)}
                  disabled={chatMutation.isPending}
                  data-testid={`${testId}-operations-query-${index}`}
                >
                  "{query}"
                </Button>
              ))}
            </div>
          </div>

          <div>
            <h4 className="text-sm font-medium text-muted-foreground mb-3" data-testid={`${testId}-finance-header`}>Finance & Budgets</h4>
            <div className="space-y-2">
              {sampleQueries.finance.map((query, index) => (
                <Button
                  key={index}
                  variant="outline"
                  className="w-full text-left justify-start h-auto p-3 text-sm hover:bg-accent/80 transition-colors"
                  onClick={() => handleQueryClick(query)}
                  disabled={chatMutation.isPending}
                  data-testid={`${testId}-finance-query-${index}`}
                >
                  "{query}"
                </Button>
              ))}
            </div>
          </div>

          <div>
            <h4 className="text-sm font-medium text-muted-foreground mb-3" data-testid={`${testId}-hr-header`}>Human Resources</h4>
            <div className="space-y-2">
              {sampleQueries.hr.map((query, index) => (
                <Button
                  key={index}
                  variant="outline"
                  className="w-full text-left justify-start h-auto p-3 text-sm hover:bg-accent/80 transition-colors"
                  onClick={() => handleQueryClick(query)}
                  disabled={chatMutation.isPending}
                  data-testid={`${testId}-hr-query-${index}`}
                >
                  "{query}"
                </Button>
              ))}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
