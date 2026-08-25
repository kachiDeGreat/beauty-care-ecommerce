import React, { useState, useRef, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { RootState } from "../../../redux/store";
import { BeautyProduct, BeautyCategory, CATEGORY_LABELS } from "../../../types/product";
import { addProduct, updateProduct, removeProduct } from "../../../redux/slice/products";
import { authService, fileToBase64 } from "../../../redux/configuration/auth.service";
import { toast, Toaster } from "react-hot-toast";
import {
  Plus, Edit, Trash2, Upload, Eye, EyeOff, X, Package,
  ShoppingBag, Star, TrendingUp, Image as ImageIcon, Save, Loader
} from "lucide-react";
import styles from "./CreateItemPage.module.css";
import AdminOrders from "./AdminOrders";

const CATEGORIES: BeautyCategory[] = ["skincare", "cosmetics", "haircare", "fragrances", "bodycare", "tools"];

const EMPTY_FORM: Omit<BeautyProduct, "id" | "createdAt"> = {
  name: "", slug: "", price: 0, discountPrice: undefined, discountPercentage: 0,
  category: "skincare", image: "", description: "", ingredients: [], howToUse: "",
  rating: 0, reviewCount: 0, stock: 0, isNew: false, isFeatured: false,
};

const formatPrice = (n: number) =>
  new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", minimumFractionDigits: 0 }).format(n);

const CreateItemPage: React.FC = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const user = useSelector((state: RootState) => state.user.primaryInformation);
  const products = useSelector((state: RootState) => state.products.items);

  const [view, setView] = useState<"dashboard" | "form" | "orders">("dashboard");
  const [formData, setFormData] = useState<Omit<BeautyProduct, "id" | "createdAt">>(EMPTY_FORM);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [imagePreview, setImagePreview] = useState("");
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [ingredientInput, setIngredientInput] = useState("");
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  // Admin guard
  useEffect(() => {
    if (!user) { navigate("/login"); return; }
    if (user.userType !== "admin") {
      toast.error("Admin access required.");
      navigate("/");
    }
  }, [user, navigate]);

  // Stats
  const totalProducts = products.length;
  const totalStock = products.reduce((s, p) => s + p.stock, 0);
  const featuredCount = products.filter((p) => p.isFeatured).length;
  const avgRating = products.length ? (products.reduce((s, p) => s + p.rating, 0) / products.length).toFixed(1) : "0";

  /* ── Image Upload → Base64 ── */
  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image must be under 5MB.");
      return;
    }
    setUploading(true);
    try {
      const base64 = await fileToBase64(file);
      setFormData((prev) => ({ ...prev, image: base64 }));
      setImagePreview(base64);
    } catch {
      toast.error("Failed to process image.");
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  /* ── Form Handlers ── */
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    const checked = (e.target as HTMLInputElement).checked;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : type === "number" ? Number(value) : value,
    }));
  };

  const generateSlug = () => {
    const slug = formData.name.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "");
    setFormData((prev) => ({ ...prev, slug }));
  };

  const addIngredient = () => {
    if (!ingredientInput.trim()) return;
    setFormData((prev) => ({ ...prev, ingredients: [...(prev.ingredients || []), ingredientInput.trim()] }));
    setIngredientInput("");
  };

  const removeIngredient = (i: number) => {
    setFormData((prev) => ({ ...prev, ingredients: prev.ingredients?.filter((_, idx) => idx !== i) }));
  };

  /* ── Submit ── */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) { toast.error("Product name is required."); return; }
    if (!formData.image) { toast.error("Please upload a product image."); return; }
    if (formData.price <= 0) { toast.error("Price must be greater than 0."); return; }

    setSubmitting(true);
    try {
      if (editingId) {
        const updated: BeautyProduct = { ...formData, id: editingId, createdAt: new Date().toISOString() };
        await authService.updateProduct(editingId, updated);
        dispatch(updateProduct(updated));
        toast.success("Product updated!");
      } else {
        const newProduct: Omit<BeautyProduct, "id"> = { ...formData, createdAt: new Date().toISOString() };
        const id = await authService.addProduct(newProduct);
        if (id) {
          dispatch(addProduct({ ...newProduct, id }));
        }
      }
      resetForm();
      setView("dashboard");
    } catch (err) {
      toast.error("Failed to save product.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (product: BeautyProduct) => {
    setFormData({
      name: product.name, slug: product.slug, price: product.price,
      discountPrice: product.discountPrice, discountPercentage: product.discountPercentage || 0,
      category: product.category, image: product.image, description: product.description,
      ingredients: product.ingredients || [], howToUse: product.howToUse || "",
      rating: product.rating, reviewCount: product.reviewCount,
      stock: product.stock, isNew: product.isNew || false, isFeatured: product.isFeatured || false,
    });
    setImagePreview(product.image);
    setEditingId(product.id);
    setView("form");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id: string) => {
    const ok = await authService.deleteProduct(id);
    if (ok) { dispatch(removeProduct(id)); }
    setDeleteConfirmId(null);
  };

  const resetForm = () => {
    setFormData(EMPTY_FORM);
    setImagePreview("");
    setEditingId(null);
    setIngredientInput("");
    setShowPreview(false);
  };

  if (!user || user.userType !== "admin") return null;

  return (
    <div className={`page-wrapper ${styles.adminPage}`}>
      <Toaster position="top-right" />

      {/* ── Admin Header ── */}
      <div className={styles.adminHeader}>
        <div className="container">
          <div className={styles.adminHeaderInner}>
            <div>
              <h1 className={styles.adminTitle}>✦ Admin Dashboard</h1>
              <p className={styles.adminSubtitle}>Welcome back, {user.firstName}</p>
            </div>
            <div className={styles.adminHeaderActions}>
              <button
                className={`btn ${view === "dashboard" ? "btn-primary" : "btn-secondary"}`}
                onClick={() => { setView("dashboard"); resetForm(); }}
              >
                <Package size={16} /> Products
              </button>
              <button
                className={`btn ${view === "form" ? "btn-primary" : "btn-secondary"}`}
                onClick={() => { setView("form"); resetForm(); }}
              >
                <Plus size={16} /> Add Product
              </button>
              <button
                className={`btn ${view === "orders" ? "btn-primary" : "btn-secondary"}`}
                onClick={() => { setView("orders"); resetForm(); }}
              >
                <ShoppingBag size={16} /> Orders
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="container" style={{ paddingTop: 32, paddingBottom: 80 }}>
        {/* ── Stats ── */}
        <div className={styles.statsGrid}>
          {[
            { icon: <Package size={24} />, label: "Total Products", value: totalProducts },
            { icon: <ShoppingBag size={24} />, label: "Total Stock", value: totalStock },
            { icon: <Star size={24} />, label: "Featured", value: featuredCount },
            { icon: <TrendingUp size={24} />, label: "Avg Rating", value: `${avgRating}★` },
          ].map((stat) => (
            <div key={stat.label} className={styles.statCard}>
              <div className={styles.statIcon}>{stat.icon}</div>
              <div>
                <p className={styles.statValue}>{stat.value}</p>
                <p className={styles.statLabel}>{stat.label}</p>
              </div>
            </div>
          ))}
        </div>

        {/* ── ORDERS VIEW ── */}
        {view === "orders" && (
          <div style={{ marginTop: 24 }}>
            <AdminOrders />
          </div>
        )}

        {/* ── DASHBOARD VIEW ── */}
        {view === "dashboard" && (
          <div className={styles.productTable}>
            <div className={styles.tableHeader}>
              <h2 className={styles.tableTitle}>All Products ({totalProducts})</h2>
            </div>
            {products.length === 0 ? (
              <div className="empty-state">
                <div className="empty-state-icon"><Package size={48} color="#C9748A"/></div>
                <h3 className="empty-state-title">No products yet</h3>
                <p className="empty-state-text">Add your first beauty product to get started.</p>
                <button className="btn btn-primary" onClick={() => setView("form")} style={{ marginTop: 16 }}>
                  <Plus size={16} /> Add First Product
                </button>
              </div>
            ) : (
              <div className={styles.tableGrid}>
                {products.map((product) => (
                  <div key={product.id} className={styles.productRow}>
                    <img
                      src={product.image}
                      alt={product.name}
                      className={styles.productThumb}
                      onError={(e) => { (e.target as HTMLImageElement).src = "https://via.placeholder.com/60x60?text=Image"; }}
                    />
                    <div className={styles.productRowInfo}>
                      <p className={styles.productRowName}>{product.name}</p>
                      <p className={styles.productRowCategory}>{CATEGORY_LABELS[product.category]}</p>
                    </div>
                    <div className={styles.productRowMeta}>
                      <span className={styles.productRowPrice}>{formatPrice(product.price)}</span>
                      <span className={styles.productRowStock}>Stock: {product.stock}</span>
                    </div>
                    <div className={styles.productRowBadges}>
                      {product.isFeatured && <span className="badge badge-new">Featured</span>}
                      {product.isNew && <span className="badge badge-sale">New</span>}
                      {product.stock === 0 && <span className="badge badge-out-of-stock">Out of Stock</span>}
                    </div>
                    <div className={styles.productRowActions}>
                      <button
                        className={styles.actionBtn}
                        onClick={() => handleEdit(product)}
                        title="Edit product"
                      >
                        <Edit size={16} />
                      </button>
                      <button
                        className={`${styles.actionBtn} ${styles.actionBtnDelete}`}
                        onClick={() => setDeleteConfirmId(product.id)}
                        title="Delete product"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ── FORM VIEW ── */}
        {view === "form" && (
          <div className={styles.formContainer}>
            <div className={styles.formHeader}>
              <h2 className={styles.formTitle}>
                {editingId ? "Edit Product" : "Add New Product"}
              </h2>
              <div className={styles.formHeaderActions}>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => setShowPreview(!showPreview)}
                >
                  {showPreview ? <EyeOff size={16} /> : <Eye size={16} />}
                  {showPreview ? "Hide" : "Preview"}
                </button>
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => { setView("dashboard"); resetForm(); }}>
                  <X size={16} /> Cancel
                </button>
              </div>
            </div>

            <form onSubmit={handleSubmit} className={styles.form}>
              <div className={styles.formGrid}>
                {/* Left Column */}
                <div className={styles.formLeft}>
                  {/* Image Upload */}
                  <div className={styles.formSection}>
                    <h3 className={styles.sectionTitle}>Product Image</h3>
                    <div
                      className={`${styles.imageUploadArea} ${uploading ? styles.imageUploading : ""}`}
                      onClick={() => fileInputRef.current?.click()}
                    >
                      {imagePreview ? (
                        <>
                          <img src={imagePreview} alt="Preview" className={styles.imagePreview} />
                          <div className={styles.imageOverlay}>
                            <Upload size={24} />
                            <span>Change Image</span>
                          </div>
                        </>
                      ) : (
                        <div className={styles.imageEmpty}>
                          {uploading ? <Loader size={32} className={styles.spinner} /> : <ImageIcon size={32} />}
                          <p>{uploading ? "Processing..." : "Click to upload image"}</p>
                          <span>JPG, PNG, WEBP — Max 5MB</span>
                          <span className={styles.base64Note}>Image saved as Base64 in Firestore</span>
                        </div>
                      )}
                    </div>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleImageUpload}
                      style={{ display: "none" }}
                    />
                  </div>

                  {/* Flags */}
                  <div className={styles.formSection}>
                    <h3 className={styles.sectionTitle}>Product Flags</h3>
                    <div className={styles.flagsGrid}>
                      <label className={styles.flagOption}>
                        <input type="checkbox" name="isNew" checked={formData.isNew} onChange={handleChange} />
                        <span>Mark as New</span>
                      </label>
                      <label className={styles.flagOption}>
                        <input type="checkbox" name="isFeatured" checked={formData.isFeatured} onChange={handleChange} />
                        <span>Featured Product</span>
                      </label>
                    </div>
                  </div>
                </div>

                {/* Right Column */}
                <div className={styles.formRight}>
                  <div className={styles.formSection}>
                    <h3 className={styles.sectionTitle}>Basic Information</h3>
                    <div className={styles.fieldGroup}>
                      <div className="form-group">
                        <label className="form-label">Product Name *</label>
                        <input name="name" value={formData.name} onChange={handleChange} onBlur={generateSlug}
                          className="form-input" placeholder="e.g. Hydrating Rose Serum" required />
                      </div>
                      <div className="form-group">
                        <label className="form-label">Slug (auto-generated)</label>
                        <input name="slug" value={formData.slug} onChange={handleChange}
                          className="form-input" placeholder="hydrating-rose-serum" />
                      </div>
                      <div className="form-group">
                        <label className="form-label">Category *</label>
                        <select name="category" value={formData.category} onChange={handleChange} className="form-input form-select" required>
                          {CATEGORIES.map((cat) => (
                            <option key={cat} value={cat}>{CATEGORY_LABELS[cat]}</option>
                          ))}
                        </select>
                      </div>
                      <div className={styles.priceRow}>
                        <div className="form-group">
                          <label className="form-label">Price (₦) *</label>
                          <input name="price" type="number" min="0" value={formData.price} onChange={handleChange}
                            className="form-input" placeholder="15000" required />
                        </div>
                        <div className="form-group">
                          <label className="form-label">Discount Price (₦)</label>
                          <input name="discountPrice" type="number" min="0" value={formData.discountPrice || ""} onChange={handleChange}
                            className="form-input" placeholder="12000" />
                        </div>
                        <div className="form-group">
                          <label className="form-label">Stock Qty *</label>
                          <input name="stock" type="number" min="0" value={formData.stock} onChange={handleChange}
                            className="form-input" placeholder="50" required />
                        </div>
                      </div>
                      <div className="form-group">
                        <label className="form-label">Description *</label>
                        <textarea name="description" value={formData.description} onChange={handleChange as any}
                          className="form-input form-textarea" rows={4}
                          placeholder="Write a compelling product description..." required />
                      </div>
                    </div>
                  </div>

                  <div className={styles.formSection}>
                    <h3 className={styles.sectionTitle}>Ingredients</h3>
                    <div className={styles.ingredientInput}>
                      <input
                        type="text"
                        value={ingredientInput}
                        onChange={(e) => setIngredientInput(e.target.value)}
                        onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addIngredient(); } }}
                        className="form-input"
                        placeholder="Type ingredient & press Enter or Add"
                      />
                      <button type="button" className="btn btn-secondary btn-sm" onClick={addIngredient}>Add</button>
                    </div>
                    <div className={styles.ingredientTags}>
                      {(formData.ingredients || []).map((ing, i) => (
                        <span key={i} className={styles.ingredientTag}>
                          {ing}
                          <button type="button" onClick={() => removeIngredient(i)}><X size={12} /></button>
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className={styles.formSection}>
                    <h3 className={styles.sectionTitle}>How to Use</h3>
                    <div className="form-group">
                      <textarea name="howToUse" value={formData.howToUse} onChange={handleChange as any}
                        className="form-input form-textarea" rows={3}
                        placeholder="Application instructions for the customer..." />
                    </div>
                  </div>

                  <button type="submit" className={`btn btn-primary ${styles.submitBtn}`} disabled={submitting}>
                    {submitting ? <><Loader size={18} className={styles.spinner} /> Saving...</> : <><Save size={18} /> {editingId ? "Update Product" : "Save Product"}</>}
                  </button>
                </div>
              </div>
            </form>
          </div>
        )}
      </div>

      {/* ── Delete Confirm Modal ── */}
      {deleteConfirmId && (
        <>
          <div className="overlay" onClick={() => setDeleteConfirmId(null)} />
          <div className={styles.deleteModal}>
            <div className={styles.deleteIcon}><Trash2 size={32} /></div>
            <h3>Delete this product?</h3>
            <p>This action cannot be undone. The product will be removed permanently.</p>
            <div className={styles.deleteActions}>
              <button className="btn btn-ghost" onClick={() => setDeleteConfirmId(null)}>Cancel</button>
              <button className="btn btn-primary" style={{ background: "var(--color-error)" }}
                onClick={() => handleDelete(deleteConfirmId)}>
                Yes, Delete
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default CreateItemPage;
