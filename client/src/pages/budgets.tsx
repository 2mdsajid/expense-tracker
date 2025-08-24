import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Expense } from "@shared/schema";
import { expenseStorage } from "@/lib/expense-storage";
import { formatCurrency, categoryConfig } from "@/lib/expense-utils";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { format, startOfMonth, endOfMonth, isWithinInterval } from "date-fns";

interface Budget {
  id: string;
  category: string;
  amount: number;
  period: 'monthly' | 'weekly';
}

const BUDGET_STORAGE_KEY = "expense_tracker_budgets";

export default function BudgetsPage() {
  const [budgets, setBudgets] = useState<Budget[]>(() => {
    try {
      const stored = localStorage.getItem(BUDGET_STORAGE_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  const { data: expenses = [] } = useQuery<Expense[]>({
    queryKey: ['expenses'],
    queryFn: () => Promise.resolve(expenseStorage.getAllExpenses()),
  });

  // Calculate current month spending by category
  const currentDate = new Date();
  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  
  const currentMonthExpenses = expenses.filter(expense => 
    isWithinInterval(expense.date, { start: monthStart, end: monthEnd })
  );

  const categorySpending = currentMonthExpenses.reduce((acc, expense) => {
    acc[expense.category] = (acc[expense.category] || 0) + parseFloat(expense.amount);
    return acc;
  }, {} as Record<string, number>);

  const saveBudgets = (newBudgets: Budget[]) => {
    setBudgets(newBudgets);
    localStorage.setItem(BUDGET_STORAGE_KEY, JSON.stringify(newBudgets));
  };

  const addSampleBudgets = () => {
    const sampleBudgets: Budget[] = [
      { id: '1', category: 'food', amount: 500, period: 'monthly' },
      { id: '2', category: 'transport', amount: 200, period: 'monthly' },
      { id: '3', category: 'entertainment', amount: 150, period: 'monthly' },
      { id: '4', category: 'shopping', amount: 300, period: 'monthly' },
    ];
    saveBudgets(sampleBudgets);
  };

  const clearAllBudgets = () => {
    saveBudgets([]);
  };

  return (
    <div className="max-w-md mx-auto bg-white min-h-screen relative">
      {/* Header */}
      <header className="bg-primary text-white p-4 sticky top-0 z-10">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <span className="material-icons text-2xl">savings</span>
            <h1 className="text-xl font-medium">Budgets</h1>
          </div>
        </div>
      </header>

      <div className="p-4 pb-20">
        {/* Current Month Overview */}
        <section className="mb-6">
          <div className="bg-gradient-to-r from-secondary to-green-600 text-white rounded-xl p-4 mb-4">
            <h2 className="text-lg font-medium mb-2">{format(currentDate, 'MMMM yyyy')} Budgets</h2>
            <div className="text-sm opacity-90">
              Track your spending against your monthly budgets
            </div>
          </div>
        </section>

        {/* Budget List */}
        {budgets.length > 0 ? (
          <section className="mb-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-medium text-gray-800">Monthly Budgets</h3>
              <Button
                variant="ghost"
                onClick={clearAllBudgets}
                className="text-red-500 text-sm p-2 h-auto"
              >
                Clear All
              </Button>
            </div>
            <div className="space-y-4">
              {budgets.map((budget) => {
                const config = categoryConfig[budget.category as keyof typeof categoryConfig] || categoryConfig.other;
                const spent = categorySpending[budget.category] || 0;
                const percentage = (spent / budget.amount) * 100;
                const isOverBudget = spent > budget.amount;
                
                return (
                  <div key={budget.id} className="bg-surface card-shadow rounded-lg p-4">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center space-x-3">
                        <div className={`w-10 h-10 ${config.color} bg-opacity-10 rounded-full flex items-center justify-center`}>
                          <span className={`material-icons ${config.color.split(' ')[0]}`}>
                            {config.icon}
                          </span>
                        </div>
                        <div>
                          <h4 className="font-medium text-gray-800">{config.label}</h4>
                          <p className="text-sm text-gray-500">Monthly Budget</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-medium text-gray-800">
                          {formatCurrency(budget.amount)}
                        </p>
                      </div>
                    </div>
                    
                    <div className="mb-2">
                      <div className="flex justify-between items-center mb-1">
                        <span className="text-sm text-gray-600">
                          Spent: {formatCurrency(spent)}
                        </span>
                        <span className={`text-sm ${isOverBudget ? 'text-red-500' : 'text-gray-600'}`}>
                          {percentage.toFixed(1)}%
                        </span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div 
                          className={`h-2 rounded-full ${isOverBudget ? 'bg-red-500' : 'bg-secondary'}`}
                          style={{ width: `${Math.min(percentage, 100)}%` }}
                        ></div>
                      </div>
                      {isOverBudget && (
                        <p className="text-xs text-red-500 mt-1">
                          Over budget by {formatCurrency(spent - budget.amount)}
                        </p>
                      )}
                      {!isOverBudget && (
                        <p className="text-xs text-gray-500 mt-1">
                          {formatCurrency(budget.amount - spent)} remaining
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        ) : (
          /* Empty State */
          <div className="text-center py-12">
            <span className="material-icons text-6xl text-gray-300 mb-4 block">
              savings
            </span>
            <p className="text-gray-500 text-lg mb-2">No budgets set</p>
            <p className="text-gray-400 text-sm mb-6">
              Set monthly budgets to track your spending goals
            </p>
            <Button 
              onClick={addSampleBudgets}
              className="bg-secondary text-white mb-3"
            >
              Add Sample Budgets
            </Button>
            <div className="text-sm text-gray-400">
              This will add budgets for Food ($500), Transport ($200), Entertainment ($150), and Shopping ($300)
            </div>
          </div>
        )}

        {/* Budget Tips */}
        {budgets.length > 0 && (
          <section className="mb-6">
            <h3 className="text-lg font-medium text-gray-800 mb-3">Budget Tips</h3>
            <div className="bg-blue-50 rounded-lg p-4">
              <div className="flex items-start space-x-3">
                <span className="material-icons text-primary">lightbulb</span>
                <div className="text-sm text-gray-600">
                  <p className="font-medium mb-1">Stay on track!</p>
                  <p>Review your budgets regularly and adjust them based on your spending patterns. Try the 50/30/20 rule: 50% needs, 30% wants, 20% savings.</p>
                </div>
              </div>
            </div>
          </section>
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
              className="flex flex-col items-center py-2 text-gray-400 h-auto w-full"
              data-testid="nav-analytics"
            >
              <span className="material-icons text-xl">analytics</span>
              <span className="text-xs mt-1">Analytics</span>
            </Button>
          </Link>
          <Link href="/budgets">
            <Button
              variant="ghost"
              className="flex flex-col items-center py-2 text-primary h-auto w-full"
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