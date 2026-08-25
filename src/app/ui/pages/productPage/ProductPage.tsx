import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { RootState } from "../../../redux/store";
import { CATEGORY_LABELS, BeautyCategory } from "../../../types/product";
import ProductCard from "../../components/productCard/ProductCard";
import Footer from "../../components/footer/Footer";
import {
  Star,
  ArrowRight,
  Sparkles,
  Shield,
  Truck,
  RefreshCw,
  Brush,
  Scissors,
  Droplets,
  Heart,
  Wand2,
} from "lucide-react";
import "./ProductPage.css";

const CATEGORY_LIST: BeautyCategory[] = [
  "skincare",
  "cosmetics",
  "haircare",
  "fragrances",
  "bodycare",
  "tools",
];

const PROMISES = [
  {
    icon: <Shield size={28} />,
    title: "100% Authentic",
    text: "Every product is carefully sourced and certified",
  },
  {
    icon: <Truck size={28} />,
    title: "Free Delivery",
    text: "On all orders over ₦50,000 nationwide",
  },
  {
    icon: <RefreshCw size={28} />,
    title: "Easy Returns",
    text: "Hassle-free 30-day return policy",
  },
  {
    icon: <Sparkles size={28} />,
    title: "Expert Curation",
    text: "Beauty experts select only the finest products",
  },
];

const TESTIMONIALS = [
  {
    id: 1,
    name: "Adaeze O.",
    location: "Lagos",
    rating: 5,
    text: "The Rose Facial Serum completely transformed my skin. I get compliments every single day. Pecky Beauty is my go-to!",
    product: "Hydrating Rose Facial Serum",
  },
  {
    id: 2,
    name: "Chiamaka N.",
    location: "Abuja",
    rating: 5,
    text: "Finally found a lipstick that lasts all day without drying out my lips. The velvet formula is absolutely divine.",
    product: "Velvet Matte Liquid Lipstick",
  },
  {
    id: 3,
    name: "Funmi A.",
    location: "Port Harcourt",
    rating: 5,
    text: "The argan hair oil is liquid gold. My natural hair has never been softer or shinier. Will repurchase forever!",
    product: "Organic Argan Hair Oil",
  },
];

const formatPrice = (price: number) =>
  new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    minimumFractionDigits: 0,
  }).format(price);

const ProductPage: React.FC = () => {
  const allProducts = useSelector((state: RootState) => state.products.items);
  const [activeCategory, setActiveCategory] = useState<BeautyCategory | "all">(
    "all",
  );

  const featuredProducts = allProducts.filter((p) => p.isFeatured).slice(0, 8);
  const newArrivals = allProducts.filter((p) => p.isNew).slice(0, 4);

  const filteredFeatured =
    activeCategory === "all"
      ? featuredProducts
      : featuredProducts.filter((p) => p.category === activeCategory);

  return (
    <div className="page-wrapper home-page">
      {/* ── HERO ── */}
      <section className="hero-section">
        <div className="hero-bg">
          <img
            src="https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=1600&auto=format&fit=crop&q=80"
            alt="Luxury beauty products"
            className="hero-bg-img"
          />
          <div className="hero-bg-overlay" />
        </div>

        <div className="hero-content container">
          <div className="hero-text animate-fade-in">
            <span className="section-label">Luxury Beauty Redefined</span>
            <h1 className="hero-headline">
              Your Ritual,
              <br />
              <em>Your Glow.</em>
            </h1>
            <p className="hero-subtitle">
              Discover premium skincare, cosmetics, and fragrances curated for
              the modern woman.
            </p>
            <div className="hero-ctas">
              <Link to="/shop" className="btn btn-primary btn-lg">
                Shop Collection
              </Link>
              <Link
                to="/shop?category=skincare"
                className="btn btn-ghost btn-lg hero-ghost-btn"
              >
                Explore Skincare
              </Link>
            </div>

            <div className="hero-social-proof">
              <div className="hero-avatars">
                {["A", "F", "C", "I"].map((init, i) => (
                  <span
                    key={i}
                    className="hero-avatar"
                    style={{
                      background: ["#C9748A", "#C9A96E", "#8B6E7F", "#5A9A6F"][
                        i
                      ],
                    }}
                  >
                    {init}
                  </span>
                ))}
              </div>
              <p>
                <strong>4,800+</strong> happy customers this month ⭐
              </p>
            </div>
          </div>

          {/* Hero Product Card */}
          <div className="hero-product-card animate-fade-right">
            {allProducts[0] && (
              <Link
                to={`/shop/${allProducts[0].slug}`}
                state={{ product: allProducts[0] }}
                className="hero-product-link"
              >
                <img
                  src={allProducts[0].image}
                  alt={allProducts[0].name}
                  className="hero-product-img"
                />
                <div className="hero-product-info">
                  <span className="badge badge-new">Bestseller</span>
                  <h4 className="hero-product-name">{allProducts[0].name}</h4>
                  <div className="hero-product-pricing">
                    <span>
                      {formatPrice(
                        allProducts[0].discountPrice || allProducts[0].price,
                      )}
                    </span>
                    {allProducts[0].discountPrice && (
                      <span className="hero-product-was">
                        {formatPrice(allProducts[0].price)}
                      </span>
                    )}
                  </div>
                </div>
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* ── CATEGORIES ── */}
      <section className="section section-sm categories-section">
        <div className="container">
          <div className="section-header">
            <span className="section-label">Browse by Category</span>
            <h2 className="section-title">Find Your Perfect Match</h2>
          </div>

          <div className="categories-grid">
            {CATEGORY_LIST.map((cat) => {
              const count = allProducts.filter(
                (p) => p.category === cat,
              ).length;
              return (
                <Link
                  key={cat}
                  to={`/shop?category=${cat}`}
                  className="category-card"
                >
                  <span className="category-icon">
                    {cat === "skincare" && <Sparkles size={24} />}
                    {cat === "cosmetics" && <Brush size={24} />}
                    {cat === "haircare" && <Scissors size={24} />}
                    {cat === "fragrances" && <Droplets size={24} />}
                    {cat === "bodycare" && <Heart size={24} />}
                    {cat === "tools" && <Wand2 size={24} />}
                  </span>
                  <h4 className="category-name">{CATEGORY_LABELS[cat]}</h4>
                  <p className="category-count">{count} products</p>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── FEATURED PRODUCTS ── */}
      <section className="section featured-section">
        <div className="container">
          <div className="section-header">
            <span className="section-label">Handpicked for You</span>
            <h2 className="section-title">Featured Favourites</h2>
            <p className="section-subtitle">
              Our beauty experts' top picks — loved by thousands of customers.
            </p>
          </div>

          {/* Category Filter Pills */}
          <div className="filter-pills">
            <button
              className={`filter-pill ${activeCategory === "all" ? "filter-pill--active" : ""}`}
              onClick={() => setActiveCategory("all")}
            >
              All
            </button>
            {CATEGORY_LIST.map((cat) => (
              <button
                key={cat}
                className={`filter-pill ${activeCategory === cat ? "filter-pill--active" : ""}`}
                onClick={() => setActiveCategory(cat)}
              >
                {cat === "skincare" && <Sparkles size={16} />}
                {cat === "cosmetics" && <Brush size={16} />}
                {cat === "haircare" && <Scissors size={16} />}
                {cat === "fragrances" && <Droplets size={16} />}
                {cat === "bodycare" && <Heart size={16} />}
                {cat === "tools" && <Wand2 size={16} />} {CATEGORY_LABELS[cat]}
              </button>
            ))}
          </div>

          {filteredFeatured.length > 0 ? (
            <>
              <div className="product-grid">
                {filteredFeatured.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
              <div className="view-all-wrap">
                <Link to="/shop" className="btn btn-secondary">
                  View All Products <ArrowRight size={18} />
                </Link>
              </div>
            </>
          ) : (
            <div className="empty-state">
              <p className="empty-state-text">
                No featured products in this category yet.
              </p>
              <button
                className="btn btn-primary"
                onClick={() => setActiveCategory("all")}
              >
                Show All
              </button>
            </div>
          )}
        </div>
      </section>

      {/* ── BRAND STORY BANNER ── */}
      <section className="brand-banner">
        <div className="brand-banner-inner container">
          <div className="brand-banner-text">
            <span className="section-label">Our Philosophy</span>
            <h2 className="brand-banner-title">
              Beauty is a Ritual, Not a Routine
            </h2>
            <p className="brand-banner-subtitle">
              At Pecky Beauty, we believe that caring for yourself is an act of
              love. We partner with trusted suppliers to bring you formulas that
              are clean, effective, and indulgent.
            </p>
            <Link to="/shop" className="btn btn-primary">
              Discover Our Story
            </Link>
          </div>
          <div className="brand-banner-image">
            <img
              src="https://images.unsplash.com/photo-1598440947619-2c35fc9aa908?w=700&auto=format&fit=crop"
              alt="Luxury skincare arrangement"
            />
          </div>
        </div>
      </section>

      {/* ── NEW ARRIVALS ── */}
      {newArrivals.length > 0 && (
        <section className="section new-arrivals-section">
          <div className="container">
            <div className="section-header">
              <span className="section-label">Just Arrived</span>
              <h2 className="section-title">
                New Arrivals{" "}
                <Sparkles
                  size={24}
                  color="#C9748A"
                  style={{ display: "inline", marginLeft: 8 }}
                />
              </h2>
            </div>
            <div className="product-grid product-grid--4">
              {newArrivals.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── BRAND PROMISES ── */}
      <section className="promises-section section-sm">
        <div className="container">
          <div className="promises-grid">
            {PROMISES.map((p, i) => (
              <div key={i} className="promise-card">
                <div className="promise-icon">{p.icon}</div>
                <h4 className="promise-title">{p.title}</h4>
                <p className="promise-text">{p.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── TESTIMONIALS ── */}
      <section className="section testimonials-section">
        <div className="container">
          <div className="section-header">
            <span className="section-label">Real Women, Real Results</span>
            <h2 className="section-title">What Our Customers Say</h2>
          </div>
          <div className="testimonials-grid">
            {TESTIMONIALS.map((t) => (
              <div key={t.id} className="testimonial-card">
                <div className="testimonial-stars">
                  {Array(t.rating)
                    .fill(null)
                    .map((_, i) => (
                      <Star
                        key={i}
                        size={16}
                        fill="currentColor"
                        strokeWidth={0}
                      />
                    ))}
                </div>
                <p className="testimonial-text">"{t.text}"</p>
                <div className="testimonial-footer">
                  <div className="testimonial-avatar">{t.name.charAt(0)}</div>
                  <div>
                    <p className="testimonial-name">{t.name}</p>
                    <p className="testimonial-meta">
                      {t.location} · {t.product}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── NEWSLETTER ── */}
      <section className="newsletter-section">
        <div className="container">
          <div className="newsletter-inner">
            <div className="newsletter-text">
              <span className="section-label">Join the Club</span>
              <h2 className="newsletter-title">Get 10% Off Your First Order</h2>
              <p className="newsletter-subtitle">
                Subscribe for exclusive offers, beauty tips, and early access to
                new launches.
              </p>
            </div>
            <form
              className="newsletter-form"
              onSubmit={(e) => e.preventDefault()}
            >
              <input
                type="email"
                placeholder="Enter your email address"
                className="form-input newsletter-input"
                id="newsletter-email"
              />
              <button type="submit" className="btn btn-primary">
                Subscribe
              </button>
            </form>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default ProductPage;
