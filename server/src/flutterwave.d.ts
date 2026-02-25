declare module 'flutterwave-node-v3' {
  interface FlutterwaveSubscriptionData {
    id: number;
    amount: number;
    customer: {
      id: number;
      customer_email: string;
    };
    plan: number;
    status: string;
    created_at: string;
  }

  interface FlutterwaveSubscriptionGetResponse {
    status: string;
    message: string;
    data: FlutterwaveSubscriptionData[];
  }

  interface FlutterwaveSubscriptionCancelResponse {
    status: string;
    message?: string;
    data: {
      id: number;
      created_at: string;
      status: string;
    };
  }

  interface FlutterwaveSubscriptionService {
    get(params: { plan?: string; email?: string; id?: string }): Promise<FlutterwaveSubscriptionGetResponse>;
    cancel(params: { id: string }): Promise<FlutterwaveSubscriptionCancelResponse>;
  }

  class Flutterwave {
    Subscription: FlutterwaveSubscriptionService;
    constructor(publicKey: string | undefined, secretKey: string | undefined);
  }

  export default Flutterwave;
}
