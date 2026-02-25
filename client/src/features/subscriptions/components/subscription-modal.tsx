import { CheckCircle2 } from "lucide-react";
import { useFlutterwave, closePaymentModal } from "flutterwave-react-v3";
import { FlutterwaveConfig } from "flutterwave-react-v3/dist/types";
import { useUser } from "@clerk/clerk-react";
import { toast } from "sonner";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle,
  DialogHeader,
} from "@/components/ui/dialog";

import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "@/app/store";
import { closeModal, openModal } from "../subscriptionSlice";
import { useCreateSubscriptionMutation } from "../subscriptionsApiSlice";

export const SubscriptionModal = () => {
  const dispatch = useDispatch();
  const { user } = useUser();
  const [createSubscription, { isLoading: isCreating }] = useCreateSubscriptionMutation();

  const isOpen = useSelector(
    (state: RootState) => state.subscriptionModal.isOpen
  );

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

  const handleCheckout = () => {
    handleFlutterPayment({
      callback: async (response) => {
        try {
          await createSubscription({
            flutterwaveResponse: response,
            planId: import.meta.env.VITE_PAYMENT_PLAN_ID,
          }).unwrap();
          toast.success("Subscription created successfully!");
          dispatch(closeModal());
        } catch {
          toast.error("Failed to create subscription. Please try again.");
        }
        closePaymentModal();
      },
      onClose: () => {},
    });
  };

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) =>
        dispatch(open ? openModal() : closeModal())
      }
    >
      <DialogContent>
        <DialogHeader className="flex items-center space-y-4">
          <img src="/logo-dark.svg" alt="Logo" width={36} height={36} />
          <DialogTitle className="text-center">
            Upgrade to a paid plan
          </DialogTitle>
          <DialogDescription className="text-center">
            Upgrade to a paid plan to unlock more features
          </DialogDescription>
        </DialogHeader>
        <Separator />
        <ul className="space-y-2">
          <li className="flex items-center">
            <CheckCircle2 className="size-5 mr-2 fill-blue-500 text-white" />
            <p className="text-sm text-muted-foreground">
              Bank account syncing
            </p>
          </li>
          <li className="flex items-center">
            <CheckCircle2 className="size-5 mr-2 fill-blue-500 text-white" />
            <p className="text-sm text-muted-foreground">Upload CSV files</p>
          </li>
          <li className="flex items-center">
            <CheckCircle2 className="size-5 mr-2 fill-blue-500 text-white" />
            <p className="text-sm text-muted-foreground">
              Different chart types
            </p>
          </li>
        </ul>
        <DialogFooter className="pt-2 mt-4 gap-y-2">
          <Button className="w-full" onClick={handleCheckout} disabled={isCreating}>
            {isCreating ? "Processing..." : "Upgrade"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
