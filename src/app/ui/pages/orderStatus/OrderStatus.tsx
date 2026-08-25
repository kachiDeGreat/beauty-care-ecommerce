import React, { useEffect, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { Link } from "react-router-dom";
import { RootState } from "../../../redux/store";
import { setPaidOrders } from "../../../redux/slice/paidOrders";
import { authService } from "../../../redux/configuration/auth.service";
import Footer from "../../components/footer/Footer";
import { Package, Truck, CheckCircle, Clock, Search } from "lucide-react";
import "./OrderStatus.css";

const formatPrice = (n: number) =>
  new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", minimumFractionDigits: 0 }).format(n);

const OrderStatusPage: React.FC = () => {
  const dispatch = useDispatch();
  const user = useSelector((state: RootState) => state.user.primaryInformation);
  const orders = useSelector((state: RootState) => state.orders.orders);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    const fetchOrders = async () => {
      if (!user) {
        setLoading(false);
        return;
      }
      try {
        const fetchedOrders = await authService.fetchUserOrders(user.email);
        dispatch(setPaidOrders(fetchedOrders));
      } catch (error) {
        console.error("Error fetching orders:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, [user, dispatch]);

  const filteredOrders = orders
    .filter(o => o.orderId.toLowerCase().includes(searchTerm.toLowerCase()))
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  if (!user) {
    return (
      <div className="page-wrapper">
        <div className="container empty-state" style={{ paddingTop: 80 }}>
          <h2 className="empty-state-title">Sign in to view orders</h2>
          <Link to="/login" className="btn btn-primary" style={{ marginTop: 16 }}>Sign In</Link>
        </div>
      </div>
    );
  }

  const renderStatusStep = (orderStatus: string, stepStatus: string, label: string, icon: React.ReactNode) => {
    const stages = ["pending", "confirmed", "shipped", "delivered"];
    const currentIndex = stages.indexOf(orderStatus);
    const stepIndex = stages.indexOf(stepStatus);

    let state = "pending";
    if (currentIndex > stepIndex) state = "done";
    else if (currentIndex === stepIndex) state = "active";

    return (
      <div className={`status-step status-step--${state}`}>
        <div className="status-step-icon">{icon}</div>
        <span className="status-step-label">{label}</span>
      </div>
    );
  };

  return (
    <div className="page-wrapper order-status-page">
      <div className="container">
        <div className="os-header">
          <h1 className="os-title">My Orders</h1>
          <p className="os-subtitle">Track your Pecky Beauty deliveries</p>
        </div>

        <div className="os-toolbar">
          <div className="os-search">
            <Search size={18} className="os-search-icon" />
            <input
              type="text"
              placeholder="Search by Order ID..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="form-input"
            />
          </div>
        </div>

        {loading ? (
          <div className="os-loading">Loading your orders...</div>
        ) : filteredOrders.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon"><Package size={40} /></div>
            <h3 className="empty-state-title">No orders found</h3>
            <p className="empty-state-text">You haven't placed any orders yet.</p>
            <Link to="/shop" className="btn btn-primary" style={{ marginTop: 16 }}>Start Shopping</Link>
          </div>
        ) : (
          <div className="os-list">
            {filteredOrders.map((order) => (
              <div key={order.id} className="os-card animate-fade-in">
                <div className="os-card-header">
                  <div>
                    <span className="os-id">Order {order.orderId}</span>
                    <span className="os-date">Placed on {new Date(order.createdAt).toLocaleDateString()}</span>
                  </div>
                  <div className="os-total">
                    Total: <strong>{formatPrice(order.total)}</strong>
                  </div>
                </div>

                {/* Status Pipeline */}
                <div className="os-pipeline">
                  {renderStatusStep(order.status, "pending", "Order Placed", <Clock size={18} />)}
                  <div className="os-pipeline-line" />
                  {renderStatusStep(order.status, "confirmed", "Confirmed", <CheckCircle size={18} />)}
                  <div className="os-pipeline-line" />
                  {renderStatusStep(order.status, "shipped", "Shipped", <Truck size={18} />)}
                  <div className="os-pipeline-line" />
                  {renderStatusStep(order.status, "delivered", "Delivered", <Package size={18} />)}
                </div>

                <div className="os-items">
                  {order.items.map((item, idx) => (
                    <div key={idx} className="os-item">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="os-item-img"
                        onError={(e) => { (e.target as HTMLImageElement).src = "https://via.placeholder.com/60"; }}
                      />
                      <div className="os-item-info">
                        <p className="os-item-name">{item.name}</p>
                        <p className="os-item-qty">Qty: {item.quantity}</p>
                      </div>
                      <span className="os-item-price">{formatPrice(item.price * item.quantity)}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
};

export default OrderStatusPage;
