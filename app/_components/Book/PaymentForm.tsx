"use client";

import  Button  from "@/_components/UI/Button";
import { useState, FormEvent } from "react";
import { PaymentElement, useStripe, useElements } from "@stripe/react-stripe-js";

interface PaymentFormProps {
  propertySlug: string;
  bookingId: string;
  totalAmount: number;
  nights: number;
}

export default function PaymentForm({ propertySlug, bookingId, totalAmount, nights }: PaymentFormProps) {
  const stripe = useStripe();
  const elements = useElements();
  const [error, setError] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!stripe || !elements) return;

    setProcessing(true);
    setError(null);

    const { error: stripeError } = await stripe.confirmPayment({
      elements,
      confirmParams: {
        return_url: `${window.location.origin}/${propertySlug}/book/success?bookingId=${bookingId}`,
      },
    });

    if (stripeError) {
      setError(stripeError.message ?? "Payment failed. Please try again.");
      setProcessing(false);
    }
    // On success Stripe redirects to return_url, no further action needed here
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="p-4 bg-accent rounded-lg border border-soft">
        <p className="text-sm text-muted mb-4">
          <span className="font-semibold text-strong">
            £{(totalAmount / 100).toFixed(2)}
          </span>{" "}
          · {nights} night{nights !== 1 ? "s" : ""}
        </p>
        <PaymentElement />
      </div>
      {error && (
        <p className="text-button text-sm">{error}</p>
      )}
      <Button
        type="submit"
        disabled={!stripe || processing}
        className="w-full bg-foreground text-accent font-medium py-3 px-6 rounded-md hover:opacity-90 disabled:opacity-60 transition-opacity cursor-pointer"
      >
        {processing ? "Processing..." : `Pay £${(totalAmount / 100).toFixed(2)}`}
      </Button>
    </form>
  );
}
