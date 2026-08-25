import React, { useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { RootState } from "../../../redux/store";
import { authService } from "../../../redux/configuration/auth.service";
import { clearUser } from "../../../redux/slice/user";
import Footer from "../../components/footer/Footer";
import { User, Mail, Phone, LogOut, Heart, MapPin, Package } from "lucide-react";
import "./Account.css";

const AccountPage: React.FC = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const user = useSelector((state: RootState) => state.user.primaryInformation);
  const address = useSelector((state: RootState) => state.user.address);
  
  const [activeTab, setActiveTab] = useState<"profile" | "wishlist">("profile");

  if (!user) {
    return (
      <div className="page-wrapper">
        <div className="container empty-state" style={{ paddingTop: 80 }}>
          <h2 className="empty-state-title">Sign in to view account</h2>
          <button className="btn btn-primary" style={{ marginTop: 16 }} onClick={() => navigate("/login")}>
            Sign In
          </button>
        </div>
      </div>
    );
  }

  const handleLogout = async () => {
    await authService.handleUserLogout();
    dispatch(clearUser());
    navigate("/");
  };

  return (
    <div className="page-wrapper account-page">
      <div className="container">
        
        {/* Header */}
        <div className="account-header">
          <div className="account-user-info">
            <div className="account-avatar">
              {user.firstName ? user.firstName[0].toUpperCase() : <User />}
            </div>
            <div>
              <h1 className="account-title">Welcome, {user.firstName || "Beautiful"}</h1>
              <p className="account-email">{user.email}</p>
            </div>
          </div>
          <button className="btn btn-ghost btn-sm account-logout-btn" onClick={handleLogout}>
            <LogOut size={16} /> Sign Out
          </button>
        </div>

        {/* Layout */}
        <div className="account-layout">
          {/* Sidebar Navigation */}
          <div className="account-sidebar">
            <button 
              className={`account-nav-item ${activeTab === "profile" ? "active" : ""}`}
              onClick={() => setActiveTab("profile")}
            >
              <User size={18} /> My Profile
            </button>
            <button 
              className="account-nav-item"
              onClick={() => navigate("/order-status")}
            >
              <Package size={18} /> Order History
            </button>
            <button 
              className={`account-nav-item ${activeTab === "wishlist" ? "active" : ""}`}
              onClick={() => setActiveTab("wishlist")}
            >
              <Heart size={18} /> Wishlist
            </button>
          </div>

          {/* Content Area */}
          <div className="account-content">
            
            {activeTab === "profile" && (
              <div className="account-card animate-fade-in">
                <h3 className="account-card-title">Personal Information</h3>
                
                <div className="account-details-grid">
                  <div className="account-detail-box">
                    <User size={18} className="detail-icon" />
                    <div>
                      <span className="detail-label">Full Name</span>
                      <p className="detail-value">{user.firstName} {user.lastName}</p>
                    </div>
                  </div>
                  
                  <div className="account-detail-box">
                    <Mail size={18} className="detail-icon" />
                    <div>
                      <span className="detail-label">Email Address</span>
                      <p className="detail-value">{user.email}</p>
                    </div>
                  </div>
                  
                  <div className="account-detail-box">
                    <Phone size={18} className="detail-icon" />
                    <div>
                      <span className="detail-label">Phone Number</span>
                      <p className="detail-value">{user.phone || "Not provided"}</p>
                    </div>
                  </div>
                  
                  <div className="account-detail-box">
                    <MapPin size={18} className="detail-icon" />
                    <div>
                      <span className="detail-label">Saved Address</span>
                      <p className="detail-value">
                        {address ? (
                          `${address.streetNumber} ${address.streetName}, ${address.city}, ${address.state}`
                        ) : "No address saved"}
                      </p>
                    </div>
                  </div>
                </div>
                
                <button className="btn btn-secondary" style={{ marginTop: 24 }}>
                  Edit Profile
                </button>
              </div>
            )}

            {activeTab === "wishlist" && (
              <div className="account-card animate-fade-in">
                <h3 className="account-card-title">My Wishlist</h3>
                <div className="empty-state" style={{ padding: "40px 0" }}>
                  <div className="empty-state-icon"><Heart size={32} /></div>
                  <h4 className="empty-state-title">Your wishlist is empty</h4>
                  <p className="empty-state-text">Save items you love to find them easily later.</p>
                  <button className="btn btn-primary" onClick={() => navigate("/shop")} style={{ marginTop: 16 }}>
                    Explore Products
                  </button>
                </div>
              </div>
            )}

          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default AccountPage;
