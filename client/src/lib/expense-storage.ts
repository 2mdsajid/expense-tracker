import { Expense, InsertExpense } from "@shared/schema";

const STORAGE_KEY = "expense_tracker_expenses";

export interface LocalExpense extends Omit<Expense, 'date' | 'createdAt'> {
  date: string;
  createdAt: string;
}

class ExpenseStorage {
  private getStoredExpenses(): LocalExpense[] {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch (error) {
      console.error('Failed to parse stored expenses:', error);
      return [];
    }
  }

  private setStoredExpenses(expenses: LocalExpense[]): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(expenses));
    } catch (error) {
      console.error('Failed to store expenses:', error);
    }
  }

  getAllExpenses(): Expense[] {
    const stored = this.getStoredExpenses();
    return stored
      .map(expense => ({
        ...expense,
        date: new Date(expense.date),
        createdAt: new Date(expense.createdAt)
      }))
      .sort((a, b) => b.date.getTime() - a.date.getTime());
  }

  createExpense(expense: InsertExpense): Expense {
    const stored = this.getStoredExpenses();
    const id = crypto.randomUUID();
    const now = new Date();
    
    const newExpense: Expense = {
      ...expense,
      id,
      date: new Date(expense.date),
      createdAt: now,
    };

    const localExpense: LocalExpense = {
      ...newExpense,
      date: newExpense.date.toISOString(),
      createdAt: newExpense.createdAt.toISOString(),
    };

    stored.push(localExpense);
    this.setStoredExpenses(stored);
    
    return newExpense;
  }

  deleteExpense(id: string): boolean {
    const stored = this.getStoredExpenses();
    const initialLength = stored.length;
    const filtered = stored.filter(expense => expense.id !== id);
    
    if (filtered.length !== initialLength) {
      this.setStoredExpenses(filtered);
      return true;
    }
    
    return false;
  }

  updateExpense(id: string, updateData: Partial<InsertExpense>): Expense | undefined {
    const stored = this.getStoredExpenses();
    const index = stored.findIndex(expense => expense.id === id);
    
    if (index === -1) return undefined;
    
    const existing = stored[index];
    const updated: LocalExpense = {
      ...existing,
      ...updateData,
      date: updateData.date ? new Date(updateData.date).toISOString() : existing.date,
    };
    
    stored[index] = updated;
    this.setStoredExpenses(stored);
    
    return {
      ...updated,
      date: new Date(updated.date),
      createdAt: new Date(updated.createdAt)
    };
  }

  clearAll(): void {
    localStorage.removeItem(STORAGE_KEY);
  }
}

export const expenseStorage = new ExpenseStorage();
