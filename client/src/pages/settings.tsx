import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { expenseStorage } from "@/lib/expense-storage";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";

export default function SettingsPage() {
  const [isExporting, setIsExporting] = useState(false);
  const [isClearing, setIsClearing] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const handleExportData = async () => {
    setIsExporting(true);
    try {
      const expenses = expenseStorage.getAllExpenses();
      const budgets = localStorage.getItem("expense_tracker_budgets");
      
      const exportData = {
        expenses: expenses,
        budgets: budgets ? JSON.parse(budgets) : [],
        exportDate: new Date().toISOString(),
        version: "1.0"
      };

      const blob = new Blob([JSON.stringify(exportData, null, 2)], {
        type: 'application/json'
      });
      
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `expense-tracker-export-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      toast({
        title: "Data exported",
        description: "Your expense data has been downloaded successfully.",
      });
    } catch (error) {
      toast({
        title: "Export failed",
        description: "Failed to export your data. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsExporting(false);
    }
  };

  const handleClearAllData = async () => {
    if (!confirm("Are you sure you want to delete all your expenses and budgets? This cannot be undone.")) {
      return;
    }

    setIsClearing(true);
    try {
      expenseStorage.clearAll();
      localStorage.removeItem("expense_tracker_budgets");
      queryClient.invalidateQueries({ queryKey: ['expenses'] });
      
      toast({
        title: "Data cleared",
        description: "All your expense and budget data has been deleted.",
      });
    } catch (error) {
      toast({
        title: "Clear failed",
        description: "Failed to clear data. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsClearing(false);
    }
  };

  const handleImportData = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const importData = JSON.parse(e.target?.result as string);
        
        if (importData.expenses && Array.isArray(importData.expenses)) {
          // Clear existing data
          expenseStorage.clearAll();
          
          // Import expenses one by one to maintain proper format
          importData.expenses.forEach((expense: any) => {
            expenseStorage.createExpense({
              amount: expense.amount.toString(),
              category: expense.category,
              description: expense.description,
              date: new Date(expense.date).toISOString().split('T')[0]
            });
          });
        }

        if (importData.budgets && Array.isArray(importData.budgets)) {
          localStorage.setItem("expense_tracker_budgets", JSON.stringify(importData.budgets));
        }

        queryClient.invalidateQueries({ queryKey: ['expenses'] });
        
        toast({
          title: "Data imported",
          description: `Successfully imported ${importData.expenses?.length || 0} expenses and ${importData.budgets?.length || 0} budgets.`,
        });
      } catch (error) {
        toast({
          title: "Import failed",
          description: "Failed to import data. Please check the file format.",
          variant: "destructive",
        });
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="max-w-md mx-auto bg-white min-h-screen relative">
      {/* Header */}
      <header className="bg-primary text-white p-4 sticky top-0 z-10">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <span className="material-icons text-2xl">settings</span>
            <h1 className="text-xl font-medium">Settings</h1>
          </div>
        </div>
      </header>

      <div className="p-4 pb-20">
        {/* App Info */}
        <section className="mb-6">
          <div className="bg-gradient-to-r from-primary to-blue-600 text-white rounded-xl p-4 mb-4">
            <h2 className="text-lg font-medium mb-1">ExpenseTracker</h2>
            <div className="text-sm opacity-90">Mobile Expense Manager</div>
            <div className="text-sm opacity-90">Version 1.0.0</div>
          </div>
        </section>

        {/* Data Management */}
        <section className="mb-6">
          <h3 className="text-lg font-medium text-gray-800 mb-3">Data Management</h3>
          <div className="space-y-3">
            <div className="bg-surface card-shadow rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <span className="material-icons text-primary">download</span>
                  <div>
                    <p className="font-medium text-gray-800">Export Data</p>
                    <p className="text-sm text-gray-500">Download all expenses and budgets</p>
                  </div>
                </div>
                <Button
                  onClick={handleExportData}
                  disabled={isExporting}
                  variant="outline"
                  size="sm"
                  className="text-primary border-primary"
                >
                  {isExporting ? "Exporting..." : "Export"}
                </Button>
              </div>
            </div>

            <div className="bg-surface card-shadow rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <span className="material-icons text-primary">upload</span>
                  <div>
                    <p className="font-medium text-gray-800">Import Data</p>
                    <p className="text-sm text-gray-500">Restore from exported file</p>
                  </div>
                </div>
                <div>
                  <input
                    id="import-file"
                    type="file"
                    accept=".json"
                    onChange={handleImportData}
                    className="hidden"
                  />
                  <label htmlFor="import-file">
                    <Button
                      variant="outline"
                      size="sm"
                      className="text-primary border-primary cursor-pointer"
                      type="button"
                    >
                      Import
                    </Button>
                  </label>
                </div>
              </div>
            </div>

            <div className="bg-surface card-shadow rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <span className="material-icons text-red-500">delete_forever</span>
                  <div>
                    <p className="font-medium text-gray-800">Clear All Data</p>
                    <p className="text-sm text-gray-500">Delete all expenses and budgets</p>
                  </div>
                </div>
                <Button
                  onClick={handleClearAllData}
                  disabled={isClearing}
                  variant="outline"
                  size="sm"
                  className="text-red-500 border-red-500 hover:bg-red-50"
                >
                  {isClearing ? "Clearing..." : "Clear"}
                </Button>
              </div>
            </div>
          </div>
        </section>

        {/* App Features */}
        <section className="mb-6">
          <h3 className="text-lg font-medium text-gray-800 mb-3">Features</h3>
          <div className="space-y-3">
            <div className="bg-surface card-shadow rounded-lg p-4">
              <div className="flex items-center space-x-3">
                <span className="material-icons text-secondary">offline_pin</span>
                <div>
                  <p className="font-medium text-gray-800">Offline First</p>
                  <p className="text-sm text-gray-500">All data stored locally on your device</p>
                </div>
              </div>
            </div>

            <div className="bg-surface card-shadow rounded-lg p-4">
              <div className="flex items-center space-x-3">
                <span className="material-icons text-secondary">security</span>
                <div>
                  <p className="font-medium text-gray-800">Privacy Focused</p>
                  <p className="text-sm text-gray-500">No data sent to external servers</p>
                </div>
              </div>
            </div>

            <div className="bg-surface card-shadow rounded-lg p-4">
              <div className="flex items-center space-x-3">
                <span className="material-icons text-secondary">phone_android</span>
                <div>
                  <p className="font-medium text-gray-800">Mobile Optimized</p>
                  <p className="text-sm text-gray-500">Built for mobile-first experience</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* About */}
        <section className="mb-6">
          <h3 className="text-lg font-medium text-gray-800 mb-3">About</h3>
          <div className="bg-blue-50 rounded-lg p-4">
            <div className="flex items-start space-x-3">
              <span className="material-icons text-primary">info</span>
              <div className="text-sm text-gray-600">
                <p className="font-medium mb-2">ExpenseTracker</p>
                <p className="mb-2">
                  A simple, offline-first mobile expense tracker designed to help you manage your daily expenses.
                  All your data stays on your device for maximum privacy.
                </p>
                <p>
                  Built with React, TypeScript, and Tailwind CSS. Uses localStorage for data persistence.
                </p>
              </div>
            </div>
          </div>
        </section>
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
              className="flex flex-col items-center py-2 text-primary h-auto w-full"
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