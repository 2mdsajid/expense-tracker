import { Expense } from "@shared/schema";
import { formatCurrency, getMonthlyTotal, getWeeklyTotal, getTransactionCount, getCurrentMonthName } from "@/lib/expense-utils";

interface MonthlyOverviewProps {
  expenses: Expense[];
}

export default function MonthlyOverview({ expenses }: MonthlyOverviewProps) {
  const monthlyTotal = getMonthlyTotal(expenses);
  const weeklyTotal = getWeeklyTotal(expenses);
  const transactionCount = getTransactionCount(expenses);
  const currentMonth = getCurrentMonthName();

  return (
    <section className="p-4 bg-gradient-to-r from-primary to-blue-600 text-white">
      <div className="text-center mb-4">
        <p className="text-sm opacity-90">{currentMonth}</p>
        <p className="text-3xl font-light" data-testid="text-monthly-total">
          {formatCurrency(monthlyTotal)}
        </p>
        <p className="text-sm opacity-90">Total Expenses</p>
      </div>
      
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-white bg-opacity-20 rounded-lg p-3 text-center">
          <p className="text-sm opacity-90">This Week</p>
          <p className="text-lg font-medium" data-testid="text-weekly-total">
            {formatCurrency(weeklyTotal)}
          </p>
        </div>
        <div className="bg-white bg-opacity-20 rounded-lg p-3 text-center">
          <p className="text-sm opacity-90">Transactions</p>
          <p className="text-lg font-medium" data-testid="text-transaction-count">
            {transactionCount}
          </p>
        </div>
      </div>
    </section>
  );
}
