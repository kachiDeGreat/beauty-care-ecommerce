import React from "react";
import { Routes, Route } from "react-router-dom";
import ProductPage from "../ui/pages/productPage/ProductPage"; // Home Page
import ProductPageAlt from "../ui/pages/productPage/ProductPageAlt"; // Shop/Catalog
import ProductDetailsPage from "../ui/components/ProductDetailsPage/ProductDetailsPage";
import Checkout from "../ui/components/checkout-alt/Checkout";
import CreateItemPage from "../ui/pages/createitemPage/CreateItemPage"; // Admin
import Login from "../ui/pages/login/Login";
import SignUp from "../ui/pages/signup/Signup";
import MyAccountPage from "../ui/pages/account/Account";
import OrderStatus from "../ui/pages/orderStatus/OrderStatus";
import NotFound from "../ui/pages/notFound/NotFound";
import ScrollToTop from "../ui/components/srollToTop/ScrollToTop";
import RouteLoader from "../ui/components/routeLoader/RouteLoader";
import Settings from "../ui/pages/settings/Settings";
import NotificationsPage from "../ui/pages/notification/NotificationsPage";

// Shared static pages
import TermsAndConditions from "../ui/pages/footerLinksPages/TermsAndConditions";
import PrivacyPolicy from "../ui/pages/footerLinksPages/PrivacyPolicy";
import FAQ from "../ui/pages/footerLinksPages/FAQ";
import ContactUs from "../ui/pages/footerLinksPages/ContactUs";

const Index: React.FunctionComponent = () => {
  return (
    <>
      <ScrollToTop />
      <RouteLoader />
      <Routes>
        {/* Core Store Routes */}
        <Route path="/" element={<ProductPage />} />
        <Route path="/shop" element={<ProductPageAlt />} />
        <Route path="/products/:productTitle" element={<ProductDetailsPage />} />
        <Route path="/shop/:productTitle" element={<ProductDetailsPage />} />
        <Route path="/checkout" element={<Checkout />} />
        
        {/* Auth & User */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<SignUp />} />
        <Route path="/account" element={<MyAccountPage />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="/order-status" element={<OrderStatus />} />
        <Route path="/notifications" element={<NotificationsPage />} />
        
        {/* Admin */}
        <Route path="/admin" element={<CreateItemPage />} />
        
        {/* Footer/Static */}
        <Route path="/terms-and-conditions" element={<TermsAndConditions />} />
        <Route path="/privacy-policy" element={<PrivacyPolicy />} />
        <Route path="/faq" element={<FAQ />} />
        <Route path="/contact" element={<ContactUs />} />
        
        {/* Catch-all */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  );
};

export default Index;
