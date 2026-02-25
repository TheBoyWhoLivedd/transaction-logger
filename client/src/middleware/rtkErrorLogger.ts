/* eslint-disable @typescript-eslint/no-explicit-any */
import {
  Middleware,
  SerializedError,
  isRejectedWithValue,
} from "@reduxjs/toolkit";
import { toast } from "sonner";

interface ErrorWithData extends SerializedError {
  data?: any;
}

// Utility function to parse nested error messages
function extractErrorMessage(data: any): string {
  if (!data) return "";

  if (typeof data === "string") {
    return data;
  }

  if (data.message && typeof data.message === "string") {
    if (data.error && typeof data.error === "string") {
      return `${data.message}: ${data.error}`;
    }
    return data.message;
  }

  const extractedMessages = [];
  for (const key of Object.keys(data)) {
    const value = data[key];
    if (Array.isArray(value)) {
      value.forEach((item) =>
        extractedMessages.push(extractErrorMessage(item))
      );
    } else if (typeof value === "object") {
      extractedMessages.push(extractErrorMessage(value));
    } else {
      extractedMessages.push(String(value));
    }
  }

  return extractedMessages.join(", ");
}

export const rtkQueryErrorLogger: Middleware = () => (next) => (action) => {
  if (isRejectedWithValue(action)) {
    console.warn("We got a rejected action!");
    console.log("Rejected Action:", action);

    let errorMessage = "Unknown API error occurred";

    const payloadData = action.payload as ErrorWithData | undefined;
    const errorData = action.error as ErrorWithData | undefined;

    // Attempt to extract message from response payload first
    if (payloadData?.data) {
      errorMessage = extractErrorMessage(payloadData.data);
    } else if (errorData?.data) {
      errorMessage = extractErrorMessage(errorData.data);
    } else if (errorData?.message) {
      errorMessage = errorData.message;
    }

    // Display the toast notification
    toast.error(errorMessage);
  }

  return next(action);
};
