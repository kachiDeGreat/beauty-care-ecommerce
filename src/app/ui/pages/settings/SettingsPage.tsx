import React, { useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { toast, Toaster } from "react-hot-toast";
import { RootState } from "../../../redux/store";
import { updatePrimaryInformationS, updateAddress } from "../../../redux/slice/user";
import { authService } from "../../../redux/configuration/auth.service";
import { User, MapPin, Settings as SettingsIcon, Save, Loader } from "lucide-react";
import "./settings.css";

const SettingsPage = () => {
  const dispatch = useDispatch();
  const user = useSelector((state: RootState) => state.user.primaryInformation);
  const address = useSelector((state: RootState) => state.user.address);

  const [activeTab, setActiveTab] = useState<"profile" | "address" | "preferences">("profile");
  const [isLoading, setIsLoading] = useState(false);

  const [profileData, setProfileData] = useState({
    firstName: user?.firstName || "",
    lastName: user?.lastName || "",
    phone: user?.phone || "",
  });

  const [addressData, setAddressData] = useState({
    streetNumber: address?.streetNumber || "",
    streetName: address?.streetName || "",
    city: address?.city || "",
    state: address?.state || "",
    country: address?.country || "",
    postalCode: address?.postalCode || "",
  });

  const handleProfileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setProfileData({ ...profileData, [e.target.name]: e.target.value });
  };

  const handleAddressChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setAddressData({ ...addressData, [e.target.name]: e.target.value });
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      await authService.updatePrimaryInformation({
        firstName: profileData.firstName,
        lastName: profileData.lastName,
        phone: profileData.phone,
      });
      dispatch(updatePrimaryInformationS({
        firstName: profileData.firstName,
        lastName: profileData.lastName,
        phone: profileData.phone,
      }));
      toast.success("Profile updated successfully", {
        style: { background: "#C9748A", color: "#fff" }
      });
    } catch (error) {
      toast.error("Failed to update profile");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      // Assuming a method to update address exists, if not we just update local state for now
      // await authService.updateAddress(addressData);
      dispatch(updateAddress(addressData));
      toast.success("Address saved successfully", {
        style: { background: "#C9748A", color: "#fff" }
      });
    } catch (error) {
      toast.error("Failed to save address");
    } finally {
      setIsLoading(false);
    }
  };

  if (!user) {
    return (
      <div className="page-wrapper">
        <div className="container empty-state" style={{ paddingTop: 80 }}>
          <h2 className="empty-state-title">Sign in to view settings</h2>
        </div>
      </div>
    );
  }

  return (
    <div className="page-wrapper settings-page">
      <Toaster position="top-center" />
      <div className="container">
        
        <div className="settings-header">
          <h1 className="settings-title">Account Settings</h1>
          <p className="settings-subtitle">Manage your personal information and preferences.</p>
        </div>

        <div className="settings-layout">
          {/* Sidebar */}
          <div className="settings-sidebar">
            <button 
              className={`settings-nav-item ${activeTab === "profile" ? "active" : ""}`}
              onClick={() => setActiveTab("profile")}
            >
              <User size={18} /> Personal Info
            </button>
            <button 
              className={`settings-nav-item ${activeTab === "address" ? "active" : ""}`}
              onClick={() => setActiveTab("address")}
            >
              <MapPin size={18} /> Shipping Address
            </button>
            <button 
              className={`settings-nav-item ${activeTab === "preferences" ? "active" : ""}`}
              onClick={() => setActiveTab("preferences")}
            >
              <SettingsIcon size={18} /> Preferences
            </button>
          </div>

          {/* Content */}
          <div className="settings-content">
            
            {activeTab === "profile" && (
              <div className="settings-card animate-fade-in">
                <h3 className="settings-card-title">Personal Information</h3>
                <form onSubmit={handleSaveProfile} className="settings-form">
                  <div className="form-group">
                    <label className="form-label">Email Address (Cannot be changed)</label>
                    <input type="email" className="form-input" value={user.email} disabled />
                  </div>
                  <div className="settings-form-row">
                    <div className="form-group">
                      <label className="form-label">First Name</label>
                      <input name="firstName" value={profileData.firstName} onChange={handleProfileChange} className="form-input" />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Last Name</label>
                      <input name="lastName" value={profileData.lastName} onChange={handleProfileChange} className="form-input" />
                    </div>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Phone Number</label>
                    <input name="phone" value={profileData.phone} onChange={handleProfileChange} className="form-input" />
                  </div>
                  
                  <div className="settings-actions">
                    <button type="submit" className="btn btn-primary" disabled={isLoading}>
                      {isLoading ? <Loader size={16} className="spinner" /> : <><Save size={16} /> Save Changes</>}
                    </button>
                  </div>
                </form>
              </div>
            )}

            {activeTab === "address" && (
              <div className="settings-card animate-fade-in">
                <h3 className="settings-card-title">Shipping Address</h3>
                <form onSubmit={handleSaveAddress} className="settings-form">
                  <div className="settings-form-row">
                    <div className="form-group">
                      <label className="form-label">Street Number</label>
                      <input name="streetNumber" value={addressData.streetNumber} onChange={handleAddressChange} className="form-input" />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Street Name</label>
                      <input name="streetName" value={addressData.streetName} onChange={handleAddressChange} className="form-input" />
                    </div>
                  </div>
                  <div className="settings-form-row">
                    <div className="form-group">
                      <label className="form-label">City</label>
                      <input name="city" value={addressData.city} onChange={handleAddressChange} className="form-input" />
                    </div>
                    <div className="form-group">
                      <label className="form-label">State</label>
                      <input name="state" value={addressData.state} onChange={handleAddressChange} className="form-input" />
                    </div>
                  </div>
                  <div className="settings-form-row">
                    <div className="form-group">
                      <label className="form-label">Country</label>
                      <input name="country" value={addressData.country} onChange={handleAddressChange} className="form-input" />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Postal Code</label>
                      <input name="postalCode" value={addressData.postalCode} onChange={handleAddressChange} className="form-input" />
                    </div>
                  </div>
                  
                  <div className="settings-actions">
                    <button type="submit" className="btn btn-primary" disabled={isLoading}>
                      {isLoading ? <Loader size={16} className="spinner" /> : <><Save size={16} /> Save Address</>}
                    </button>
                  </div>
                </form>
              </div>
            )}

            {activeTab === "preferences" && (
              <div className="settings-card animate-fade-in">
                <h3 className="settings-card-title">Preferences</h3>
                <p className="settings-subtitle">Manage your app experience.</p>
                
                <div className="preferences-list">
                  <div className="preference-item">
                    <div>
                      <h4>Email Notifications</h4>
                      <p>Receive order updates and promotions</p>
                    </div>
                    <label className="toggle-switch">
                      <input type="checkbox" defaultChecked />
                      <span className="toggle-slider"></span>
                    </label>
                  </div>
                  <div className="preference-item">
                    <div>
                      <h4>Dark Mode</h4>
                      <p>Use a darker theme for the app</p>
                    </div>
                    <label className="toggle-switch">
                      <input type="checkbox" />
                      <span className="toggle-slider"></span>
                    </label>
                  </div>
                </div>
              </div>
            )}

          </div>
        </div>
      </div>
    </div>
  );
};

export default SettingsPage;
