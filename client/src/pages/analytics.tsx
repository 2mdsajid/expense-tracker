import { useQuery } from "@tanstack/react-query";
import { Expense } from "@shared/schema";
import { expenseStorage } from "@/lib/expense-storage";
import { formatCurrency, categoryConfig } from "@/lib/expense-utils";
import { Button } from "@/components/ui/button";
import { Link, useLocation } from "wouter";
import { format, startOfMonth, endOfMonth, isWithinInterval, subMonths } from "date-fns";

export default function AnalyticsPage() {
  const [, setLocation] = useLocation();
  
  const { data: expenses = [] } = useQuery<Expense[]>({
    queryKey: ['expenses'],
    queryFn: () => Promise.resolve(expenseStorage.getAllExpenses()),
  });

  // Calculate category breakdown for current month
  const currentDate = new Date();
  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  
  const currentMonthExpenses = expenses.filter(expense => 
    isWithinInterval(expense.date, { start: monthStart, end: monthEnd })
  );

  const categoryTotals = currentMonthExpenses.reduce((acc, expense) => {
    const category = expense.category;
    acc[category] = (acc[category] || 0) + parseFloat(expense.amount);
    return acc;
  }, {} as Record<string, number>);

  const totalSpent = Object.values(categoryTotals).reduce((sum, amount) => sum + amount, 0);

  // Calculate last 3 months data
  const last3Months = Array.from({ length: 3 }, (_, i) => {
    const date = subMonths(currentDate, i);
    const start = startOfMonth(date);
    const end = endOfMonth(date);
    const monthExpenses = expenses.filter(expense => 
      isWithinInterval(expense.date, { start, end })
    );
    const total = monthExpenses.reduce((sum, expense) => sum + parseFloat(expense.amount), 0);
    
    return {
      month: format(date, 'MMM'),
      total,
      count: monthExpenses.length
    };
  }).reverse();

  return (
    <div className="max-w-md mx-auto bg-white min-h-screen relative">
      {/* Header */}
      <header className="bg-primary text-white p-4 sticky top-0 z-10">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <span className="material-icons text-2xl">analytics</span>
            <h1 className="text-xl font-medium">Analytics</h1>
          </div>
        </div>
      </header>

      <div className="p-4 pb-20">
        {/* Current Month Overview */}
        <section className="mb-6">
          <div className="bg-gradient-to-r from-primary to-blue-600 text-white rounded-xl p-4 mb-4">
            <h2 className="text-lg font-medium mb-2">{format(currentDate, 'MMMM yyyy')}</h2>
            <div className="text-3xl font-light mb-1">{formatCurrency(totalSpent)}</div>
            <div className="text-sm opacity-90">{currentMonthExpenses.length} transactions</div>
          </div>
        </section>

        {/* Category Breakdown */}
        <section className="mb-6">
          <h3 className="text-lg font-medium text-gray-800 mb-3">Category Breakdown</h3>
          <div className="space-y-3">
            {Object.entries(categoryTotals)
              .sort(([,a], [,b]) => b - a)
              .map(([category, amount]) => {
                const config = categoryConfig[category as keyof typeof categoryConfig] || categoryConfig.other;
                const percentage = totalSpent > 0 ? (amount / totalSpent) * 100 : 0;
                
                return (
                  <div key={category} className="bg-surface card-shadow rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center space-x-3">
                        <div className={`w-8 h-8 ${config.color} bg-opacity-10 rounded-full flex items-center justify-center`}>
                          <span className={`material-icons text-sm ${config.color.split(' ')[0]}`}>
                            {config.icon}
                          </span>
                        </div>
                        <span className="font-medium text-gray-800">{config.label}</span>
                      </div>
                      <span className="text-lg font-medium text-gray-800">
                        {formatCurrency(amount)}
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-primary h-2 rounded-full" 
                        style={{ width: `${percentage}%` }}
                      ></div>
                    </div>
                    <div className="text-sm text-gray-500 mt-1">{percentage.toFixed(1)}% of total</div>
                  </div>
                );
              })}
          </div>
        </section>

        {/* Monthly Trend */}
        <section className="mb-6">
          <h3 className="text-lg font-medium text-gray-800 mb-3">Last 3 Months</h3>
          <div className="grid grid-cols-3 gap-3">
            {last3Months.map((month, index) => (
              <div key={month.month} className="bg-surface card-shadow rounded-lg p-3 text-center">
                <div className="text-sm text-gray-500 mb-1">{month.month}</div>
                <div className="text-lg font-medium text-gray-800 mb-1">
                  {formatCurrency(month.total)}
                </div>
                <div className="text-xs text-gray-400">{month.count} items</div>
              </div>
            ))}
          </div>
        </section>

        {/* Empty State */}
        {expenses.length === 0 && (
          <div className="text-center py-12">
            <span className="material-icons text-6xl text-gray-300 mb-4 block">
              analytics
            </span>
            <p className="text-gray-500 text-lg mb-2">No data to analyze</p>
            <p className="text-gray-400 text-sm mb-4">Start tracking expenses to see analytics</p>
            <Button 
              onClick={() => setLocation('/')}
              className="bg-primary text-white"
            >
              Add Your First Expense
            </Button>
          </div>
        )}
      </div>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 max-w-md mx-auto">
        <div className="grid grid-cols-4 py-2">
          <Link href="/">
            <Button
              variant="ghost"
              className="flex flex-col items-center py-2 text-gray-400 h-auto w-full"
              data-testid="nav-expenses"
            >
              <span className="material-icons text-xl">receipt_long</span>
              <span className="text-xs mt-1">Expenses</span>
            </Button>
          </Link>
          <Link href="/analytics">
            <Button
              variant="ghost"
              className="flex flex-col items-center py-2 text-primary h-auto w-full"
              data-testid="nav-analytics"
            >
              <span className="material-icons text-xl">analytics</span>
              <span className="text-xs mt-1">Analytics</span>
            </Button>
          </Link>
          <Link href="/budgets">
            <Button
              variant="ghost"
              className="flex flex-col items-center py-2 text-gray-400 h-auto w-full"
              data-testid="nav-budgets"
            >
              <span className="material-icons text-xl">savings</span>
              <span className="text-xs mt-1">Budgets</span>
            </Button>
          </Link>
          <Link href="/settings">
            <Button
              variant="ghost"
              className="flex flex-col items-center py-2 text-gray-400 h-auto w-full"
              data-testid="nav-settings"
            >
              <span className="material-icons text-xl">settings</span>
              <span className="text-xs mt-1">Settings</span>
            </Button>
          </Link>
        </div>
      </nav>
    </div>
  );
}