import { useDispatch } from "react-redux";
import { openModal } from "./subscriptionSlice";
import { useGetSubscriptionDetailsQuery } from "./subscriptionsApiSlice";

export const usePaywall = () => {
  const dispatch = useDispatch();

  const {
    data: subscription,
    isLoading: isLoadingSubscription,
  } = useGetSubscriptionDetailsQuery();

  let shouldBlock = true;

  if (subscription) {
    // Active subscription — allow
    if (subscription.status === 'active') {
      shouldBlock = false;
    }

    // Cancelled subscription still within 30-day grace period — allow
    if (subscription.status === 'cancelled' && subscription.created_at) {
      const periodEnd = new Date(new Date(subscription.created_at).getTime() + 30 * 24 * 60 * 60 * 1000);
      if (new Date() < periodEnd) {
        shouldBlock = false;
      }
    }

    // Free trial: within 7 days of account creation — allow
    if (shouldBlock && subscription.userCreatedAt) {
      const trialEnd = new Date(new Date(subscription.userCreatedAt).getTime() + 7 * 24 * 60 * 60 * 1000);
      if (new Date() < trialEnd) {
        shouldBlock = false;
      }
    }
  }

  return {
    isLoading: isLoadingSubscription,
    shouldBlock,
    triggerPaywall: () => {
      dispatch(openModal());
    },
  };
};
