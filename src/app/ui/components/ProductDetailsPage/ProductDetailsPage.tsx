import React, { useState } from "react";
import { useParams, useLocation, useNavigate, Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  Star, Heart, ShoppingBag, ChevronRight, ChevronDown, ChevronUp,
  Package, Shield, RefreshCw, Truck
} from "lucide-react";
import { RootState } from "../../../redux/store";
import { BeautyProduct } from "../../../types/product";
import { addToCart, openCart } from "../../../redux/slice/cart";
import { mockBeautyProducts } from "../../../mock/mockProducts";
import Footer from "../footer/Footer";
import ProductCard from "../productCard/ProductCard";
import "./ProductDetailsPage.css";

const formatPrice = (price: number) =>
  new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", minimumFractionDigits: 0 }).format(price);

const renderStars = (rating: number, size = 16) =>
  Array(5).fill(0).map((_, i) => (
    <Star
      key={i}
      size={size}
      fill={i < Math.floor(rating) ? "currentColor" : "none"}
      strokeWidth={i < Math.floor(rating) ? 0 : 1.5}
    />
  ));

const ProductDetailsPage: React.FC = () => {
  const { productTitle } = useParams<{ productTitle: string }>();
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const allProducts = useSelector((state: RootState) => state.products.items);
  const storeProducts = allProducts.length > 0 ? allProducts : mockBeautyProducts;

  // Try to get product from router state first, then find by slug
  const passedProduct: BeautyProduct | undefined = (location.state as any)?.product;
  const product: BeautyProduct | undefined =
    passedProduct ||
    storeProducts.find(
      (p) => p.slug === productTitle || p.name.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "") === productTitle
    );

  const [quantity, setQuantity] = useState(1);
  const [wishlisted, setWishlisted] = useState(false);
  const [addedToCart, setAddedToCart] = useState(false);
  const [activeTab, setActiveTab] = useState<"description" | "ingredients" | "howtouse">("description");
  const [accordionOpen, setAccordionOpen] = useState<Record<string, boolean>>({ ingredients: true, howtouse: false });

  if (!product) {
    return (
      <div className="page-wrapper">
        <div className="container empty-state" style={{ paddingTop: 80 }}>
          <div className="empty-state-icon">🔍</div>
          <h2 className="empty-state-title">Product Not Found</h2>
          <p className="empty-state-text">This product may no longer be available.</p>
          <Link to="/shop" className="btn btn-primary" style={{ marginTop: 16 }}>Browse All Products</Link>
        </div>
        <Footer />
      </div>
    );
  }

  const discountPct = product.discountPercentage ||
    (product.discountPrice ? Math.round(((product.price - product.discountPrice) / product.price) * 100) : 0);

  const isOutOfStock = product.stock === 0;
  const isLowStock = product.stock > 0 && product.stock <= 5;

  const relatedProducts = storeProducts
    .filter((p) => p.category === product.category && p.id !== product.id)
    .slice(0, 4);

  const handleAddToCart = () => {
    if (isOutOfStock) return;
    dispatch(addToCart(product, quantity));
    dispatch(openCart());
    setAddedToCart(true);
    setTimeout(() => setAddedToCart(false), 2000);
  };

  const handleBuyNow = () => {
    if (isOutOfStock) return;
    dispatch(addToCart(product, quantity));
    navigate("/checkout");
  };

  return (
    <div className="page-wrapper pdp-wrapper">
      {/* ── Breadcrumb ── */}
      <div className="pdp-breadcrumb">
        <div className="container">
          <nav className="breadcrumb-nav">
            <Link to="/">Home</Link>
            <ChevronRight size={14} />
            <Link to="/shop">Shop</Link>
            <ChevronRight size={14} />
            <Link to={`/shop?category=${product.category}`}>{product.category}</Link>
            <ChevronRight size={14} />
            <span className="breadcrumb-current">{product.name}</span>
          </nav>
        </div>
      </div>

      {/* ── Product Section ── */}
      <section className="pdp-section">
        <div className="container pdp-grid">
          {/* ── Image Column ── */}
          <div className="pdp-images">
            <div className="pdp-main-image-wrap">
              <img
                src={product.image}
                alt={product.name}
                className="pdp-main-image"
                onError={(e) => {
                  (e.target as HTMLImageElement).src =
                    "https://images.unsplash.com/photo-1556228578-8c89e6adf883?w=600&auto=format&fit=crop";
                }}
              />
              {/* Badges */}
              <div className="pdp-badges">
                {product.isNew && <span className="badge badge-new">New</span>}
                {discountPct > 0 && <span className="badge badge-sale">-{discountPct}%</span>}
                {isLowStock && <span className="badge badge-low-stock">Only {product.stock} left!</span>}
                {isOutOfStock && <span className="badge badge-out-of-stock">Out of Stock</span>}
              </div>

              {/* Wishlist */}
              <button
                className={`pdp-wishlist-btn ${wishlisted ? "pdp-wishlist-btn--active" : ""}`}
                onClick={() => setWishlisted(!wishlisted)}
                aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
              >
                <Heart size={20} fill={wishlisted ? "currentColor" : "none"} />
              </button>
            </div>
          </div>

          {/* ── Info Column ── */}
          <div className="pdp-info">
            <p className="pdp-category">{product.category}</p>
            <h1 className="pdp-name">{product.name}</h1>

            {/* Rating */}
            <div className="pdp-rating">
              <div className="pdp-stars">{renderStars(product.rating)}</div>
              <span className="pdp-rating-score">{product.rating}</span>
              <span className="pdp-rating-count">({product.reviewCount} reviews)</span>
            </div>

            {/* Pricing */}
            <div className="pdp-pricing">
              {product.discountPrice ? (
                <>
                  <span className="pdp-price-now">{formatPrice(product.discountPrice)}</span>
                  <span className="pdp-price-was">{formatPrice(product.price)}</span>
                  <span className="pdp-discount-badge">Save {discountPct}%</span>
                </>
              ) : (
                <span className="pdp-price-now">{formatPrice(product.price)}</span>
              )}
            </div>

            {/* Short Description */}
            <p className="pdp-description">{product.description}</p>

            <div className="pdp-divider" />

            {/* Quantity + Actions */}
            <div className="pdp-actions">
              <div className="pdp-qty-label">Quantity</div>
              <div className="pdp-actions-row">
                <div className="pdp-qty-stepper">
                  <button
                    className="pdp-qty-btn"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    disabled={quantity <= 1}
                  >−</button>
                  <span className="pdp-qty-value">{quantity}</span>
                  <button
                    className="pdp-qty-btn"
                    onClick={() => setQuantity((q) => Math.min(product.stock || 99, q + 1))}
                    disabled={isOutOfStock}
                  >+</button>
                </div>

                <button
                  className={`btn btn-primary pdp-add-btn ${addedToCart ? "pdp-add-btn--added" : ""}`}
                  onClick={handleAddToCart}
                  disabled={isOutOfStock}
                  id="pdp-add-to-cart"
                >
                  <ShoppingBag size={18} />
                  {addedToCart ? "Added to Bag ✓" : isOutOfStock ? "Out of Stock" : "Add to Bag"}
                </button>

                <button
                  className="btn btn-secondary pdp-buy-btn"
                  onClick={handleBuyNow}
                  disabled={isOutOfStock}
                  id="pdp-buy-now"
                >
                  Buy Now
                </button>
              </div>
            </div>

            {/* Reassurances */}
            <div className="pdp-reassurances">
              <div className="pdp-reassurance">
                <Truck size={16} /> <span>Free shipping over ₦50,000</span>
              </div>
              <div className="pdp-reassurance">
                <Shield size={16} /> <span>100% authentic guarantee</span>
              </div>
              <div className="pdp-reassurance">
                <RefreshCw size={16} /> <span>30-day hassle-free returns</span>
              </div>
              <div className="pdp-reassurance">
                <Package size={16} /> <span>Secure & discreet packaging</span>
              </div>
            </div>

            <div className="pdp-divider" />

            {/* Accordions */}
            {product.ingredients && product.ingredients.length > 0 && (
              <div className="pdp-accordion">
                <button
                  className="pdp-accordion-header"
                  onClick={() => setAccordionOpen((s) => ({ ...s, ingredients: !s.ingredients }))}
                >
                  <span>Ingredients</span>
                  {accordionOpen.ingredients ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                </button>
                {accordionOpen.ingredients && (
                  <div className="pdp-accordion-body">
                    <ul className="pdp-ingredients-list">
                      {product.ingredients.map((ing, i) => (
                        <li key={i} className="pdp-ingredient">✦ {ing}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}

            {product.howToUse && (
              <div className="pdp-accordion">
                <button
                  className="pdp-accordion-header"
                  onClick={() => setAccordionOpen((s) => ({ ...s, howtouse: !s.howtouse }))}
                >
                  <span>How to Use</span>
                  {accordionOpen.howtouse ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                </button>
                {accordionOpen.howtouse && (
                  <div className="pdp-accordion-body">
                    <p className="pdp-howtouse-text">{product.howToUse}</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ── Related Products ── */}
      {relatedProducts.length > 0 && (
        <section className="section pdp-related">
          <div className="container">
            <div className="section-header">
              <span className="section-label">You May Also Love</span>
              <h2 className="section-title">Related Products</h2>
            </div>
            <div className="pdp-related-grid">
              {relatedProducts.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </div>
        </section>
      )}

      <Footer />
    </div>
  );
};

export default ProductDetailsPage;
