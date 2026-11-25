export type TxType = "income" | "expense";

// MongoDB documents use _id (a string) rather than the old local numeric id.
export type Transaction = {
  _id: string;
  title: string;
  category: string;
  date: string;
  amount: number;
  type: TxType;
  account: string;
  description?: string;
};

export type TransactionPayload = Omit<Transaction, "_id">;

export const categories = [
  "Food",
  "Groceries",
  "Housing",
  "Transport",
  "Entertainment",
  "Shopping",
  "Health",
  "Salary",
  "Freelance",
  "Other income"
];


export const money = (n: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2
  }).format(n);

