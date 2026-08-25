import { useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { Link } from "react-router-dom";
import type { RootState } from "../../../redux/store";
import { clearCart } from "../../../redux/slice/cart";
import { addOrder } from "../../../redux/slice/paidOrders";
import { addNotification } from "../../../redux/slice/notification";
import { authService } from "../../../redux/configuration/auth.service";
import {
  ChevronRight,
  ShoppingBag,
  MapPin,
  CreditCard,
  CheckCircle,
  ArrowLeft,
  Lock,
} from "lucide-react";
import toast, { Toaster } from "react-hot-toast";
import PayStackPop from "@paystack/inline-js";
import "./checkout.css";

type Step = 1 | 2 | 3 | 4;

interface ShippingForm {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  country: string;
}

const INITIAL_SHIPPING: ShippingForm = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  address: "",
  city: "",
  state: "",
  country: "Nigeria",
};

const formatPrice = (n: number) =>
  new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    minimumFractionDigits: 0,
  }).format(n);

const STEP_LABELS = ["Shipping", "Review", "Payment", "Confirmation"];

const Checkout = () => {
  const dispatch = useDispatch();

  const { items } = useSelector((state: RootState) => state.cart);
  const user = useSelector((state: RootState) => state.user);

  const [step, setStep] = useState<Step>(1);
  const [shipping, setShipping] = useState<ShippingForm>({
    ...INITIAL_SHIPPING,
    firstName: user.primaryInformation?.firstName || "",
    lastName: user.primaryInformation?.lastName || "",
    email: user.primaryInformation?.email || "",
    phone: user.primaryInformation?.phone || "",
  });
  const [errors, setErrors] = useState<Partial<ShippingForm>>({});
  const [placedOrderId, setPlacedOrderId] = useState("");

  /* ── Pricing ── */
  const subtotal = items.reduce((sum, item) => {
    const price = item.product.discountPrice || item.product.price;
    return sum + price * item.quantity;
  }, 0);
  const shippingCost = subtotal >= 50000 ? 0 : 3500;
  const total = subtotal + shippingCost;

  /* ── Validation ── */
  const validate = (): boolean => {
    const e: Partial<ShippingForm> = {};
    if (!shipping.firstName.trim()) e.firstName = "Required";
    if (!shipping.lastName.trim()) e.lastName = "Required";
    if (!shipping.email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/))
      e.email = "Valid email required";
    if (!shipping.phone.trim() || shipping.phone.length < 10)
      e.phone = "Valid phone required";
    if (!shipping.address.trim()) e.address = "Required";
    if (!shipping.city.trim()) e.city = "Required";
    if (!shipping.state.trim()) e.state = "Required";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    const { name, value } = e.target;
    setShipping((prev) => ({ ...prev, [name]: value }));
    if (errors[name as keyof ShippingForm]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  /* ── Payment via Paystack ── */
  const handlePaystack = () => {
    const popup = new PayStackPop();
    popup.newTransaction({
      key: "pk_test_b4a9cb0217088ea16723cfb29db7333a4cc0aa54",
      email: shipping.email,
      amount: total * 100, // Paystack uses kobo
      currency: "NGN",
      reference: `NRV-${Date.now()}`,
      onSuccess: async (transaction: any) => {
        const orderId = `ORD-${Date.now()}`;
        const order = {
          orderId,
          items: items.map((item) => ({
            id: String(item.product.id),
            name: item.product.name,
            price: item.product.price,
            discountPrice: item.product.discountPrice,
            image: item.product.image,
            quantity: item.quantity,
            total:
              (item.product.discountPrice || item.product.price) *
              item.quantity,
            category: item.product.category,
          })),
          shippingDetails: {
            firstName: shipping.firstName,
            lastName: shipping.lastName,
            email: shipping.email,
            phone: shipping.phone,
            address: shipping.address,
            city: shipping.city,
            state: shipping.state,
            country: shipping.country,
          },
          paymentDetails: {
            amount: String(total),
            reference: transaction.reference,
            transactionDate: new Date().toISOString(),
            email: shipping.email,
          },
          shippingCost,
          subtotal,
          total,
          status: "pending" as const,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };

        // Save to Redux
        dispatch(addOrder({ ...order, id: orderId }));

        // Save to Firestore
        await authService.createOrder(order);

        // Notify
        dispatch(
          addNotification(
            "success",
            "Order Placed!",
            `Your order #${orderId} has been confirmed. We'll notify you when it ships.`,
            { actionUrl: "/order-status", actionText: "Track Order" },
          ),
        );

        dispatch(clearCart());
        setPlacedOrderId(orderId);
        setStep(4);

        toast.success("Payment successful! Order placed", {
          style: { background: "#5A9A6F", color: "#fff" },
          duration: 5000,
        });
      },
      onLoad: () => {},
      onCancel: () => {
        toast.error("Payment cancelled.", {
          style: { background: "#C9546A", color: "#fff" },
        });
      },
    });
  };

  if (items.length === 0 && step !== 4) {
    return (
      <div className="page-wrapper checkout-page">
        <div className="container empty-state" style={{ paddingTop: 80 }}>
          <div className="empty-state-icon">
            <ShoppingBag size={40} />
          </div>
          <h2 className="empty-state-title">Your bag is empty</h2>
          <p className="empty-state-text">
            Add some products before checking out.
          </p>
          <Link
            to="/shop"
            className="btn btn-primary"
            style={{ marginTop: 16 }}
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="page-wrapper checkout-page">
      <Toaster position="top-center" />

      <div className="container checkout-container">
        {/* ── Header ── */}
        <div className="checkout-header">
          <Link to="/shop" className="checkout-back">
            <ArrowLeft size={18} /> Continue Shopping
          </Link>
          <h1 className="checkout-title">Checkout</h1>
          <div className="checkout-secure">
            <Lock size={14} /> Secure Checkout
          </div>
        </div>

        {/* ── Step Indicator ── */}
        <div className="checkout-steps">
          {STEP_LABELS.map((label, i) => {
            const s = (i + 1) as Step;
            return (
              <div
                key={label}
                className={`checkout-step ${step >= s ? "checkout-step--done" : ""} ${step === s ? "checkout-step--active" : ""}`}
              >
                <div className="checkout-step-circle">{step > s ? "✓" : s}</div>
                <span className="checkout-step-label">{label}</span>
                {i < STEP_LABELS.length - 1 && (
                  <div className="checkout-step-line" />
                )}
              </div>
            );
          })}
        </div>

        <div className="checkout-body">
          {/* ── LEFT: Step Content ── */}
          <div className="checkout-left">
            {/* STEP 1 — Shipping */}
            {step === 1 && (
              <div className="checkout-card animate-fade-in">
                <div className="checkout-card-header">
                  <MapPin size={20} className="checkout-card-icon" />
                  <h2>Shipping Details</h2>
                </div>
                <div className="checkout-form">
                  <div className="checkout-form-row">
                    <div className="form-group">
                      <label className="form-label">First Name *</label>
                      <input
                        name="firstName"
                        value={shipping.firstName}
                        onChange={handleChange}
                        className={`form-input ${errors.firstName ? "form-input--error" : ""}`}
                        placeholder="Ada"
                      />
                      {errors.firstName && (
                        <span className="form-error">{errors.firstName}</span>
                      )}
                    </div>
                    <div className="form-group">
                      <label className="form-label">Last Name *</label>
                      <input
                        name="lastName"
                        value={shipping.lastName}
                        onChange={handleChange}
                        className={`form-input ${errors.lastName ? "form-input--error" : ""}`}
                        placeholder="Okonkwo"
                      />
                      {errors.lastName && (
                        <span className="form-error">{errors.lastName}</span>
                      )}
                    </div>
                  </div>
                  <div className="checkout-form-row">
                    <div className="form-group">
                      <label className="form-label">Email Address *</label>
                      <input
                        name="email"
                        type="email"
                        value={shipping.email}
                        onChange={handleChange}
                        className={`form-input ${errors.email ? "form-input--error" : ""}`}
                        placeholder="ada@email.com"
                      />
                      {errors.email && (
                        <span className="form-error">{errors.email}</span>
                      )}
                    </div>
                    <div className="form-group">
                      <label className="form-label">Phone Number *</label>
                      <input
                        name="phone"
                        type="tel"
                        value={shipping.phone}
                        onChange={handleChange}
                        className={`form-input ${errors.phone ? "form-input--error" : ""}`}
                        placeholder="08012345678"
                      />
                      {errors.phone && (
                        <span className="form-error">{errors.phone}</span>
                      )}
                    </div>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Delivery Address *</label>
                    <input
                      name="address"
                      value={shipping.address}
                      onChange={handleChange}
                      className={`form-input ${errors.address ? "form-input--error" : ""}`}
                      placeholder="123 Victoria Island, Lagos"
                    />
                    {errors.address && (
                      <span className="form-error">{errors.address}</span>
                    )}
                  </div>
                  <div className="checkout-form-row">
                    <div className="form-group">
                      <label className="form-label">City *</label>
                      <input
                        name="city"
                        value={shipping.city}
                        onChange={handleChange}
                        className={`form-input ${errors.city ? "form-input--error" : ""}`}
                        placeholder="Lagos"
                      />
                      {errors.city && (
                        <span className="form-error">{errors.city}</span>
                      )}
                    </div>
                    <div className="form-group">
                      <label className="form-label">State *</label>
                      <input
                        name="state"
                        value={shipping.state}
                        onChange={handleChange}
                        className={`form-input ${errors.state ? "form-input--error" : ""}`}
                        placeholder="Lagos State"
                      />
                      {errors.state && (
                        <span className="form-error">{errors.state}</span>
                      )}
                    </div>
                    <div className="form-group">
                      <label className="form-label">Country</label>
                      <select
                        name="country"
                        value={shipping.country}
                        onChange={handleChange}
                        className="form-input form-select"
                      >
                        <option value="Nigeria">Nigeria</option>
                        <option value="Ghana">Ghana</option>
                        <option value="Kenya">Kenya</option>
                      </select>
                    </div>
                  </div>
                  <button
                    className="btn btn-primary checkout-next-btn"
                    onClick={() => {
                      if (validate()) setStep(2);
                    }}
                  >
                    Continue to Review <ChevronRight size={18} />
                  </button>
                </div>
              </div>
            )}

            {/* STEP 2 — Review */}
            {step === 2 && (
              <div className="checkout-card animate-fade-in">
                <div className="checkout-card-header">
                  <ShoppingBag size={20} className="checkout-card-icon" />
                  <h2>Review Your Order</h2>
                </div>
                <div className="review-shipping-block">
                  <div className="review-shipping-info">
                    <MapPin size={16} className="review-icon" />
                    <div>
                      <p className="review-shipping-name">
                        {shipping.firstName} {shipping.lastName}
                      </p>
                      <p className="review-shipping-addr">
                        {shipping.address}, {shipping.city}, {shipping.state},{" "}
                        {shipping.country}
                      </p>
                      <p className="review-shipping-contact">
                        {shipping.phone} · {shipping.email}
                      </p>
                    </div>
                  </div>
                  <button
                    className="review-edit-btn"
                    onClick={() => setStep(1)}
                  >
                    Edit
                  </button>
                </div>
                <div className="review-items">
                  {items.map((item) => {
                    const price =
                      item.product.discountPrice || item.product.price;
                    return (
                      <div key={item.product.id} className="review-item">
                        <img
                          src={item.product.image}
                          alt={item.product.name}
                          className="review-item-img"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src =
                              "https://via.placeholder.com/60";
                          }}
                        />
                        <div className="review-item-info">
                          <p className="review-item-name">
                            {item.product.name}
                          </p>
                          <p className="review-item-qty">
                            Qty: {item.quantity}
                          </p>
                        </div>
                        <span className="review-item-price">
                          {formatPrice(price * item.quantity)}
                        </span>
                      </div>
                    );
                  })}
                </div>
                <button
                  className="btn btn-primary checkout-next-btn"
                  onClick={() => setStep(3)}
                >
                  Proceed to Payment <ChevronRight size={18} />
                </button>
              </div>
            )}

            {/* STEP 3 — Payment */}
            {step === 3 && (
              <div className="checkout-card animate-fade-in">
                <div className="checkout-card-header">
                  <CreditCard size={20} className="checkout-card-icon" />
                  <h2>Secure Payment</h2>
                </div>
                <div className="payment-info-block">
                  <p className="payment-info-text">
                    You will be securely redirected to Paystack to complete your
                    payment of <strong>{formatPrice(total)}</strong>.
                  </p>
                  <div className="payment-methods">
                    <span className="payment-method-badge">💳 Card</span>
                    <span className="payment-method-badge">
                      🏦 Bank Transfer
                    </span>
                    <span className="payment-method-badge">📱 USSD</span>
                  </div>
                </div>
                <div className="checkout-secure-notice">
                  <Lock size={14} />
                  <span>
                    Your payment is encrypted and 100% secure via Paystack
                  </span>
                </div>
                <button
                  className="btn btn-primary checkout-next-btn checkout-pay-btn"
                  onClick={handlePaystack}
                  id="checkout-pay-btn"
                >
                  <Lock size={18} />
                  Pay {formatPrice(total)} Now
                </button>
                <button
                  className="checkout-back-btn"
                  onClick={() => setStep(2)}
                >
                  ← Back to Review
                </button>
              </div>
            )}

            {/* STEP 4 — Confirmation */}
            {step === 4 && (
              <div className="checkout-card checkout-confirmation animate-scale-in">
                <div className="confirmation-icon">
                  <CheckCircle size={56} strokeWidth={1.5} />
                </div>
                <h2 className="confirmation-title">Order Confirmed!</h2>
                <p className="confirmation-subtitle">
                  Thank you for your order. We're preparing your beauty goodies!
                </p>
                {placedOrderId && (
                  <div className="confirmation-order-id">
                    Order ID: <strong>{placedOrderId}</strong>
                  </div>
                )}
                <p className="confirmation-delivery">
                  Estimated delivery: <strong>3–5 business days</strong>
                </p>
                <div className="confirmation-actions">
                  <Link to="/order-status" className="btn btn-primary">
                    Track My Order
                  </Link>
                  <Link to="/shop" className="btn btn-secondary">
                    Continue Shopping
                  </Link>
                </div>
              </div>
            )}
          </div>

          {/* ── RIGHT: Order Summary ── */}
          {step !== 4 && (
            <div className="checkout-summary">
              <div className="summary-card">
                <h3 className="summary-title">Order Summary</h3>
                <div className="summary-items">
                  {items.map((item) => {
                    const price =
                      item.product.discountPrice || item.product.price;
                    return (
                      <div key={item.product.id} className="summary-item">
                        <div className="summary-item-img-wrap">
                          <img
                            src={item.product.image}
                            alt={item.product.name}
                            className="summary-item-img"
                            onError={(e) => {
                              (e.target as HTMLImageElement).src =
                                "https://via.placeholder.com/48";
                            }}
                          />
                          <span className="summary-item-qty">
                            {item.quantity}
                          </span>
                        </div>
                        <span className="summary-item-name">
                          {item.product.name}
                        </span>
                        <span className="summary-item-price">
                          {formatPrice(price * item.quantity)}
                        </span>
                      </div>
                    );
                  })}
                </div>
                <div className="summary-totals">
                  <div className="summary-row">
                    <span>Subtotal</span>
                    <span>{formatPrice(subtotal)}</span>
                  </div>
                  <div className="summary-row">
                    <span>Shipping</span>
                    <span className={shippingCost === 0 ? "summary-free" : ""}>
                      {shippingCost === 0 ? "FREE" : formatPrice(shippingCost)}
                    </span>
                  </div>
                  <div className="summary-row summary-row--total">
                    <span>Total</span>
                    <span>{formatPrice(total)}</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Checkout;
