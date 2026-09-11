import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { authService } from "../../../redux/configuration/auth.service";
import { Loader, Sparkles, Package, Heart, Eye, EyeOff } from "lucide-react";
import "../login/Login.css";

const Signup = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const handleEmailSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password || !firstName || !lastName) return;
    
    setLoading(true);
    const result = await authService.handleEmailSignUp(email, password, firstName, lastName);
    setLoading(false);
    
    if (result?.success) navigate("/");
  };

  const handleGoogleSignup = async () => {
    setLoading(true);
    const result = await authService.handleGoogleSignin();
    setLoading(false);
    if (result?.success) navigate("/");
  };

  return (
    <div className="auth-page">
      <div className="auth-split">
        {/* Left — Brand Panel */}
        <div className="auth-brand-panel">
          <div className="auth-brand-content">
            <Link to="/" className="auth-logo">
              <span className="auth-logo-icon">✦</span>
              PECKY <strong>BEAUTY</strong>
            </Link>
            <h2 className="auth-brand-headline">
              Join the <em>Pecky</em>
              <br />
              community.
            </h2>
            <p className="auth-brand-sub">
              Create an account to track orders, save your wishlist, and unlock
              exclusive beauty perks.
            </p>
            <div className="auth-brand-features">
              {[
                { text: "Fast, secure checkout", icon: <Sparkles size={16} /> },
                { text: "Track your deliveries", icon: <Package size={16} /> },
                { text: "Save your favorite products", icon: <Heart size={16} /> },
              ].map((f, i) => (
                <span key={i} className="auth-feature">
                  {f.icon} {f.text}
                </span>
              ))}
            </div>
          </div>
          <img
            src="https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=800&auto=format&fit=crop"
            alt="Luxury skincare"
            className="auth-brand-bg"
          />
          <div className="auth-brand-overlay" />
        </div>

        {/* Right — Form Panel */}
        <div className="auth-form-panel">
          <div className="auth-form-inner">
            <div className="auth-form-header">
              <h1 className="auth-title">Create Account</h1>
              <p className="auth-subtitle">Join Pecky Beauty today</p>
            </div>

            <div className="auth-card">
              <form onSubmit={handleEmailSignup} className="auth-form-email">
                <div style={{ display: "flex", gap: "1rem" }}>
                  <div className="form-group" style={{ flex: 1 }}>
                    <label className="form-label">First Name</label>
                    <input
                      type="text"
                      className="form-input"
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      required
                      placeholder="Jane"
                    />
                  </div>
                  <div className="form-group" style={{ flex: 1 }}>
                    <label className="form-label">Last Name</label>
                    <input
                      type="text"
                      className="form-input"
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      required
                      placeholder="Doe"
                    />
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Email Address</label>
                  <input
                    type="email"
                    className="form-input"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    placeholder="Enter your email"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Password</label>
                  <div style={{ position: "relative" }}>
                    <input
                      type={showPassword ? "text" : "password"}
                      className="form-input"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      placeholder="Create a password (min 6 chars)"
                      minLength={6}
                      style={{ paddingRight: "40px" }}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      style={{
                        position: "absolute",
                        right: "10px",
                        top: "50%",
                        transform: "translateY(-50%)",
                        color: "var(--color-text-muted)",
                        background: "none",
                        border: "none",
                        cursor: "pointer",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        padding: 0
                      }}
                    >
                      {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                    </button>
                  </div>
                </div>
                <button
                  type="submit"
                  className="btn btn-primary"
                  style={{ width: "100%", marginTop: "1rem", height: "48px" }}
                  disabled={loading}
                >
                  {loading ? <Loader size={20} className="auth-spinner" /> : "Sign Up"}
                </button>
              </form>

              <div className="divider-text" style={{ margin: "1.5rem 0" }}>or continue with</div>

              <button
                type="button"
                className="google-btn"
                onClick={handleGoogleSignup}
                disabled={loading}
              >
                <img
                  src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg"
                  alt="Google"
                  width={20}
                  height={20}
                />
                Google
              </button>
            </div>

            <p className="auth-switch">
              Already have an account?{" "}
              <Link to="/login" className="auth-switch-link">
                Sign in here →
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Signup;
