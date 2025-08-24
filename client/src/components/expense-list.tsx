import { Expense } from "@shared/schema";
import { categoryConfig, formatCurrency, formatDate } from "@/lib/expense-utils";
import { Button } from "@/components/ui/button";

interface ExpenseListProps {
  expenses: Expense[];
  onDeleteExpense?: (id: string) => void;
}

export default function ExpenseList({ expenses, onDeleteExpense }: ExpenseListProps) {
  if (expenses.length === 0) {
    return (
      <section className="px-4 pb-20">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-medium text-gray-800">Recent Expenses</h2>
        </div>
        <div className="text-center py-12">
          <span className="material-icons text-6xl text-gray-300 mb-4 block">
            receipt_long
          </span>
          <p className="text-gray-500 text-lg mb-2">No expenses yet</p>
          <p className="text-gray-400 text-sm">Start tracking by adding your first expense</p>
        </div>
      </section>
    );
  }

  return (
    <section className="px-4 pb-20">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-medium text-gray-800">Recent Expenses</h2>
        {expenses.length > 5 && (
          <Button variant="link" className="text-primary text-sm font-medium p-0 h-auto">
            View All
          </Button>
        )}
      </div>

      <div className="space-y-3">
        {expenses.slice(0, 10).map((expense) => {
          const category = categoryConfig[expense.category as keyof typeof categoryConfig] || categoryConfig.other;
          
          return (
            <div
              key={expense.id}
              className="expense-item bg-surface card-shadow rounded-xl p-4 flex items-center justify-between"
              data-testid={`expense-item-${expense.id}`}
            >
              <div className="flex items-center space-x-3 flex-1">
                <div className={`w-10 h-10 ${category.color} bg-opacity-10 rounded-full flex items-center justify-center`}>
                  <span className={`material-icons ${category.color.split(' ')[0]}`}>
                    {category.icon}
                  </span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-gray-800 truncate" data-testid={`text-expense-description-${expense.id}`}>
                    {expense.description}
                  </p>
                  <p className="text-sm text-gray-500" data-testid={`text-expense-category-${expense.id}`}>
                    {category.label} • {formatDate(expense.date)}
                  </p>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <p className="text-lg font-medium text-gray-800" data-testid={`text-expense-amount-${expense.id}`}>
                  -{formatCurrency(expense.amount)}
                </p>
                {onDeleteExpense && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onDeleteExpense(expense.id)}
                    className="text-gray-400 hover:text-red-500 p-1 h-auto"
                    data-testid={`button-delete-${expense.id}`}
                  >
                    <span className="material-icons text-lg">delete_outline</span>
                  </Button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
