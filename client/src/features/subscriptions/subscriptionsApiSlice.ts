import { FlutterWaveResponse } from "flutterwave-react-v3/dist/types";
import { apiSlice } from "../../app/api/apiSlice";

// Handles both response shapes from the server:
// - No subscription: { userCreatedAt: string }
// - With subscription: Flutterwave data merged with { userCreatedAt: string }
export interface SubscriptionDetails {
  userCreatedAt: string;
  id?: number;
  amount?: number;
  customer?: {
    id: number;
    customer_email: string;
  };
  plan?: number;
  status?: string;
  created_at?: string;
}

interface CreateSubscriptionResponse {
  subscription: {
    id: string;
    userId: string;
    subscriptionId: string;
    planId: string;
    status: string;
    startDate: string;
    endDate: string;
    cancelAtPeriodEnd: boolean;
    createdAt: string;
    updatedAt: string;
  };
}

export const subscriptionsApiSlice = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getSubscriptionDetails: builder.query<SubscriptionDetails, void>({
      query: () => '/subscriptions/details',
      providesTags: [{ type: "Subscription", id: "DETAILS" }],
    }),
    cancelSubscription: builder.mutation<void, void>({
      query: () => ({
        url: '/subscriptions/cancel',
        method: 'POST',
      }),
      invalidatesTags: [{ type: "Subscription", id: "DETAILS" }],
    }),
    createSubscription: builder.mutation<CreateSubscriptionResponse, { flutterwaveResponse: FlutterWaveResponse, planId: string }>({
      query: (body) => ({
        url: '/subscriptions/create',
        method: 'POST',
        body,
      }),
      invalidatesTags: [{ type: "Subscription", id: "DETAILS" }],
    }),
  }),
});

export const {
  useGetSubscriptionDetailsQuery,
  useCancelSubscriptionMutation,
  useCreateSubscriptionMutation,
} = subscriptionsApiSlice;
