export interface CategoryBudgetLimit {
  category: string;
  limit: number;
}

export interface MonthlyBudget {
  _id?: string;
  month: string;
  monthlyLimit: number;
  categoryLimits: CategoryBudgetLimit[];
}
