
    "use client";
    import { useFlutterwave, closePaymentModal } from "flutterwave-react-v3";
    import {
      useGetSubscriptionDetailsQuery,
      useCancelSubscriptionMutation,
      useCreateSubscriptionMutation,
    } from "../subscriptionsApiSlice";
    
    import {
      Card,
      CardContent,
      CardHeader,
      CardTitle,
      CardDescription,
    } from "@/components/ui/card";
    import { Separator } from "@/components/ui/separator";
    import { Button } from "@/components/ui/button";
    import { Badge } from "@/components/ui/badge";
    import { AlertCircle, CheckCircle2 } from "lucide-react";
    import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
    import { useUser } from "@clerk/clerk-react";
    import { FlutterwaveConfig } from "flutterwave-react-v3/dist/types";
    
    export const SettingsCard = () => {
      const { user } = useUser();
      console.log("User:", user);
      const { data: subscription, isLoading } = useGetSubscriptionDetailsQuery();
      console.log("Subscription:", subscription);
      const [cancelSubscription] = useCancelSubscriptionMutation();
      const [createSubscription] = useCreateSubscriptionMutation();
    
      const config: FlutterwaveConfig = {
        public_key: import.meta.env.VITE_FLUTTERWAVE_PUBLIC_KEY,
        tx_ref: Date.now().toString(),
        amount: Number(import.meta.env.VITE_SUBSCRIPTION_AMOUNT) || 4,
        currency: "USD",
        payment_options: "card,mobilemoney,ussd",
        payment_plan: import.meta.env.VITE_PAYMENT_PLAN_ID,
        customer: {
          email: user?.primaryEmailAddress?.emailAddress || "",
          name: user?.fullName || "",
          phone_number: user?.primaryPhoneNumber?.phoneNumber || "",
        },
        customizations: {
          title: "Monthly Subscription",
          description: "Payment for monthly subscription",
          logo: "https://st2.depositphotos.com/4403291/7418/v/450/depositphotos_74189661-stock-illustration-online-shop-log.jpg",
        },
      };
    
      const handleFlutterPayment = useFlutterwave(config);
      const handleSubscribe = () => {
        handleFlutterPayment({
          callback: async (response) => {
            console.log("Flutterwave Response:", response);
    
            try {
              const result = await createSubscription({
                flutterwaveResponse: response,
                planId: import.meta.env.VITE_PAYMENT_PLAN_ID,
              }).unwrap();
              console.log("Subscription created:", result);
              // Handle successful subscription creation (e.g., show a success message, update UI)
            } catch (error) {
              console.error("Error creating subscription:", error);
              // Handle error (e.g., show an error message)
            }
            closePaymentModal();
            // window.location.reload();
          },
          onClose: () => {},
        });
      };
    
      const handleCancelSubscription = async () => {
        try {
          await cancelSubscription();
          // Handle successful cancellation
        } catch (error) {
          // Handle error
        }
      };
    
      if (isLoading) {
        return (
          <Card className="w-full max-w-3xl mx-auto">
            <CardHeader>
              <CardTitle>Subscription Settings</CardTitle>
              <CardDescription>Loading subscription details...</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-32 flex items-center justify-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
              </div>
            </CardContent>
          </Card>
        );
      }
    
      const isActiveSubscription = subscription && subscription.status === "active";
      const userCreatedAt = new Date(subscription?.userCreatedAt || "");
      const oneWeekAfterCreation = new Date(
        userCreatedAt.getTime() + 7 * 24 * 60 * 60 * 1000
      );
      const isOnFreeTrial = new Date() < oneWeekAfterCreation;
    
      const subscriptionCreatedAt = subscription?.created_at
        ? new Date(subscription.created_at)
        : null;
      const oneMonthAfterCreation = subscriptionCreatedAt
        ? new Date(subscriptionCreatedAt.getTime() + 30 * 24 * 60 * 60 * 1000)
        : null;
      const isPremiumActive =
        oneMonthAfterCreation && new Date() < oneMonthAfterCreation;
    
      return (
        <Card className="w-full max-w-3xl mx-auto">
          <CardHeader>
            <CardTitle>Subscription Settings</CardTitle>
            <CardDescription>Manage your subscription here</CardDescription>
          </CardHeader>
          <CardContent>
            <Separator className="my-6" />
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Status</span>
                <Badge
                  variant={
                    isActiveSubscription || isOnFreeTrial || isPremiumActive
                      ? "default"
                      : "secondary"
                  }
                >
                  {isActiveSubscription
                    ? "Active"
                    : isOnFreeTrial
                    ? "Free Trial"
                    : isPremiumActive
                    ? "Premium (Cancelled)"
                    : "Inactive"}
                </Badge>
              </div>
              {(isActiveSubscription || isOnFreeTrial || isPremiumActive) && (
                <>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Plan</span>
                    <span className="text-sm">Premium</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Start Date</span>
                    <span className="text-sm">
                      {isOnFreeTrial
                        ? new Date(subscription?.userCreatedAt || "")
                            .toLocaleDateString("en-US", {
                              month: "2-digit",
                              day: "2-digit",
                              year: "numeric",
                            })
                            .replace(/\//g, "/")
                        : new Date(subscription?.created_at || "")
                            .toLocaleDateString("en-US", {
                              month: "2-digit",
                              day: "2-digit",
                              year: "numeric",
                            })
                            .replace(/\//g, "/")}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">
                      {isPremiumActive && !isActiveSubscription
                        ? "Access Until"
                        : "Next Renewal"}
                    </span>
                    <span className="text-sm">
                      {isOnFreeTrial
                        ? oneWeekAfterCreation
                            .toLocaleDateString("en-US", {
                              month: "2-digit",
                              day: "2-digit",
                              year: "numeric",
                            })
                            .replace(/\//g, "/")
                        : (() => {
                            if (!subscriptionCreatedAt) return "N/A";
                            const nextRenewal = new Date(subscriptionCreatedAt);
                            nextRenewal.setMonth(nextRenewal.getMonth() + 1);
                            while (nextRenewal < new Date()) {
                              nextRenewal.setMonth(nextRenewal.getMonth() + 1);
                            }
                            return isPremiumActive && !isActiveSubscription
                              ? oneMonthAfterCreation
                                  ?.toLocaleDateString("en-US", {
                                    month: "2-digit",
                                    day: "2-digit",
                                    year: "numeric",
                                  })
                                  .replace(/\//g, "/")
                              : nextRenewal
                                  .toLocaleDateString("en-US", {
                                    month: "2-digit",
                                    day: "2-digit",
                                    year: "numeric",
                                  })
                                  .replace(/\//g, "/");
                          })()}
                    </span>
                  </div>
                  {!isOnFreeTrial && (
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">Amount</span>
                      <span className="text-sm">${subscription?.amount}</span>
                    </div>
                  )}
                </>
              )}
              <Separator className="my-6" />
              {isActiveSubscription ? (
                <Alert>
                  <AlertCircle className="h-4 w-4" />
                  <AlertTitle>Cancellation</AlertTitle>
                  <AlertDescription>
                    Are you sure you want to cancel your subscription? This action
                    cannot be undone.
                  </AlertDescription>
                </Alert>
              ) : isOnFreeTrial ? (
                <Alert>
                  <CheckCircle2 className="h-4 w-4" />
                  <AlertTitle>Free Trial Active</AlertTitle>
                  <AlertDescription>
                    Your free trial ends on{" "}
                    {oneWeekAfterCreation
                      .toLocaleDateString("en-US", {
                        month: "2-digit",
                        day: "2-digit",
                        year: "numeric",
                      })
                      .replace(/\//g, "/")}
                    . Subscribe now to continue enjoying premium features.
                  </AlertDescription>
                </Alert>
              ) : isPremiumActive ? (
                <Alert>
                  <CheckCircle2 className="h-4 w-4" />
                  <AlertTitle>Subscription Cancelled</AlertTitle>
                  <AlertDescription>
                    Your subscription has been cancelled but you still have access
                    until{" "}
                    {oneMonthAfterCreation
                      ?.toLocaleDateString("en-US", {
                        month: "2-digit",
                        day: "2-digit",
                        year: "numeric",
                      })
                      .replace(/\//g, "/")}
                    . Renew now to avoid losing access.
                  </AlertDescription>
                </Alert>
              ) : (
                <Alert>
                  <CheckCircle2 className="h-4 w-4" />
                  <AlertTitle>Upgrade Now</AlertTitle>
                  <AlertDescription>
                    Upgrade to our premium plan to unlock all features.
                  </AlertDescription>
                </Alert>
              )}
              <div className="flex justify-end">
                <Button
                  onClick={
                    isActiveSubscription
                      ? handleCancelSubscription
                      : handleSubscribe
                  }
                  variant={isActiveSubscription ? "destructive" : "default"}
                >
                  {isActiveSubscription
                    ? "Cancel Subscription"
                    : isPremiumActive
                    ? "Renew Subscription"
                    : "Subscribe"}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      );
    };
