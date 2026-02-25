interface IUser {
  id: string;
  name: string;
  email: string;
  phone: string;
  dateOfBirth: string;
  gender: "Male" | "Female";
  address: string;
  maritalStatus: "Married" | "Engaged" | "Single" | "Divorced" | "Widowed";
  marriageDate: string;
  engagementDate: string;
}

declare interface ErrorResponse {
  data: {
    message: string;
  };
}

interface ILifeGroup {
  id: string;
  name: string;
  description: string;
  theme: string;
  startDate: string;
  members: {
    label: string;
    value: string;
  }[];
}

interface ILocation {
  id: string;
  name: string;
}

interface ITransaction {
  id: string;
  categoryId: string;
  amount: number;
  description: string;
  date: string;
  type: string;
  transactionDate: string;
  category?:
    | {
        id: string;
        name: string;
      }
    | string;
}

interface ITransactionCategory {
  id: string;
  name: string;
  description: string;
}

interface IBudget {
  id: string;
  userId: string;
  name: string;
  amount: string;
  startDate: Date;
  period: "DAILY" | "WEEKLY" | "MONTHLY" | "QUARTERLY" | "YEARLY" | "CUSTOM";
  duration: number | null;
  isRecurring: boolean | null;
  createdAt: string;
  updatedAt: string;
  spentAmount: string;
  categories: {
    id: string;
    budgetId: string;
    categoryId: string;
    category: {
      id: string;
      name: string;
      description: string | null;
      userId: string;
    };
  }[];
  currentPeriod: {
    startDate: Date;
    endDate: Date;
  };
}

interface ISummaryResponse {
  remainingAmount: number;
  remainingChange: number;
  incomeAmount: number;
  incomeChange: number;
  expensesAmount: number;
  expensesChange: number;
  categories: Array<{
    name: string;
    value: number;
  }>;
  days: Array<{
    date: string;
    income: number;
    expenses: number;
  }>;
}

interface IPageInfo {
  page: number;
  size: number;
  totalCount: number;
  totalPages: number;
}

