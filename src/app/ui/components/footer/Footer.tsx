import { Link } from "react-router-dom";
import { Instagram, Twitter, Facebook, Youtube, Heart } from "lucide-react";
import "./Footer.css";

const Footer = () => {
  const year = new Date().getFullYear();

  return (
    <footer className="footer">
      <div className="footer-top">
        <div className="container footer-top-inner">
          {/* Brand */}
          <div className="footer-brand">
            <Link to="/" className="footer-logo">
              <span className="footer-logo-icon">✦</span>
              PECKY <strong>BEAUTY</strong>
            </Link>
            <p className="footer-tagline">
              Luxury beauty for every woman. Curated skincare, cosmetics, haircare, and fragrances delivered to your door.
            </p>
            <div className="footer-socials">
              {[
                { icon: <Instagram size={18} />, href: "#", label: "Instagram" },
                { icon: <Twitter size={18} />, href: "#", label: "Twitter" },
                { icon: <Facebook size={18} />, href: "#", label: "Facebook" },
                { icon: <Youtube size={18} />, href: "#", label: "YouTube" },
              ].map((s) => (
                <a key={s.label} href={s.href} className="footer-social-btn" aria-label={s.label}>
                  {s.icon}
                </a>
              ))}
            </div>
          </div>

          {/* Shop Links */}
          <div className="footer-col">
            <h4 className="footer-col-title">Shop</h4>
            <ul className="footer-links">
              {[
                { label: "All Products", to: "/shop" },
                { label: "Skincare", to: "/shop?category=skincare" },
                { label: "Cosmetics", to: "/shop?category=cosmetics" },
                { label: "Haircare", to: "/shop?category=haircare" },
                { label: "Fragrances", to: "/shop?category=fragrances" },
                { label: "Body Care", to: "/shop?category=bodycare" },
                { label: "Tools & Devices", to: "/shop?category=tools" },
              ].map((l) => (
                <li key={l.to}><Link to={l.to} className="footer-link">{l.label}</Link></li>
              ))}
            </ul>
          </div>

          {/* Account Links */}
          <div className="footer-col">
            <h4 className="footer-col-title">Account</h4>
            <ul className="footer-links">
              {[
                { label: "Sign In", to: "/login" },
                { label: "Create Account", to: "/register" },
                { label: "My Orders", to: "/order-status" },
                { label: "My Profile", to: "/account" },
                { label: "Wishlist", to: "/account" },
              ].map((l) => (
                <li key={l.label}><Link to={l.to} className="footer-link">{l.label}</Link></li>
              ))}
            </ul>
          </div>

          {/* Help Links */}
          <div className="footer-col">
            <h4 className="footer-col-title">Help</h4>
            <ul className="footer-links">
              {[
                { label: "Contact Us", to: "/contact" },
                { label: "FAQ", to: "/faq" },
                { label: "Shipping Info", to: "/faq" },
                { label: "Returns Policy", to: "/faq" },
                { label: "Privacy Policy", to: "/privacy-policy" },
                { label: "Terms & Conditions", to: "/terms-and-conditions" },
              ].map((l) => (
                <li key={l.label}><Link to={l.to} className="footer-link">{l.label}</Link></li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="footer-bottom">
        <div className="container footer-bottom-inner">
          <p className="footer-copy">
            © {year} Pecky Beauty. All rights reserved.
          </p>
          <p className="footer-made">
            Made with <Heart size={12} fill="currentColor" className="footer-heart" /> for beautiful women
          </p>
          <div className="footer-payment-badges">
            <span className="footer-badge">💳 Paystack</span>
            <span className="footer-badge">🔒 SSL Secured</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
