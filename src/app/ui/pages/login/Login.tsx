import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { authService } from "../../../redux/configuration/auth.service";
import { Loader, Sparkles, Package, Brush, Eye, EyeOff } from "lucide-react";
import "./Login.css";

const Login = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return;
    
    setLoading(true);
    const result = await authService.handleEmailLogin(email, password);
    setLoading(false);
    
    if (result?.success) navigate("/");
  };

  const handleGoogleLogin = async () => {
    setLoading(true);
    const result = await authService.handleUserLogin();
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
              Beauty is a form
              <br />
              of <em>self-love.</em>
            </h2>
            <p className="auth-brand-sub">
              Sign in to access your wishlist, track orders, and enjoy a
              personalised beauty experience.
            </p>
            <div className="auth-brand-features">
              {[
                { text: "Exclusive member offers", icon: <Sparkles size={16} /> },
                { text: "Easy order tracking", icon: <Package size={16} /> },
                { text: "Personalised recommendations", icon: <Brush size={16} /> },
              ].map((f, i) => (
                <span key={i} className="auth-feature">
                  {f.icon} {f.text}
                </span>
              ))}
            </div>
          </div>
          <img
            src="https://images.unsplash.com/photo-1598440947619-2c35fc9aa908?w=800&auto=format&fit=crop"
            alt="Luxury beauty"
            className="auth-brand-bg"
          />
          <div className="auth-brand-overlay" />
        </div>

        {/* Right — Form Panel */}
        <div className="auth-form-panel">
          <div className="auth-form-inner">
            <div className="auth-form-header">
              <h1 className="auth-title">Welcome Back</h1>
              <p className="auth-subtitle">
                Sign in to your Pecky Beauty account
              </p>
            </div>

            <div className="auth-card">
              <form onSubmit={handleEmailLogin} className="auth-form-email">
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
                      placeholder="Enter your password"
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
                  {loading ? <Loader size={20} className="auth-spinner" /> : "Sign In"}
                </button>
              </form>

              <div className="divider-text" style={{ margin: "1.5rem 0" }}>or continue with</div>

              <button
                type="button"
                className="google-btn"
                onClick={handleGoogleLogin}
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
              New to Pecky Beauty?{" "}
              <Link to="/register" className="auth-switch-link">
                Create an account →
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
