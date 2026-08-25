import React, { useState, useEffect, useCallback } from "react";
import { useSelector } from "react-redux";
import { useSearchParams } from "react-router-dom";
import { Search, SlidersHorizontal, ChevronDown, Sparkles, Brush, Scissors, Droplets, Heart, Wand2, X, ChevronUp } from "lucide-react";
import { RootState } from "../../../redux/store";
import { BeautyCategory, CATEGORY_LABELS } from "../../../types/product";
import ProductCard from "../../components/productCard/ProductCard";
import Footer from "../../components/footer/Footer";
import "./ProductPage.css";
import "./ShopPage.css";

const CATEGORIES: BeautyCategory[] = ["skincare", "cosmetics", "haircare", "fragrances", "bodycare", "tools"];
const SORT_OPTIONS = [
  { value: "featured", label: "Featured" },
  { value: "newest", label: "New Arrivals" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
  { value: "rating", label: "Top Rated" },
];

const PRICE_RANGES = [
  { label: "All Prices", min: 0, max: Infinity },
  { label: "Under ₦5,000", min: 0, max: 5000 },
  { label: "₦5,000 – ₦15,000", min: 5000, max: 15000 },
  { label: "₦15,000 – ₦30,000", min: 15000, max: 30000 },
  { label: "₦30,000 – ₦60,000", min: 30000, max: 60000 },
  { label: "Over ₦60,000", min: 60000, max: Infinity },
];

const SkeletonCard = () => (
  <div className="skeleton-card">
    <div className="skeleton" style={{ paddingTop: "110%", borderRadius: "12px" }} />
    <div style={{ padding: "16px", display: "flex", flexDirection: "column", gap: 8 }}>
      <div className="skeleton" style={{ height: 12, width: "40%", borderRadius: 6 }} />
      <div className="skeleton" style={{ height: 16, width: "85%", borderRadius: 6 }} />
      <div className="skeleton" style={{ height: 14, width: "55%", borderRadius: 6 }} />
    </div>
  </div>
);

const ProductPageAlt: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const allProducts = useSelector((state: RootState) => state.products.items);
  const loading = useSelector((state: RootState) => state.products.loading);

  const [searchQuery, setSearchQuery] = useState(searchParams.get("search") || "");
  const [activeCategory, setActiveCategory] = useState<BeautyCategory | "">(
    (searchParams.get("category") as BeautyCategory) || ""
  );
  const [sortBy, setSortBy] = useState("featured");
  const [priceRange, setPriceRange] = useState(PRICE_RANGES[0]);
  const [minRating, setMinRating] = useState(0);
  const [showFilters, setShowFilters] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [filtersOpen, setFiltersOpen] = useState({ category: true, price: true, rating: true });
  const PRODUCTS_PER_PAGE = 12;

  // Sync URL params → state
  useEffect(() => {
    const cat = searchParams.get("category") as BeautyCategory;
    const search = searchParams.get("search") || "";
    if (cat) setActiveCategory(cat);
    if (search) setSearchQuery(search);
  }, [searchParams]);

  /* ── Filter & Sort ── */
  const filteredProducts = useCallback(() => {
    let result = [...allProducts];

    if (activeCategory) {
      result = result.filter((p) => p.category === activeCategory);
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.description?.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.ingredients?.some((i) => i.toLowerCase().includes(q))
      );
    }

    result = result.filter(
      (p) => (p.discountPrice || p.price) >= priceRange.min && (p.discountPrice || p.price) <= priceRange.max
    );

    if (minRating > 0) {
      result = result.filter((p) => p.rating >= minRating);
    }

    switch (sortBy) {
      case "newest":
        result.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        break;
      case "price-asc":
        result.sort((a, b) => (a.discountPrice || a.price) - (b.discountPrice || b.price));
        break;
      case "price-desc":
        result.sort((a, b) => (b.discountPrice || b.price) - (a.discountPrice || a.price));
        break;
      case "rating":
        result.sort((a, b) => b.rating - a.rating);
        break;
      default:
        result.sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured));
    }

    return result;
  }, [allProducts, activeCategory, searchQuery, priceRange, minRating, sortBy]);

  const results = filteredProducts();
  const totalPages = Math.ceil(results.length / PRODUCTS_PER_PAGE);
  const paginated = results.slice((currentPage - 1) * PRODUCTS_PER_PAGE, currentPage * PRODUCTS_PER_PAGE);

  const handleCategoryChange = (cat: BeautyCategory | "") => {
    setActiveCategory(cat);
    setCurrentPage(1);
    const params: Record<string, string> = {};
    if (cat) params.category = cat;
    if (searchQuery) params.search = searchQuery;
    setSearchParams(params);
  };

  const clearAllFilters = () => {
    setActiveCategory("");
    setPriceRange(PRICE_RANGES[0]);
    setMinRating(0);
    setSearchQuery("");
    setSortBy("featured");
    setCurrentPage(1);
    setSearchParams({});
  };

  const hasActiveFilters = activeCategory || searchQuery || priceRange.min > 0 || minRating > 0;

  const toggleFilter = (key: "category" | "price" | "rating") => {
    setFiltersOpen((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="page-wrapper shop-page">
      {/* ── Page Header ── */}
      <div className="shop-header">
        <div className="container">
          <span className="section-label">Our Collection</span>
          <h1 className="shop-title">
            {activeCategory ? CATEGORY_LABELS[activeCategory] : "All Beauty Products"}
          </h1>
          <p className="shop-subtitle">
            {results.length} {results.length === 1 ? "product" : "products"} {activeCategory ? `in ${CATEGORY_LABELS[activeCategory]}` : "available"}
          </p>
        </div>
      </div>

      {/* ── Category Quick Pills ── */}
      <div className="shop-category-bar">
        <div className="container">
          <div className="shop-category-pills">
            <button
              className={`filter-pill ${activeCategory === "" ? "filter-pill--active" : ""}`}
              onClick={() => handleCategoryChange("")}
            >
              All
            </button>
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                className={`filter-pill ${activeCategory === cat ? "filter-pill--active" : ""}`}
                onClick={() => handleCategoryChange(cat)}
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
        </div>
      </div>

      {/* ── Main Content ── */}
      <div className="container shop-layout">
        {/* ── Sidebar ── */}
        <aside className={`shop-sidebar ${showFilters ? "shop-sidebar--open" : ""}`}>
          <div className="sidebar-header">
            <h3 className="sidebar-title">Filters</h3>
            {hasActiveFilters && (
              <button className="sidebar-clear" onClick={clearAllFilters}>
                Clear All
              </button>
            )}
            <button className="sidebar-close hide-mobile" onClick={() => setShowFilters(false)} style={{ display: "none" }}>
              <X size={18} />
            </button>
            <button className="sidebar-close show-mobile" onClick={() => setShowFilters(false)}>
              <X size={18} />
            </button>
          </div>

          {/* Search */}
          <div className="sidebar-section">
            <div className="sidebar-search">
              <Search size={16} className="sidebar-search-icon" />
              <input
                type="text"
                placeholder="Search products..."
                value={searchQuery}
                onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
                className="sidebar-search-input"
                id="shop-search-input"
              />
              {searchQuery && (
                <button className="sidebar-search-clear" onClick={() => setSearchQuery("")}>
                  <X size={14} />
                </button>
              )}
            </div>
          </div>

          {/* Category Filter */}
          <div className="sidebar-section">
            <button className="sidebar-section-header" onClick={() => toggleFilter("category")}>
              <span>Category</span>
              {filtersOpen.category ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
            </button>
            {filtersOpen.category && (
              <div className="sidebar-options">
                <label className="sidebar-option">
                  <input type="radio" name="category" checked={activeCategory === ""} onChange={() => handleCategoryChange("")} />
                  <span>All Categories</span>
                  <span className="sidebar-count">{allProducts.length}</span>
                </label>
                {CATEGORIES.map((cat) => {
                  const count = allProducts.filter((p) => p.category === cat).length;
                  return (
                    <label key={cat} className="sidebar-option">
                      <input type="radio" name="category" checked={activeCategory === cat} onChange={() => handleCategoryChange(cat)} />
                      <span>
                        {cat === "skincare" && <Sparkles size={16} style={{display: 'inline', marginRight: '6px'}}/>}
                        {cat === "cosmetics" && <Brush size={16} style={{display: 'inline', marginRight: '6px'}}/>}
                        {cat === "haircare" && <Scissors size={16} style={{display: 'inline', marginRight: '6px'}}/>}
                        {cat === "fragrances" && <Droplets size={16} style={{display: 'inline', marginRight: '6px'}}/>}
                        {cat === "bodycare" && <Heart size={16} style={{display: 'inline', marginRight: '6px'}}/>}
                        {cat === "tools" && <Wand2 size={16} style={{display: 'inline', marginRight: '6px'}}/>}
                        {CATEGORY_LABELS[cat]}
                      </span>
                      <span className="sidebar-count">{count}</span>
                    </label>
                  );
                })}
              </div>
            )}
          </div>

          {/* Price Range */}
          <div className="sidebar-section">
            <button className="sidebar-section-header" onClick={() => toggleFilter("price")}>
              <span>Price Range</span>
              {filtersOpen.price ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
            </button>
            {filtersOpen.price && (
              <div className="sidebar-options">
                {PRICE_RANGES.map((range) => (
                  <label key={range.label} className="sidebar-option">
                    <input
                      type="radio"
                      name="price"
                      checked={priceRange.label === range.label}
                      onChange={() => { setPriceRange(range); setCurrentPage(1); }}
                    />
                    <span>{range.label}</span>
                  </label>
                ))}
              </div>
            )}
          </div>

          {/* Rating */}
          <div className="sidebar-section">
            <button className="sidebar-section-header" onClick={() => toggleFilter("rating")}>
              <span>Minimum Rating</span>
              {filtersOpen.rating ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
            </button>
            {filtersOpen.rating && (
              <div className="sidebar-options">
                {[0, 3, 3.5, 4, 4.5].map((r) => (
                  <label key={r} className="sidebar-option">
                    <input
                      type="radio"
                      name="rating"
                      checked={minRating === r}
                      onChange={() => { setMinRating(r); setCurrentPage(1); }}
                    />
                    <span>{r === 0 ? "Any Rating" : `${r}★ & above`}</span>
                  </label>
                ))}
              </div>
            )}
          </div>
        </aside>

        {/* ── Product Area ── */}
        <div className="shop-products">
          {/* Toolbar */}
          <div className="shop-toolbar">
            <button
              className="btn btn-ghost btn-sm filter-toggle-btn"
              onClick={() => setShowFilters(!showFilters)}
              id="shop-filter-btn"
            >
              <SlidersHorizontal size={16} />
              Filters
              {hasActiveFilters && <span className="filter-active-dot" />}
            </button>

            <span className="toolbar-count">
              {results.length} results {searchQuery && `for "${searchQuery}"`}
            </span>

            <div className="toolbar-sort">
              <label htmlFor="sort-select" className="sort-label">Sort:</label>
              <select
                id="sort-select"
                value={sortBy}
                onChange={(e) => { setSortBy(e.target.value); setCurrentPage(1); }}
                className="form-input form-select sort-select"
              >
                {SORT_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Active Filters Tags */}
          {hasActiveFilters && (
            <div className="active-filters">
              {activeCategory && (
                <span className="active-filter-tag">
                  {CATEGORY_LABELS[activeCategory]}
                  <button onClick={() => handleCategoryChange("")}><X size={12} /></button>
                </span>
              )}
              {searchQuery && (
                <span className="active-filter-tag">
                  "{searchQuery}"
                  <button onClick={() => setSearchQuery("")}><X size={12} /></button>
                </span>
              )}
              {priceRange.min > 0 && (
                <span className="active-filter-tag">
                  {priceRange.label}
                  <button onClick={() => setPriceRange(PRICE_RANGES[0])}><X size={12} /></button>
                </span>
              )}
              {minRating > 0 && (
                <span className="active-filter-tag">
                  {minRating}★+
                  <button onClick={() => setMinRating(0)}><X size={12} /></button>
                </span>
              )}
            </div>
          )}

          {/* Grid */}
          {loading ? (
            <div className="shop-grid">
              {[...Array(8)].map((_, i) => <SkeletonCard key={i} />)}
            </div>
          ) : paginated.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">🔍</div>
              <h3 className="empty-state-title">No products found</h3>
              <p className="empty-state-text">Try adjusting your search or filters.</p>
              <button className="btn btn-primary" onClick={clearAllFilters}>Clear All Filters</button>
            </div>
          ) : (
            <div className="shop-grid">
              {paginated.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="pagination">
              <button
                className="btn btn-ghost btn-sm"
                disabled={currentPage === 1}
                onClick={() => { setCurrentPage((p) => p - 1); window.scrollTo({ top: 0, behavior: "smooth" }); }}
              >
                ← Prev
              </button>
              <div className="pagination-pages">
                {[...Array(totalPages)].map((_, i) => {
                  const page = i + 1;
                  if (page === 1 || page === totalPages || Math.abs(page - currentPage) <= 1) {
                    return (
                      <button
                        key={page}
                        className={`pagination-btn ${currentPage === page ? "pagination-btn--active" : ""}`}
                        onClick={() => { setCurrentPage(page); window.scrollTo({ top: 0, behavior: "smooth" }); }}
                      >
                        {page}
                      </button>
                    );
                  }
                  if (Math.abs(page - currentPage) === 2) return <span key={page} className="pagination-ellipsis">…</span>;
                  return null;
                })}
              </div>
              <button
                className="btn btn-ghost btn-sm"
                disabled={currentPage === totalPages}
                onClick={() => { setCurrentPage((p) => p + 1); window.scrollTo({ top: 0, behavior: "smooth" }); }}
              >
                Next →
              </button>
            </div>
          )}
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default ProductPageAlt;
