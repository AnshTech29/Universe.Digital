import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { CheckCircle2, CreditCard, Lock, ShieldAlert, Smartphone, Sparkles, Store, Truck } from "lucide-react";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { useStore } from "@/context/StoreContext";
import { apiFetch } from "@/lib/api";
import { formatINR } from "@/lib/utils";

export function CheckoutPage() {
  const { user, cartItems, cartSubtotal, refreshCart, notify } = useStore();

  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [fulfillmentType, setFulfillmentType] = useState<"DELIVERY" | "KERBSIDE_PICKUP" | "IN_STORE_PICKUP">(
    "DELIVERY"
  );
  const [line1, setLine1] = useState("");
  const [line2, setLine2] = useState("");
  const [city, setCity] = useState("Bhayandar West");
  const [state, setState] = useState("Maharashtra");
  const [pincode, setPincode] = useState("401101");
  const [paymentMethod, setPaymentMethod] = useState<
    "RAZORPAY_UPI" | "RAZORPAY_CARD" | "RAZORPAY_NETBANKING" | "PAY_AT_STORE" | "COD"
  >("RAZORPAY_UPI");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [sandboxStep, setSandboxStep] = useState<{
    orderId: string;
    orderNumber: string;
    razorpayOrderId: string;
    amount: number;
  } | null>(null);

  const [completedOrder, setCompletedOrder] = useState<{
    orderNumber: string;
    totalAmount: number;
    paymentStatus: string;
    fulfillmentStatus: string;
  } | null>(null);

  useEffect(() => {
    if (user) {
      setCustomerName((v) => v || user.name);
      setCustomerEmail((v) => v || user.email);
      setCustomerPhone((v) => v || user.phone || "");
    }
  }, [user]);

  useEffect(() => {
    if (fulfillmentType !== "DELIVERY" && !line1) {
      setLine1("Shop No. 03, Saroj Plaza, 150 Feet Rd (Showroom Pickup)");
    }
  }, [fulfillmentType, line1]);

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);

    const res = await apiFetch("/api/checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        customerName,
        customerEmail,
        customerPhone,
        fulfillmentType,
        line1,
        line2,
        city,
        state,
        pincode,
        paymentMethod,
        notes,
      }),
    });

    const data = await res.json();
    setSubmitting(false);

    if (!res.ok) {
      notify(data.error || "Checkout failed", "error");
      return;
    }

    await refreshCart();

    if (data.paymentOrder && data.paymentOrder.isSandbox) {
      setSandboxStep({
        orderId: data.order.id,
        orderNumber: data.order.orderNumber,
        razorpayOrderId: data.paymentOrder.orderId,
        amount: data.order.totalAmount,
      });
    } else {
      setCompletedOrder(data.order);
    }
  };

  const handleSandboxConfirm = async (approve: boolean) => {
    if (!sandboxStep) return;
    if (!approve) {
      notify("Sandbox payment cancelled. Order remains pending.", "error");
      setSandboxStep(null);
      return;
    }

    const res = await apiFetch("/api/checkout/verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        orderId: sandboxStep.orderId,
        razorpayOrderId: sandboxStep.razorpayOrderId,
        sandboxApprove: true,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      notify(data.error || "Verification failed", "error");
      return;
    }
    setSandboxStep(null);
    setCompletedOrder(data.order);
  };

  return (
    <div className="min-h-screen bg-[#090909] text-white">
      <Navbar />

      <main className="mx-auto max-w-6xl px-4 py-12">
        {completedOrder ? (
          <div className="mx-auto max-w-xl rounded-3xl border border-emerald-500/30 bg-[#141414] p-8 text-center space-y-4">
            <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-400" />
            <h1 className="text-2xl font-bold">Order Placed Successfully!</h1>
            <p className="text-sm text-zinc-400">
              Order Number: <strong className="text-white">{completedOrder.orderNumber}</strong>
            </p>
            <div className="rounded-2xl border border-[#292929] bg-[#090909] p-4 text-sm space-y-1">
              <div className="flex justify-between">
                <span className="text-zinc-400">Amount</span>
                <span className="font-bold">{formatINR(completedOrder.totalAmount)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-400">Payment Status</span>
                <span className="font-semibold text-emerald-400">{completedOrder.paymentStatus}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-400">Fulfillment</span>
                <span className="font-semibold text-[#FFC15E]">{completedOrder.fulfillmentStatus}</span>
              </div>
            </div>
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <Link
                to={`/track-order?orderNumber=${completedOrder.orderNumber}`}
                className="rounded-xl bg-[#FF9933] px-5 py-2.5 text-sm font-semibold text-white"
              >
                Track Order
              </Link>
              <Link
                to="/catalog"
                className="rounded-xl border border-[#292929] px-5 py-2.5 text-sm font-semibold"
              >
                Continue Shopping
              </Link>
            </div>
          </div>
        ) : sandboxStep ? (
          <div className="mx-auto max-w-lg rounded-3xl border border-[#FF9933]/40 bg-[#141414] p-8 space-y-5">
            <div className="flex items-center gap-2 text-amber-400 text-xs font-semibold uppercase">
              <ShieldAlert className="h-4 w-4" /> Razorpay Test / Sandbox Mode
            </div>
            <h1 className="text-2xl font-bold">Complete Sandbox Payment</h1>
            <p className="text-sm text-zinc-400">
              Merchant live keys are not configured yet. Verify this order in sandbox mode to test backend payment verification and inventory sync.
            </p>
            <div className="rounded-2xl border border-[#292929] bg-[#090909] p-4 text-sm space-y-1">
              <div className="flex justify-between">
                <span className="text-zinc-400">Order</span>
                <span>{sandboxStep.orderNumber}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-400">Gateway Order ID</span>
                <span className="font-mono text-xs">{sandboxStep.razorpayOrderId}</span>
              </div>
              <div className="flex justify-between font-bold text-base pt-2">
                <span>Payable</span>
                <span className="text-[#FFC15E]">{formatINR(sandboxStep.amount)}</span>
              </div>
            </div>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => handleSandboxConfirm(true)}
                className="flex-1 rounded-xl bg-emerald-600 py-3 text-sm font-semibold text-white hover:bg-emerald-500"
              >
                Simulate Successful Payment
              </button>
              <button
                type="button"
                onClick={() => handleSandboxConfirm(false)}
                className="rounded-xl border border-[#292929] px-4 py-3 text-sm text-zinc-300"
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <>
            <h1 className="text-3xl font-bold">Checkout</h1>
            <form onSubmit={handlePlaceOrder} className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
              <div className="lg:col-span-7 space-y-6">
                <div className="rounded-2xl border border-[#292929] bg-[#141414] p-6 space-y-4">
                  <h2 className="text-lg font-bold">1. Service Option</h2>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    {[
                      { id: "DELIVERY", label: "Home Delivery", icon: Truck },
                      { id: "KERBSIDE_PICKUP", label: "Kerbside Pickup", icon: Sparkles },
                      { id: "IN_STORE_PICKUP", label: "In-Store Shopping", icon: Store },
                    ].map((opt) => {
                      const Icon = opt.icon;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setFulfillmentType(opt.id as typeof fulfillmentType)}
                          className={`flex items-center gap-2.5 rounded-xl border p-3 text-left text-xs font-semibold transition-colors ${
                            fulfillmentType === opt.id
                              ? "border-[#FF9933] bg-[#FF9933]/10 text-white"
                              : "border-[#292929] bg-[#090909] text-zinc-400"
                          }`}
                        >
                          <Icon className="h-4 w-4 text-[#FF9933]" />
                          <span>{opt.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="rounded-2xl border border-[#292929] bg-[#141414] p-6 space-y-4">
                  <h2 className="text-lg font-bold">2. Contact & Address Details</h2>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <input
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Full Name"
                      className="rounded-xl border border-[#292929] bg-[#090909] px-4 py-2.5 text-sm outline-none focus:border-[#FF9933]"
                    />
                    <input
                      required
                      type="email"
                      value={customerEmail}
                      onChange={(e) => setCustomerEmail(e.target.value)}
                      placeholder="Email Address"
                      className="rounded-xl border border-[#292929] bg-[#090909] px-4 py-2.5 text-sm outline-none focus:border-[#FF9933]"
                    />
                    <input
                      required
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder="Phone / WhatsApp Number"
                      className="sm:col-span-2 rounded-xl border border-[#292929] bg-[#090909] px-4 py-2.5 text-sm outline-none focus:border-[#FF9933]"
                    />
                    <input
                      required
                      value={line1}
                      onChange={(e) => setLine1(e.target.value)}
                      placeholder="Address Line 1 (Flat / Building / Street)"
                      className="sm:col-span-2 rounded-xl border border-[#292929] bg-[#090909] px-4 py-2.5 text-sm outline-none focus:border-[#FF9933]"
                    />
                    <input
                      value={line2}
                      onChange={(e) => setLine2(e.target.value)}
                      placeholder="Landmark (Optional)"
                      className="sm:col-span-2 rounded-xl border border-[#292929] bg-[#090909] px-4 py-2.5 text-sm outline-none focus:border-[#FF9933]"
                    />
                    <input
                      required
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="City"
                      className="rounded-xl border border-[#292929] bg-[#090909] px-4 py-2.5 text-sm outline-none focus:border-[#FF9933]"
                    />
                    <div className="grid grid-cols-2 gap-3">
                      <input
                        required
                        value={state}
                        onChange={(e) => setState(e.target.value)}
                        placeholder="State"
                        className="rounded-xl border border-[#292929] bg-[#090909] px-4 py-2.5 text-sm outline-none focus:border-[#FF9933]"
                      />
                      <input
                        required
                        value={pincode}
                        onChange={(e) => setPincode(e.target.value)}
                        placeholder="Pincode"
                        className="rounded-xl border border-[#292929] bg-[#090909] px-4 py-2.5 text-sm outline-none focus:border-[#FF9933]"
                      />
                    </div>
                  </div>
                </div>

                <div className="rounded-2xl border border-[#292929] bg-[#141414] p-6 space-y-4">
                  <h2 className="text-lg font-bold">3. Payment Method</h2>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {[
                      { id: "RAZORPAY_UPI", label: "UPI (GPay / PhonePe / Paytm)", icon: Smartphone },
                      { id: "RAZORPAY_CARD", label: "Credit / Debit Card", icon: CreditCard },
                      { id: "RAZORPAY_NETBANKING", label: "Net Banking", icon: Lock },
                      { id: "PAY_AT_STORE", label: "Pay at Bhayandar Store / Kerbside", icon: Store },
                    ].map((m) => {
                      const Icon = m.icon;
                      return (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => setPaymentMethod(m.id as typeof paymentMethod)}
                          className={`flex items-center gap-3 rounded-xl border p-3.5 text-left text-sm font-medium transition-colors ${
                            paymentMethod === m.id
                              ? "border-[#FF9933] bg-[#FF9933]/10 text-white"
                              : "border-[#292929] bg-[#090909] text-zinc-400"
                          }`}
                        >
                          <Icon className="h-4 w-4 text-[#FF9933]" />
                          <span>{m.label}</span>
                        </button>
                      );
                    })}
                  </div>
                  <textarea
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    rows={2}
                    placeholder="Delivery instructions or GST billing company name (optional)"
                    className="w-full rounded-xl border border-[#292929] bg-[#090909] px-4 py-2.5 text-sm outline-none focus:border-[#FF9933]"
                  />
                </div>
              </div>

              <div className="lg:col-span-5">
                <div className="rounded-2xl border border-[#292929] bg-[#141414] p-6 space-y-4">
                  <h2 className="text-lg font-bold">Order Items ({cartItems.length})</h2>
                  <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
                    {cartItems.map((item) => (
                      <div key={item.id} className="flex justify-between gap-3 text-sm">
                        <span className="text-zinc-300">
                          {item.product.name} × {item.quantity}
                        </span>
                        <span className="font-semibold shrink-0">
                          {formatINR((item.product.discountPrice ?? item.product.price) * item.quantity)}
                        </span>
                      </div>
                    ))}
                  </div>
                  <div className="border-t border-[#292929] pt-4 space-y-2">
                    <div className="flex justify-between text-lg font-bold">
                      <span>Estimated Total</span>
                      <span className="text-[#FFC15E]">{formatINR(cartSubtotal)}</span>
                    </div>
                    <p className="text-xs text-[#FFC15E] bg-[#FF9933]/10 border border-[#FF9933]/30 rounded-xl px-3 py-2">
                      Negotiable · Store discounts, exchange & bank offers can be added at billing.
                    </p>
                  </div>
                  <button
                    type="submit"
                    disabled={submitting || cartItems.length === 0}
                    className="w-full rounded-xl bg-[#FF9933] py-3.5 text-sm font-semibold text-white hover:bg-[#E67E00] disabled:opacity-40"
                  >
                    {submitting ? "Processing Order..." : "Place Order"}
                  </button>
                </div>
              </div>
            </form>
          </>
        )}
      </main>

      <Footer />
    </div>
  );
}
