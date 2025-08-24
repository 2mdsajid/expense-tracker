import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { InsertExpense, insertExpenseSchema } from "@shared/schema";
import { categoryConfig } from "@/lib/expense-utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";

interface ExpenseFormProps {
  onSubmit: (expense: InsertExpense) => Promise<void>;
  onClose: () => void;
  isLoading?: boolean;
}

export default function ExpenseForm({ onSubmit, onClose, isLoading = false }: ExpenseFormProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>("");

  const form = useForm<InsertExpense>({
    resolver: zodResolver(insertExpenseSchema),
    defaultValues: {
      amount: "",
      category: "food",
      description: "",
      date: new Date().toISOString().split('T')[0],
    },
  });

  const handleSubmit = async (data: InsertExpense) => {
    try {
      await onSubmit(data);
      form.reset();
      setSelectedCategory("");
      onClose();
    } catch (error) {
      console.error('Failed to submit expense:', error);
    }
  };

  const handleCategorySelect = (category: string) => {
    setSelectedCategory(category);
    form.setValue("category", category as any);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-end justify-center">
      <div className="bg-white rounded-t-3xl p-6 w-full max-w-md mx-auto" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-medium text-gray-800">Add Expense</h3>
          <Button
            variant="ghost"
            size="sm"
            onClick={onClose}
            className="text-gray-400 p-1 h-auto"
            data-testid="button-close-form"
          >
            <span className="material-icons">close</span>
          </Button>
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="amount"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Amount</FormLabel>
                  <FormControl>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400">$</span>
                      <Input
                        {...field}
                        type="number"
                        step="0.01"
                        placeholder="0.00"
                        className="pl-8 text-lg h-12"
                        data-testid="input-amount"
                      />
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="category"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Category</FormLabel>
                  <FormControl>
                    <div className="grid grid-cols-4 gap-2">
                      {Object.entries(categoryConfig).map(([key, config]) => (
                        <Button
                          key={key}
                          type="button"
                          variant={selectedCategory === key || field.value === key ? "default" : "outline"}
                          onClick={() => handleCategorySelect(key)}
                          className={`p-3 h-auto flex flex-col items-center space-y-1 ${
                            selectedCategory === key || field.value === key
                              ? 'border-primary bg-blue-50 text-primary'
                              : 'border-gray-300'
                          }`}
                          data-testid={`button-category-${key}`}
                        >
                          <span className={`material-icons ${config.color.split(' ')[0]}`}>
                            {config.icon}
                          </span>
                          <span className="text-xs">{config.label}</span>
                        </Button>
                      ))}
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description</FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      placeholder="What was this expense for?"
                      className="h-12"
                      data-testid="input-description"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="date"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Date</FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      type="date"
                      className="h-12"
                      data-testid="input-date"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <Button
              type="submit"
              className="w-full bg-primary text-white h-12 mt-6"
              disabled={isLoading}
              data-testid="button-submit-expense"
            >
              {isLoading ? "Adding..." : "Add Expense"}
            </Button>
          </form>
        </Form>
      </div>
    </div>
  );
}
