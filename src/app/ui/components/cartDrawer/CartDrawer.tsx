import React from "react";
import { useSelector, useDispatch } from "react-redux";
import { RootState } from "../../../redux/store";
import {
  removeFromCart,
  updateQuantity,
  closeCart,
  clearCart,
} from "../../../redux/slice/cart";
import { useNavigate } from "react-router-dom";
import { X, ShoppingBag, Minus, Plus, Trash2 } from "lucide-react";
import { Toaster, toast } from "react-hot-toast";
import styles from "./CartDrawer.module.css";

const formatPrice = (price: number) =>
  new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(price);

const CartDrawer: React.FC = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { items, isOpen } = useSelector((state: RootState) => state.cart);
  const isLoggedIn = useSelector((state: RootState) => state.user.isLoggedIn);

  const subtotal = items.reduce((sum, item) => {
    const price = item.product.discountPrice || item.product.price;
    return sum + price * item.quantity;
  }, 0);

  const shipping = subtotal > 50000 ? 0 : 3500;
  const total = subtotal + shipping;

  const handleCheckout = () => {
    if (!isLoggedIn) {
      toast.error("Please sign in to checkout.", {
        style: { background: "#C9546A", color: "#fff" },
      });
      dispatch(closeCart());
      navigate("/login");
      return;
    }
    dispatch(closeCart());
    navigate("/checkout");
  };

  if (!isOpen) return <Toaster position="top-center" />;

  return (
    <>
      <Toaster position="top-center" />

      {/* Overlay */}
      <div className={styles.overlay} onClick={() => dispatch(closeCart())} />

      {/* Drawer */}
      <div className={styles.drawer}>
        {/* Header */}
        <div className={styles.header}>
          <div className={styles.headerLeft}>
            <ShoppingBag size={20} className={styles.headerIcon} />
            <h2 className={styles.headerTitle}>Your Bag</h2>
            {items.length > 0 && (
              <span className={styles.itemCount}>{items.length} {items.length === 1 ? "item" : "items"}</span>
            )}
          </div>
          <button
            className={styles.closeBtn}
            onClick={() => dispatch(closeCart())}
            aria-label="Close cart"
          >
            <X size={20} />
          </button>
        </div>

        {/* Body */}
        <div className={styles.body}>
          {items.length === 0 ? (
            <div className={styles.emptyState}>
              <div className={styles.emptyIcon}>🛍️</div>
              <h3 className={styles.emptyTitle}>Your bag is empty</h3>
              <p className={styles.emptyText}>
                Discover our luxury beauty collection and add your favourites.
              </p>
              <button
                className={`btn btn-primary ${styles.shopBtn}`}
                onClick={() => { dispatch(closeCart()); navigate("/shop"); }}
              >
                Shop Now
              </button>
            </div>
          ) : (
            <>
              {/* Product List */}
              <ul className={styles.itemList}>
                {items.map((item) => {
                  const price = item.product.discountPrice || item.product.price;
                  return (
                    <li key={item.product.id} className={styles.item}>
                      {/* Product Image */}
                      <div className={styles.imageWrap}>
                        <img
                          src={item.product.image}
                          alt={item.product.name}
                          className={styles.itemImage}
                          onError={(e) => {
                            (e.target as HTMLImageElement).src = "https://via.placeholder.com/80x80?text=Image";
                          }}
                        />
                      </div>

                      {/* Details */}
                      <div className={styles.itemDetails}>
                        <div className={styles.itemTop}>
                          <div>
                            <p className={styles.itemCategory}>{item.product.category}</p>
                            <h4 className={styles.itemName}>{item.product.name}</h4>
                          </div>
                          <button
                            className={styles.removeBtn}
                            onClick={() => dispatch(removeFromCart(String(item.product.id)))}
                            aria-label="Remove item"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>

                        <div className={styles.itemBottom}>
                          {/* Quantity Stepper */}
                          <div className={styles.stepper}>
                            <button
                              className={styles.stepperBtn}
                              onClick={() =>
                                item.quantity > 1
                                  ? dispatch(updateQuantity({ id: String(item.product.id), quantity: item.quantity - 1 }))
                                  : dispatch(removeFromCart(String(item.product.id)))
                              }
                              aria-label="Decrease quantity"
                            >
                              <Minus size={14} />
                            </button>
                            <span className={styles.stepperQty}>{item.quantity}</span>
                            <button
                              className={styles.stepperBtn}
                              onClick={() =>
                                dispatch(updateQuantity({ id: String(item.product.id), quantity: item.quantity + 1 }))
                              }
                              aria-label="Increase quantity"
                            >
                              <Plus size={14} />
                            </button>
                          </div>

                          {/* Price */}
                          <div className={styles.itemPrice}>
                            <span className={styles.priceNow}>{formatPrice(price * item.quantity)}</span>
                            {item.product.discountPrice && (
                              <span className={styles.priceWas}>{formatPrice(item.product.price * item.quantity)}</span>
                            )}
                          </div>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>

              {/* Free Shipping Banner */}
              {subtotal < 50000 && (
                <div className={styles.shippingBanner}>
                  <span>🚚</span>
                  <span>
                    Add <strong>{formatPrice(50000 - subtotal)}</strong> more for <strong>free shipping</strong>!
                  </span>
                </div>
              )}
            </>
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className={styles.footer}>
            <div className={styles.totals}>
              <div className={styles.totalRow}>
                <span>Subtotal</span>
                <span>{formatPrice(subtotal)}</span>
              </div>
              <div className={styles.totalRow}>
                <span>Shipping</span>
                <span className={shipping === 0 ? styles.freeShipping : ""}>
                  {shipping === 0 ? "FREE" : formatPrice(shipping)}
                </span>
              </div>
              <div className={`${styles.totalRow} ${styles.totalRowBold}`}>
                <span>Total</span>
                <span>{formatPrice(total)}</span>
              </div>
            </div>

            <button className={`btn btn-primary ${styles.checkoutBtn}`} onClick={handleCheckout}>
              Proceed to Checkout
            </button>

            <button
              className={styles.clearBtn}
              onClick={() => dispatch(clearCart())}
            >
              Clear bag
            </button>
          </div>
        )}
      </div>
    </>
  );
};

export default CartDrawer;
