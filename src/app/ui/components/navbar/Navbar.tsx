import { useState, useEffect, useRef } from "react";
import { useSelector, useDispatch } from "react-redux";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { clearUser } from "../../../redux/slice/user";
import { toggleCart } from "../../../redux/slice/cart";
import { RootState } from "../../../redux/store";
import {
  ShoppingBag,
  Search,
  Heart,
  User,
  Menu,
  X,
  ChevronDown,
  LogOut,
  Settings,
  Package,
  LayoutDashboard,
} from "lucide-react";
import styles from "./navbar.module.css";

const Navbar = () => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const userMenuRef = useRef<HTMLDivElement>(null);

  const user = useSelector((state: RootState) => state.user);
  const cart = useSelector((state: RootState) => state.cart);

  const isAdmin = user.primaryInformation?.userType === "admin";
  const cartCount = cart.items.reduce((total, item) => total + item.quantity, 0);

  /* ── Scroll listener ── */
  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  /* ── Close mobile on route change ── */
  useEffect(() => {
    setMobileOpen(false);
    setUserMenuOpen(false);
    setSearchOpen(false);
  }, [location.pathname]);

  /* ── Click outside user menu ── */
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setUserMenuOpen(false);
      }
    };
    if (userMenuOpen) document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [userMenuOpen]);

  /* ── Lock body scroll when mobile menu is open ── */
  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [mobileOpen]);

  const handleLogout = () => {
    dispatch(clearUser());
    navigate("/");
    setUserMenuOpen(false);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/shop?search=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery("");
      setSearchOpen(false);
    }
  };

  const navLinks = [
    { label: "Shop", to: "/shop" },
    { label: "Skincare", to: "/shop?category=skincare" },
    { label: "Cosmetics", to: "/shop?category=cosmetics" },
    { label: "Fragrances", to: "/shop?category=fragrances" },
  ];

  return (
    <>
      <nav className={`${styles.navbar} ${scrolled ? styles.scrolled : ""}`}>
        <div className={styles.navInner}>

          {/* Logo */}
          <Link to="/" className={styles.logo}>
            <span className={styles.logoIcon}>✦</span>
            <span>PECKY<span className={styles.logoBold}> BEAUTY</span></span>
          </Link>

          {/* Desktop Nav Links */}
          <ul className={styles.navLinks}>
            {navLinks.map((link) => (
              <li key={link.to}>
                <Link
                  to={link.to}
                  className={`${styles.navLink} ${location.pathname === link.to ? styles.navLinkActive : ""}`}
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>

          {/* Right Actions */}
          <div className={styles.navActions}>
            {/* Search */}
            <button
              className={styles.iconBtn}
              onClick={() => setSearchOpen(!searchOpen)}
              aria-label="Search"
              id="navbar-search-btn"
            >
              <Search size={20} />
            </button>

            {/* Wishlist */}
            <button className={styles.iconBtn} aria-label="Wishlist" id="navbar-wishlist-btn">
              <Heart size={20} />
            </button>

            {/* Cart */}
            <button
              className={styles.iconBtn}
              onClick={() => dispatch(toggleCart())}
              aria-label="Shopping bag"
              id="navbar-cart-btn"
            >
              <ShoppingBag size={20} />
              {cartCount > 0 && (
                <span className={styles.cartBadge}>{cartCount > 9 ? "9+" : cartCount}</span>
              )}
            </button>

            {/* User */}
            {user.isLoggedIn ? (
              <div className={styles.userMenu} ref={userMenuRef}>
                <button
                  className={styles.avatarBtn}
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  id="navbar-user-btn"
                  aria-label="User menu"
                >
                  {user.primaryInformation?.photoUrl ? (
                    <img
                      src={user.primaryInformation.photoUrl}
                      alt="Profile"
                      className={styles.avatarImg}
                    />
                  ) : (
                    <span className={styles.avatarInitials}>
                      {user.primaryInformation?.nameInitials || "U"}
                    </span>
                  )}
                  <ChevronDown size={14} className={`${styles.chevron} ${userMenuOpen ? styles.chevronUp : ""}`} />
                </button>

                {userMenuOpen && (
                  <div className={styles.userDropdown}>
                    <div className={styles.dropdownHeader}>
                      <p className={styles.dropdownName}>
                        {user.primaryInformation?.firstName} {user.primaryInformation?.lastName}
                      </p>
                      <p className={styles.dropdownEmail}>{user.primaryInformation?.email}</p>
                    </div>
                    <div className={styles.dropdownDivider} />
                    <Link to="/account" className={styles.dropdownItem}>
                      <User size={16} /> My Account
                    </Link>
                    <Link to="/order-status" className={styles.dropdownItem}>
                      <Package size={16} /> My Orders
                    </Link>
                    {isAdmin && (
                      <Link to="/admin" className={styles.dropdownItem}>
                        <LayoutDashboard size={16} /> Admin Dashboard
                      </Link>
                    )}
                    <Link to="/settings" className={styles.dropdownItem}>
                      <Settings size={16} /> Settings
                    </Link>
                    <div className={styles.dropdownDivider} />
                    <button className={`${styles.dropdownItem} ${styles.dropdownLogout}`} onClick={handleLogout}>
                      <LogOut size={16} /> Sign Out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link to="/login" className={`${styles.loginBtn}`} id="navbar-login-btn">
                Sign In
              </Link>
            )}

            {/* Mobile Menu Toggle */}
            <button
              className={`${styles.iconBtn} ${styles.mobileToggle}`}
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label="Toggle menu"
              id="navbar-mobile-toggle"
            >
              {mobileOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>

        {/* Search Bar (Dropdown) */}
        {searchOpen && (
          <div className={styles.searchBar}>
            <form onSubmit={handleSearchSubmit} className={styles.searchForm}>
              <Search size={18} className={styles.searchIcon} />
              <input
                type="text"
                placeholder="Search for skincare, lipstick, serums..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className={styles.searchInput}
                autoFocus
                id="navbar-search-input"
              />
              <button type="button" className={styles.searchClose} onClick={() => setSearchOpen(false)}>
                <X size={18} />
              </button>
            </form>
          </div>
        )}
      </nav>

      {/* Mobile Sidebar */}
      {mobileOpen && (
        <div className={styles.mobileSidebar}>
          <div className={styles.mobileSidebarHeader}>
            <span className={styles.logo}>
              <span className={styles.logoIcon}>✦</span>
              PECKY <strong>BEAUTY</strong>
            </span>
            <button onClick={() => setMobileOpen(false)} className={styles.iconBtn}>
              <X size={22} />
            </button>
          </div>

          {user.isLoggedIn && (
            <div className={styles.mobileUser}>
              <div className={styles.avatarInitials} style={{ width: 48, height: 48, fontSize: "1.1rem" }}>
                {user.primaryInformation?.nameInitials || "U"}
              </div>
              <div>
                <p className={styles.dropdownName}>{user.primaryInformation?.firstName}</p>
                <p className={styles.dropdownEmail}>{user.primaryInformation?.email}</p>
              </div>
            </div>
          )}

          <ul className={styles.mobileNavLinks}>
            {navLinks.map((link) => (
              <li key={link.to}>
                <Link to={link.to} className={styles.mobileNavLink}>
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>

          <div className={styles.mobileDivider} />

          {user.isLoggedIn ? (
            <ul className={styles.mobileNavLinks}>
              <li><Link to="/account" className={styles.mobileNavLink}><User size={18} /> My Account</Link></li>
              <li><Link to="/order-status" className={styles.mobileNavLink}><Package size={18} /> My Orders</Link></li>
              {isAdmin && <li><Link to="/admin" className={styles.mobileNavLink}><LayoutDashboard size={18} /> Admin Dashboard</Link></li>}
              <li>
                <button className={`${styles.mobileNavLink} ${styles.mobileLogout}`} onClick={handleLogout}>
                  <LogOut size={18} /> Sign Out
                </button>
              </li>
            </ul>
          ) : (
            <div className={styles.mobileAuthBtns}>
              <Link to="/login" className="btn btn-primary" style={{ width: "100%", justifyContent: "center" }}>Sign In</Link>
              <Link to="/register" className="btn btn-secondary" style={{ width: "100%", justifyContent: "center", marginTop: 12 }}>Create Account</Link>
            </div>
          )}
        </div>
      )}

      {/* Mobile overlay */}
      {mobileOpen && <div className={styles.mobileOverlay} onClick={() => setMobileOpen(false)} />}
    </>
  );
};

export default Navbar;
