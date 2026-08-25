import React, { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { RootState } from "../../../redux/store";
import { authService } from "../../../redux/configuration/auth.service";
import Footer from "../../components/footer/Footer";
import { Loader, User, MapPin, Save, ArrowLeft } from "lucide-react";
import "./settings.css";

const Settings: React.FC = () => {
  const navigate = useNavigate();
  const user = useSelector((state: RootState) => state.user.primaryInformation);
  const address = useSelector((state: RootState) => state.user.address);

  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    phone: "",
    streetNumber: "",
    streetName: "",
    city: "",
    state: "",
    country: "",
    postalCode: "",
  });

  useEffect(() => {
    if (user) {
      setFormData({
        firstName: user.firstName || "",
        lastName: user.lastName || "",
        phone: user.phone || "",
        streetNumber: address?.streetNumber || "",
        streetName: address?.streetName || "",
        city: address?.city || "",
        state: address?.state || "",
        country: address?.country || "",
        postalCode: address?.postalCode || "",
      });
    }
  }, [user, address]);

  if (!user) {
    return (
      <div className="page-wrapper">
        <div className="container empty-state" style={{ paddingTop: 80 }}>
          <h2 className="empty-state-title">Sign in to view settings</h2>
          <button
            className="btn btn-primary"
            style={{ marginTop: 16 }}
            onClick={() => navigate("/login")}
          >
            Sign In
          </button>
        </div>
      </div>
    );
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const addressData = {
      streetNumber: formData.streetNumber,
      streetName: formData.streetName,
      city: formData.city,
      state: formData.state,
      country: formData.country,
      postalCode: formData.postalCode,
    };

    await authService.updateUserProfile(
      formData.firstName,
      formData.lastName,
      formData.phone,
      addressData,
    );

    setLoading(false);
  };

  return (
    <div className="page-wrapper settings-page">
      <div className="container">
        <div className="settings-header">
          <button
            className="btn btn-ghost btn-icon settings-back"
            onClick={() => navigate("/account")}
          >
            <ArrowLeft size={20} /> Back to Account
          </button>
          <h1 className="settings-title">Account Settings</h1>
          <p className="settings-subtitle">
            Update your personal details and shipping address.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="settings-form-layout">
          {/* Personal Info Section */}
          <div className="settings-section animate-fade-in">
            <div className="settings-section-header">
              <User size={20} className="section-icon" />
              <h2 className="section-title">Personal Information</h2>
            </div>
            <div className="settings-grid">
              <div className="form-group">
                <label className="form-label">First Name</label>
                <input
                  type="text"
                  name="firstName"
                  className="form-input"
                  value={formData.firstName}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Last Name</label>
                <input
                  type="text"
                  name="lastName"
                  className="form-input"
                  value={formData.lastName}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">
                  Email Address (Cannot be changed)
                </label>
                <input
                  type="email"
                  className="form-input"
                  value={user.email}
                  disabled
                  style={{ opacity: 0.6, cursor: "not-allowed" }}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Phone Number</label>
                <input
                  type="tel"
                  name="phone"
                  className="form-input"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="+1 (555) 000-0000"
                />
              </div>
            </div>
          </div>

          {/* Address Section */}
          <div
            className="settings-section animate-fade-in"
            style={{ animationDelay: "0.1s" }}
          >
            <div className="settings-section-header">
              <MapPin size={20} className="section-icon" />
              <h2 className="section-title">Shipping Address</h2>
            </div>
            <div className="settings-grid">
              <div className="form-group">
                <label className="form-label">Street Number</label>
                <input
                  type="text"
                  name="streetNumber"
                  className="form-input"
                  value={formData.streetNumber}
                  onChange={handleChange}
                  placeholder="e.g. 123"
                />
              </div>
              <div className="form-group">
                <label className="form-label">Street Name</label>
                <input
                  type="text"
                  name="streetName"
                  className="form-input"
                  value={formData.streetName}
                  onChange={handleChange}
                  placeholder="e.g. Main St"
                />
              </div>
              <div className="form-group">
                <label className="form-label">City</label>
                <input
                  type="text"
                  name="city"
                  className="form-input"
                  value={formData.city}
                  onChange={handleChange}
                />
              </div>
              <div className="form-group">
                <label className="form-label">State / Province</label>
                <input
                  type="text"
                  name="state"
                  className="form-input"
                  value={formData.state}
                  onChange={handleChange}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Country</label>
                <input
                  type="text"
                  name="country"
                  className="form-input"
                  value={formData.country}
                  onChange={handleChange}
                />
              </div>
              <div className="form-group">
                <label className="form-label">ZIP / Postal Code</label>
                <input
                  type="text"
                  name="postalCode"
                  className="form-input"
                  value={formData.postalCode}
                  onChange={handleChange}
                />
              </div>
            </div>
          </div>

          <div className="settings-actions">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => navigate("/account")}
              disabled={loading}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading}
            >
              {loading ? (
                <Loader size={18} className="auth-spinner" />
              ) : (
                <Save size={18} />
              )}
              {loading ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
      <Footer />
    </div>
  );
};

export default Settings;
