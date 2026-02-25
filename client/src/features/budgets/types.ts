export interface Transaction {
  id: string;
  amount: number;
  transactionDate: string;
  description: string;
  type: string;
  category: {
    id: string;
    name: string;
  };
}