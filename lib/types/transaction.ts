export interface Transaction {
  _id: string;
  title: string;
  type: "income" | "expense";
  amount: number;
  category: string;
  account: string;
  date: string;
  description?: string;
}

export interface TransactionPayload {
  title: string;
  type: "income" | "expense";
  amount: number;
  category: string;
  account: string;
  date: string;
  description?: string;
}