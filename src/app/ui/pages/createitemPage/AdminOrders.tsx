import React, { useState, useEffect } from "react";
import { Order, OrderStatus } from "../../../redux/slice/paidOrders";
import { authService } from "../../../redux/configuration/auth.service";
import { Loader, Package, Calendar } from "lucide-react";
import toast from "react-hot-toast";
import styles from "./AdminOrders.module.css";

const AdminOrders: React.FC = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<OrderStatus | "all">("all");

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    setLoading(true);
    const fetched = await authService.fetchAllOrders();
    setOrders(fetched);
    setLoading(false);
  };

  const handleStatusChange = async (orderId: string, newStatus: OrderStatus) => {
    toast.promise(
      authService.updateOrderStatusInDb(orderId, newStatus),
      {
        loading: "Updating status...",
        success: `Order marked as ${newStatus}.`,
        error: "Failed to update order status.",
      },
      {
        style: { background: "#5A9A6F", color: "#fff" },
      }
    ).then(() => {
      setOrders(orders.map(o => o.id === orderId ? { ...o, status: newStatus } : o));
    }).catch(() => {});
  };

  const filteredOrders = filter === "all" ? orders : orders.filter(o => o.status === filter);

  if (loading) {
    return (
      <div className={styles.loaderContainer}>
        <Loader size={32} className="auth-spinner" />
        <p>Loading Orders...</p>
      </div>
    );
  }

  return (
    <div className={styles.ordersContainer}>
      <div className={styles.header}>
        <div>
          <h2 className={styles.title}>Order Management</h2>
          <p className={styles.subtitle}>Track and fulfill customer orders.</p>
        </div>
        <div className={styles.filters}>
          <select 
            value={filter} 
            onChange={(e) => setFilter(e.target.value as OrderStatus | "all")}
            className={styles.filterSelect}
          >
            <option value="all">All Orders</option>
            <option value="pending">Pending</option>
            <option value="confirmed">Confirmed</option>
            <option value="shipped">Shipped</option>
            <option value="delivered">Delivered</option>
          </select>
        </div>
      </div>

      {filteredOrders.length === 0 ? (
        <div className={styles.emptyState}>
          <Package size={48} className={styles.emptyIcon} />
          <h3>No Orders Found</h3>
          <p>There are currently no orders matching this filter.</p>
        </div>
      ) : (
        <div className={styles.tableWrapper}>
          <table className={styles.ordersTable}>
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Customer</th>
                <th>Date</th>
                <th>Total</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredOrders.map(order => (
                <tr key={order.id}>
                  <td>
                    <span className={styles.orderId}>#{order.orderId.substring(0, 8)}</span>
                  </td>
                  <td>
                    <div className={styles.customerInfo}>
                      <span className={styles.customerName}>
                        {order.shippingDetails?.firstName} {order.shippingDetails?.lastName}
                      </span>
                      <span className={styles.customerEmail}>{order.shippingDetails?.email}</span>
                    </div>
                  </td>
                  <td>
                    <div className={styles.dateInfo}>
                      <Calendar size={14} />
                      {new Date(order.createdAt).toLocaleDateString()}
                    </div>
                  </td>
                  <td>
                    <span className={styles.totalPrice}>
                      ₦{order.total.toLocaleString()}
                    </span>
                  </td>
                  <td>
                    <span className={`${styles.badge} ${styles[order.status]}`}>
                      {order.status}
                    </span>
                  </td>
                  <td>
                    <select
                      className={styles.actionSelect}
                      value={order.status}
                      onChange={(e) => handleStatusChange(order.id, e.target.value as OrderStatus)}
                    >
                      <option value="pending">Pending</option>
                      <option value="confirmed">Confirm Order</option>
                      <option value="shipped">Mark Shipped</option>
                      <option value="delivered">Mark Delivered</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default AdminOrders;
