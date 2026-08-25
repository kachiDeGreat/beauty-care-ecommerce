import React from "react";
import { Star, Heart, ShoppingBag } from "lucide-react";
import { useDispatch } from "react-redux";
import { Link } from "react-router-dom";
import { addToCart, openCart } from "../../../redux/slice/cart";
import { BeautyProduct } from "../../../types/product";
import "./ProductCard.css";

interface ProductCardProps {
  product: BeautyProduct;
}

const formatPrice = (price: number) =>
  new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(price);

const renderStars = (rating: number) => {
  return Array(5)
    .fill(0)
    .map((_, i) => (
      <Star
        key={i}
        size={12}
        fill={i < Math.floor(rating) ? "currentColor" : "none"}
        strokeWidth={i < Math.floor(rating) ? 0 : 1.5}
      />
    ));
};

const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const dispatch = useDispatch();
  const [isWishlisted, setIsWishlisted] = React.useState(false);
  const [addedToCart, setAddedToCart] = React.useState(false);

  const discountPct =
    product.discountPercentage ||
    (product.discountPrice
      ? Math.round(((product.price - product.discountPrice) / product.price) * 100)
      : 0);

  const slug =
    product.slug ||
    product.name
      .toLowerCase()
      .replace(/\s+/g, "-")
      .replace(/[^a-z0-9-]/g, "");

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    dispatch(addToCart(product));
    dispatch(openCart());
    setAddedToCart(true);
    setTimeout(() => setAddedToCart(false), 1500);
  };

  const handleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsWishlisted(!isWishlisted);
  };

  const isOutOfStock = product.stock === 0;
  const isLowStock = product.stock > 0 && product.stock <= 5;

  return (
    <Link to={`/shop/${slug}`} className="product-card" state={{ product }}>
      {/* Image Container */}
      <div className="pc-image-wrap">
        <img
          src={product.image}
          alt={product.name}
          className="pc-image"
          loading="lazy"
          onError={(e) => {
            (e.target as HTMLImageElement).src =
              "https://images.unsplash.com/photo-1556228578-8c89e6adf883?w=400&auto=format&fit=crop";
          }}
        />

        {/* Badges */}
        <div className="pc-badges">
          {product.isNew && <span className="badge badge-new">New</span>}
          {discountPct > 0 && (
            <span className="badge badge-sale">-{discountPct}%</span>
          )}
          {isLowStock && (
            <span className="badge badge-low-stock">Low Stock</span>
          )}
          {isOutOfStock && (
            <span className="badge badge-out-of-stock">Sold Out</span>
          )}
        </div>

        {/* Wishlist */}
        <button
          className={`pc-wishlist ${isWishlisted ? "pc-wishlist--active" : ""}`}
          onClick={handleWishlist}
          aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
        >
          <Heart
            size={16}
            fill={isWishlisted ? "currentColor" : "none"}
            strokeWidth={isWishlisted ? 0 : 1.5}
          />
        </button>

        {/* Quick Add */}
        {!isOutOfStock && (
          <button
            className={`pc-quick-add ${addedToCart ? "pc-quick-add--added" : ""}`}
            onClick={handleAddToCart}
            aria-label="Add to bag"
          >
            {addedToCart ? (
              <>✓ Added</>
            ) : (
              <>
                <ShoppingBag size={15} />
                Add to Bag
              </>
            )}
          </button>
        )}

        {/* Overlay on hover */}
        <div className="pc-overlay" />
      </div>

      {/* Product Info */}
      <div className="pc-info">
        <p className="pc-category">{product.category}</p>
        <h3 className="pc-name">{product.name}</h3>

        <div className="pc-rating">
          <div className="pc-stars">{renderStars(product.rating)}</div>
          <span className="pc-review-count">({product.reviewCount})</span>
        </div>

        <div className="pc-pricing">
          {product.discountPrice ? (
            <>
              <span className="pc-price-now">{formatPrice(product.discountPrice)}</span>
              <span className="pc-price-was">{formatPrice(product.price)}</span>
            </>
          ) : (
            <span className="pc-price-now">{formatPrice(product.price)}</span>
          )}
        </div>
      </div>
    </Link>
  );
};

export default ProductCard;
