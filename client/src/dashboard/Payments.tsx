/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Elements,
  CardElement,
  useStripe,
  useElements,
} from "@stripe/react-stripe-js";
import { loadStripe } from "@stripe/stripe-js";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Loader2,
  CreditCard,
  Smartphone,
  CheckCircle2,
  Sparkles,
  Shield,
  Zap,
} from "lucide-react";
import {
  useCheckoutMutation,
  useValidateCouponMutation,
  type Plan,
  type PaymentProvider,
  type Coupon,
  type CheckoutResponse,
} from "@/api/services/billing.s";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

// Initialize Stripe outside the component
const stripePublishableKey =
  import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY ??
  import.meta.env.VITE_PUBLIC_STRIPE_PUBLISHABLE_KEY ??
  "";
const stripePromise = stripePublishableKey
  ? loadStripe(stripePublishableKey)
  : null;

const PLANS: Record<
  Plan,
  {
    name: string;
    price: string;
    priceYearly: string;
    description: string;
    features: string[];
    icon: typeof Zap;
  }
> = {
  FREE: {
    name: "Free",
    price: "$0",
    priceYearly: "$0",
    description: "Get started with the essentials",
    features: [
      "Basic profile setup",
      "Limited applications",
      "Community support",
    ],
    icon: Sparkles,
  },
  PRO: {
    name: "Pro",
    price: "$9",
    priceYearly: "$90",
    description: "Best for job seekers",
    features: [
      "Unlimited resumes",
      "Unlimited applications",
      "Unlimited cover letters",
      "Custom slug",
      "Full analytics and visitor map",
    ],
    icon: Zap,
  },
  ENTERPRISE: {
    name: "Enterprise",
    price: "$19",
    priceYearly: "$190",
    description: "For teams and organizations",
    features: [
      "All Pro features included",
      "AI cover letters",
      "AI resume tailoring",
      "AI job matching",
      "Priority support",
    ],
    icon: Shield,
  },
};

const PAID_PLAN_KEYS: Exclude<Plan, "FREE">[] = ["PRO", "ENTERPRISE"];

interface PaymentPageProps {
  selectedPlan?: Plan;
}

// Stripe Payment Form Component (moved outside)
function StripePaymentForm({
  clientSecret,
  plan,
  onSuccess,
  onError,
}: {
  clientSecret: string;
  plan: Plan;
  onSuccess: () => void;
  onError: (error: string) => void;
}) {
  const stripe = useStripe();
  const elements = useElements();
  const [isProcessing, setIsProcessing] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!stripe || !elements) {
      onError("Stripe is not initialized");
      return;
    }

    setIsProcessing(true);

    try {
      const cardElement = elements.getElement(CardElement);
      if (!cardElement) {
        onError("Card element not found");
        return;
      }

      const { error, paymentIntent } = await stripe.confirmCardPayment(
        clientSecret,
        {
          payment_method: {
            card: cardElement,
          },
        },
      );

      if (error) {
        onError(error.message || "Payment failed");
      } else if (paymentIntent?.status === "succeeded") {
        onSuccess();
      }
    } catch (error: any) {
      onError(error.message || "Payment failed");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label>Card Details</Label>
        <div className="border rounded-md p-3 bg-background">
          <CardElement
            options={{
              style: {
                base: {
                  fontSize: "16px",
                  color: "#424770",
                  "::placeholder": {
                    color: "#aab7c4",
                  },
                },
                invalid: {
                  color: "#9e2146",
                },
              },
            }}
          />
        </div>
      </div>
      <Button
        type="submit"
        disabled={!stripe || isProcessing}
        className="w-full"
      >
        {isProcessing ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Processing Payment...
          </>
        ) : (
          `Pay ${PLANS[plan].price}`
        )}
      </Button>
    </form>
  );
}

// Main PaymentPage Component
export function PaymentPage({ selectedPlan = "PRO" }: PaymentPageProps) {
  const [plan, setPlan] = useState<Plan>(selectedPlan);
  const [billingCycle, setBillingCycle] = useState<"MONTHLY" | "YEARLY">(
    "MONTHLY",
  );
  const [provider, setProvider] = useState<PaymentProvider>("STRIPE");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [couponCode, setCouponCode] = useState("");
  const [couponApplied, setCouponApplied] = useState<Coupon | null>(null);
  const [showSuccessDialog, setShowSuccessDialog] = useState(false);
  const [paymentIntent, setPaymentIntent] = useState<CheckoutResponse | null>(
    null,
  );
  const [showStripeForm, setShowStripeForm] = useState(false);

  const navigate = useNavigate();
  const { toast } = useToast();
  const checkoutMutation = useCheckoutMutation();
  const validateCouponMutation = useValidateCouponMutation();

  const selectedPlanData = PLANS[plan];
  const price =
    billingCycle === "MONTHLY"
      ? selectedPlanData.price
      : selectedPlanData.priceYearly;

  const handleCouponApply = async () => {
    if (!couponCode) {
      toast({
        title: "Error",
        description: "Please enter a coupon code",
        variant: "destructive",
      });
      return;
    }

    try {
      const result = await validateCouponMutation.mutateAsync({
        code: couponCode,
        plan: plan,
      });
      setCouponApplied(result);
      toast({
        title: "Coupon Applied!",
        description: `${result.value}% discount applied to your subscription`,
      });
    } catch (error: any) {
      toast({
        title: "Invalid Coupon",
        description: error?.message || "The coupon code is invalid or expired",
        variant: "destructive",
      });
    }
  };

  const handleCheckout = async () => {
    if (provider === "MPESA" && !phoneNumber) {
      toast({
        title: "Phone Number Required",
        description: "Please enter your M-Pesa phone number",
        variant: "destructive",
      });
      return;
    }

    try {
      const result = await checkoutMutation.mutateAsync({
        plan,
        provider,
        phoneNumber: provider === "MPESA" ? phoneNumber : undefined,
        couponCode: couponApplied?.code,
      });

      setPaymentIntent(result);

      if (provider === "STRIPE" && result.client_secret) {
        setShowStripeForm(true);
        return;
      }

      if (provider === "MPESA") {
        setShowSuccessDialog(true);
        toast({
          title: "Payment Initiated!",
          description: "Please check your phone for the M-Pesa prompt",
        });
      }
    } catch (error: any) {
      toast({
        title: "Payment Failed",
        description:
          error?.message || "Something went wrong. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleStripeSuccess = () => {
    setShowSuccessDialog(true);
    toast({
      title: "Payment Successful!",
      description: "Your subscription has been activated.",
    });
  };

  const handleStripeError = (error: string) => {
    toast({
      title: "Payment Failed",
      description: error,
      variant: "destructive",
    });
  };

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-8">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-4xl font-bold bg-linear-to-r from-primary to-primary/60 bg-clip-text text-transparent">
          Choose Your Plan
        </h1>
        <p className="text-muted-foreground mt-2">
          Select the plan that works best for you. Upgrade or downgrade anytime.
        </p>
      </div>

      {/* Billing Toggle */}
      <div className="flex justify-center">
        <div className="bg-muted p-1 rounded-lg inline-flex">
          <button
            className={cn(
              "px-4 py-2 rounded-md text-sm font-medium transition-all",
              billingCycle === "MONTHLY"
                ? "bg-background shadow-sm text-foreground"
                : "text-muted-foreground hover:text-foreground",
            )}
            onClick={() => setBillingCycle("MONTHLY")}
          >
            Monthly
          </button>
          <button
            className={cn(
              "px-4 py-2 rounded-md text-sm font-medium transition-all",
              billingCycle === "YEARLY"
                ? "bg-background shadow-sm text-foreground"
                : "text-muted-foreground hover:text-foreground",
            )}
            onClick={() => setBillingCycle("YEARLY")}
          >
            Yearly{" "}
            <span className="text-primary text-xs font-semibold">Save 20%</span>
          </button>
        </div>
      </div>

      {/* Plan Cards */}
      <div className="grid md:grid-cols-2 gap-6">
        {PAID_PLAN_KEYS.map((key) => {
          const planData = PLANS[key];
          const isSelected = plan === key;
          const Icon = planData.icon;
          const yearlyPrice = planData.priceYearly;

          return (
            <Card
              key={key}
              className={cn(
                "relative cursor-pointer transition-all hover:shadow-lg",
                isSelected && "ring-2 ring-primary shadow-lg",
              )}
              onClick={() => setPlan(key)}
            >
              <div className="absolute -top-2 left-1/2 -translate-x-1/2">
                <Badge className="bg-primary text-primary-foreground">
                  Popular
                </Badge>
              </div>
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div
                    className={cn(
                      "p-2 rounded-lg",
                      isSelected ? "bg-primary/10" : "bg-muted",
                    )}
                  >
                    <Icon
                      className={cn(
                        "h-5 w-5",
                        isSelected ? "text-primary" : "text-muted-foreground",
                      )}
                    />
                  </div>
                  <CardTitle>{planData.name}</CardTitle>
                </div>
                <div className="mt-2">
                  <span className="text-3xl font-bold">
                    {billingCycle === "MONTHLY" ? planData.price : yearlyPrice}
                  </span>
                  <span className="text-muted-foreground text-sm ml-1">
                    / {billingCycle === "MONTHLY" ? "mo" : "yr"}
                  </span>
                </div>
                <CardDescription>{planData.description}</CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {planData.features.map((feature, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-sm">
                      <CheckCircle2 className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
              <CardFooter>
                <Button
                  className="w-full"
                  variant={isSelected ? "default" : "outline"}
                  onClick={() => setPlan(key)}
                >
                  {isSelected ? "Selected" : "Select"}
                </Button>
              </CardFooter>
            </Card>
          );
        })}
      </div>

      {/* Payment Section */}
      {plan !== "FREE" && (
        <Card>
          <CardHeader>
            <CardTitle>Payment Details</CardTitle>
            <CardDescription>Choose your payment method</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Payment Provider Selection */}
            <div>
              <Label>Payment Method</Label>
              <RadioGroup
                value={provider}
                onValueChange={(value) => {
                  setProvider(value as PaymentProvider);
                  setShowStripeForm(false);
                }}
                className="grid grid-cols-2 gap-4 mt-2"
              >
                <div>
                  <RadioGroupItem
                    value="STRIPE"
                    id="stripe"
                    className="peer sr-only"
                  />
                  <Label
                    htmlFor="stripe"
                    className={cn(
                      "flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary has-data-[state=checked]:border-primary cursor-pointer",
                    )}
                  >
                    <CreditCard className="h-6 w-6 mb-2" />
                    <span className="text-sm font-medium">Credit Card</span>
                    <span className="text-xs text-muted-foreground">
                      Stripe
                    </span>
                  </Label>
                </div>
                <div>
                  <RadioGroupItem
                    value="MPESA"
                    id="mpesa"
                    className="peer sr-only"
                  />
                  <Label
                    htmlFor="mpesa"
                    className={cn(
                      "flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary has-data-[state=checked]:border-primary cursor-pointer",
                    )}
                  >
                    <Smartphone className="h-6 w-6 mb-2" />
                    <span className="text-sm font-medium">M-Pesa</span>
                    <span className="text-xs text-muted-foreground">
                      Safaricom
                    </span>
                  </Label>
                </div>
              </RadioGroup>
            </div>

            {/* M-Pesa Phone Input */}
            {provider === "MPESA" && (
              <div className="space-y-2">
                <Label htmlFor="phone">M-Pesa Phone Number</Label>
                <Input
                  id="phone"
                  placeholder="254712345678"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                />
                <p className="text-xs text-muted-foreground">
                  Enter your M-Pesa registered phone number
                </p>
              </div>
            )}

            {/* Stripe Card Element - Wrapped with Elements */}
            {provider === "STRIPE" && !showStripeForm && (
              <div className="space-y-2">
                <Label>Card Details</Label>
                <div className="border rounded-md p-3 bg-background">
                  {stripePublishableKey ? (
                    <p className="text-sm text-muted-foreground">
                      Card details will open securely after you click{" "}
                      <span className="font-medium">Subscribe Now</span>.
                    </p>
                  ) : (
                    <p className="text-sm text-destructive">
                      Stripe is not configured. Add a publishable key to your
                      client env file.
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* Stripe Payment Form - Only shown after checkout */}
            {provider === "STRIPE" &&
              showStripeForm &&
              paymentIntent?.client_secret && (
                <>
                  {stripePromise ? (
                    <Elements stripe={stripePromise}>
                      <StripePaymentForm
                        clientSecret={paymentIntent.client_secret}
                        plan={plan}
                        onSuccess={handleStripeSuccess}
                        onError={handleStripeError}
                      />
                    </Elements>
                  ) : (
                    <p className="text-sm text-destructive">
                      Stripe is not configured. Add a publishable key to your
                      client env file.
                    </p>
                  )}
                </>
              )}

            {/* Coupon Code */}
            <div className="space-y-2">
              <Label>Coupon Code</Label>
              <div className="flex gap-2">
                <Input
                  placeholder="Enter coupon code"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value)}
                  disabled={!!couponApplied}
                />
                <Button
                  variant="outline"
                  onClick={handleCouponApply}
                  disabled={!!couponApplied || validateCouponMutation.isPending}
                >
                  {validateCouponMutation.isPending ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : couponApplied ? (
                    "Applied"
                  ) : (
                    "Apply"
                  )}
                </Button>
              </div>
              {couponApplied && (
                <p className="text-xs text-green-600 flex items-center gap-1">
                  <CheckCircle2 className="h-3 w-3" />
                  Coupon applied! {couponApplied.value}% discount
                </p>
              )}
            </div>

            {/* Price Summary */}
            <Separator />
            <div className="space-y-2">
              <div className="flex justify-between">
                <span>Plan ({PLANS[plan].name})</span>
                <span>{price}</span>
              </div>
              {couponApplied && (
                <div className="flex justify-between text-green-600">
                  <span>Discount ({couponApplied.value}%)</span>
                  <span>
                    -$
                    {(
                      parseFloat(price.replace("$", "")) *
                      (couponApplied.value / 100)
                    ).toFixed(2)}
                  </span>
                </div>
              )}
              <div className="flex justify-between font-bold text-lg">
                <span>Total</span>
                <span>
                  {couponApplied
                    ? `$${(parseFloat(price.replace("$", "")) * (1 - couponApplied.value / 100)).toFixed(2)}`
                    : price}
                </span>
              </div>
            </div>
          </CardContent>
          <CardFooter>
            {!showStripeForm ? (
              <Button
                className="w-full"
                onClick={handleCheckout}
                disabled={checkoutMutation.isPending}
              >
                {checkoutMutation.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    <Sparkles className="mr-2 h-4 w-4" />
                    Subscribe Now
                  </>
                )}
              </Button>
            ) : (
              <Button
                variant="outline"
                className="w-full"
                onClick={() => setShowStripeForm(false)}
              >
                Back to Payment Options
              </Button>
            )}
          </CardFooter>
        </Card>
      )}

      {/* Success Dialog */}
      <Dialog open={showSuccessDialog} onOpenChange={setShowSuccessDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-8 w-8 text-green-500" />
              <DialogTitle>Payment Successful!</DialogTitle>
            </div>
            <DialogDescription>
              Your {PLANS[plan].name} plan has been activated. You can now
              access all premium features.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="bg-muted p-4 rounded-lg">
              <div className="flex justify-between text-sm">
                <span>Plan</span>
                <span className="font-medium">{PLANS[plan].name}</span>
              </div>
              <div className="flex justify-between text-sm mt-2">
                <span>Payment Method</span>
                <span className="font-medium">{provider}</span>
              </div>
            </div>
            <div className="flex flex-col sm:flex-row gap-2">
              <Button onClick={() => navigate("/dashboard")} className="flex-1">
                Go to Dashboard
              </Button>
              <Button
                onClick={() => setShowSuccessDialog(false)}
                variant="outline"
                className="flex-1"
              >
                Continue
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
