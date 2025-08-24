import { Expense } from "@shared/schema";
import { format, startOfMonth, endOfMonth, startOfWeek, endOfWeek, isWithinInterval } from "date-fns";

export const categoryConfig = {
  food: {
    icon: "restaurant",
    label: "Food",
    color: "text-accent bg-accent",
  },
  transport: {
    icon: "directions_car",
    label: "Transport", 
    color: "text-primary bg-primary",
  },
  shopping: {
    icon: "shopping_bag",
    label: "Shopping",
    color: "text-secondary bg-secondary",
  },
  entertainment: {
    icon: "movie",
    label: "Entertainment",
    color: "text-purple-500 bg-purple-500",
  },
  other: {
    icon: "category",
    label: "Other",
    color: "text-gray-500 bg-gray-500",
  },
} as const;

export function formatCurrency(amount: string | number): string {
  const num = typeof amount === 'string' ? parseFloat(amount) : amount;
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(num);
}

export function formatDate(date: Date): string {
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  if (format(date, 'yyyy-MM-dd') === format(today, 'yyyy-MM-dd')) {
    return 'Today';
  } else if (format(date, 'yyyy-MM-dd') === format(yesterday, 'yyyy-MM-dd')) {
    return 'Yesterday';
  } else {
    return format(date, 'MMM d');
  }
}

export function getMonthlyTotal(expenses: Expense[], date: Date = new Date()): number {
  const monthStart = startOfMonth(date);
  const monthEnd = endOfMonth(date);
  
  return expenses
    .filter(expense => isWithinInterval(expense.date, { start: monthStart, end: monthEnd }))
    .reduce((total, expense) => total + parseFloat(expense.amount), 0);
}

export function getWeeklyTotal(expenses: Expense[], date: Date = new Date()): number {
  const weekStart = startOfWeek(date);
  const weekEnd = endOfWeek(date);
  
  return expenses
    .filter(expense => isWithinInterval(expense.date, { start: weekStart, end: weekEnd }))
    .reduce((total, expense) => total + parseFloat(expense.amount), 0);
}

export function getTransactionCount(expenses: Expense[], date: Date = new Date()): number {
  const monthStart = startOfMonth(date);
  const monthEnd = endOfMonth(date);
  
  return expenses.filter(expense => 
    isWithinInterval(expense.date, { start: monthStart, end: monthEnd })
  ).length;
}

export function getCurrentMonthName(): string {
  return format(new Date(), 'MMMM yyyy');
}
