import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Expense, InsertExpense } from "@shared/schema";
import { categoryConfig } from "@/lib/expense-utils";
import { expenseStorage } from "@/lib/expense-storage";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import MonthlyOverview from "@/components/monthly-overview";
import ExpenseList from "@/components/expense-list";
import ExpenseForm from "@/components/expense-form";

export default function ExpensesPage() {
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: expenses = [], isLoading } = useQuery<Expense[]>({
    queryKey: ['expenses'],
    queryFn: () => {
      // Use localStorage instead of API for offline-first functionality
      return Promise.resolve(expenseStorage.getAllExpenses());
    },
  });

  const addExpenseMutation = useMutation({
    mutationFn: (expense: InsertExpense) => {
      return Promise.resolve(expenseStorage.createExpense(expense));
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['expenses'] });
      toast({
        title: "Expense added",
        description: "Your expense has been saved successfully.",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to add expense",
        variant: "destructive",
      });
    },
  });

  const deleteExpenseMutation = useMutation({
    mutationFn: (id: string) => {
      const success = expenseStorage.deleteExpense(id);
      if (!success) throw new Error("Expense not found");
      return Promise.resolve();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['expenses'] });
      toast({
        title: "Expense deleted",
        description: "The expense has been removed.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete expense",
        variant: "destructive",
      });
    },
  });

  const handleQuickAdd = (category: string) => {
    setIsAddModalOpen(true);
    // Could pre-select the category when form opens
  };

  const handleAddExpense = async (expense: InsertExpense) => {
    await addExpenseMutation.mutateAsync(expense);
  };

  const handleDeleteExpense = (id: string) => {
    deleteExpenseMutation.mutate(id);
  };

  if (isLoading) {
    return (
      <div className="max-w-md mx-auto bg-white min-h-screen">
        <div className="animate-pulse">
          <div className="bg-primary h-24"></div>
          <div className="p-4 space-y-4">
            <div className="h-20 bg-gray-200 rounded"></div>
            <div className="h-16 bg-gray-200 rounded"></div>
            <div className="h-16 bg-gray-200 rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto bg-white min-h-screen relative">
      {/* App Header */}
      <header className="bg-primary text-white p-4 sticky top-0 z-10">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <span className="material-icons text-2xl">account_balance_wallet</span>
            <h1 className="text-xl font-medium">ExpenseTracker</h1>
          </div>
          <Button
            variant="ghost"
            size="sm"
            className="text-white hover:bg-white hover:bg-opacity-20 p-1 h-auto"
            data-testid="button-menu"
          >
            <span className="material-icons text-2xl">more_vert</span>
          </Button>
        </div>
      </header>

      {/* Monthly Overview */}
      <MonthlyOverview expenses={expenses} />

      {/* Quick Actions */}
      <section className="p-4">
        <div className="grid grid-cols-4 gap-3 mb-6">
          {Object.entries(categoryConfig).slice(0, 4).map(([key, config]) => (
            <Button
              key={key}
              variant="ghost"
              onClick={() => handleQuickAdd(key)}
              className="bg-surface card-shadow rounded-xl p-3 h-auto flex flex-col items-center space-y-1 hover:bg-gray-50"
              data-testid={`button-quick-add-${key}`}
            >
              <span className={`material-icons text-2xl ${config.color.split(' ')[0]} mb-1`}>
                {config.icon}
              </span>
              <p className="text-xs text-gray-600">{config.label}</p>
            </Button>
          ))}
        </div>
      </section>

      {/* Expense List */}
      <ExpenseList 
        expenses={expenses} 
        onDeleteExpense={handleDeleteExpense}
      />

      {/* Floating Action Button */}
      <Button
        onClick={() => setIsAddModalOpen(true)}
        className="fixed bottom-6 right-6 w-14 h-14 bg-primary text-white rounded-full fab-shadow hover:bg-primary/90 p-0"
        data-testid="button-add-expense"
      >
        <span className="material-icons text-2xl">add</span>
      </Button>

      {/* Add Expense Modal */}
      {isAddModalOpen && (
        <ExpenseForm
          onSubmit={handleAddExpense}
          onClose={() => setIsAddModalOpen(false)}
          isLoading={addExpenseMutation.isPending}
        />
      )}

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 max-w-md mx-auto">
        <div className="grid grid-cols-4 py-2">
          <Link href="/">
            <Button
              variant="ghost"
              className="flex flex-col items-center py-2 text-primary h-auto w-full"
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
