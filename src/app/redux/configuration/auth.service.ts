import { auth, db } from "../../firebase";
import { signInWithPopup, signInWithRedirect, getRedirectResult, GoogleAuthProvider, signOut, createUserWithEmailAndPassword, signInWithEmailAndPassword } from "firebase/auth";
import {
  collection, doc, getDoc, setDoc, updateDoc, getDocs, addDoc, deleteDoc
} from "firebase/firestore";
import toast from "react-hot-toast";
import { store } from "../store";
import { setUser, updatePrimaryInformationS, updateAddress, PrimaryInformation, CustomerAddress } from "../slice/user";
import { setProducts } from "../slice/products";
import { BeautyProduct } from "../../types/product";
import { mockBeautyProducts } from "../../mock/mockProducts";
import { Order } from "../slice/paidOrders";
import { Notification, setNotifications } from "../slice/notification";

const provider = new GoogleAuthProvider();

/* ── Utility ── */
const getCurrentDateTime = (): string => {
  const now = new Date();
  return now.toISOString();
};

const splitFullNameBySpace = (name: string): string[] => name.split(" ");

const getInitials = (names: string[]): string =>
  `${(names[0]?.[0] || "").toUpperCase()}${(names[1]?.[0] || "").toUpperCase()}`;

function capitalizeFirst(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

/* ── Image to Base64 ── */
export const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = (error) => reject(error);
  });
};

/* ── Auth Service ── */
export class AuthService {
  constructor() {
    this.handleRedirectResult();
  }

  async handleRedirectResult() {
    try {
      const result = await getRedirectResult(auth);
      if (!result) return;
      
      const user = result.user;
      const providerData = user.providerData[0];
      const names = splitFullNameBySpace(providerData.displayName || "Beauty User");

      const userDocRef = doc(collection(db, "nerveaccount"), user.uid);
      const userSnapshot = await getDoc(userDocRef);

      const primaryInformation: PrimaryInformation = {
        firstName: capitalizeFirst(names[0] || ""),
        lastName: capitalizeFirst(names[1] || ""),
        email: providerData.email || "",
        phone: "",
        userType: "customer",
        nameInitials: getInitials(names),
        uniqueIdentifier: user.uid,
        photoUrl: providerData.photoURL || "",
        isLoggedIn: true,
        dateOfCreation: userSnapshot.exists() ? userSnapshot.data()?.user?.primaryInformation?.dateOfCreation || getCurrentDateTime() : getCurrentDateTime(),
      };

      if (!userSnapshot.exists()) {
        await setDoc(userDocRef, {
          user: { primaryInformation, address: {} },
          cart: [],
          orders: [],
        });
        toast.success(`Welcome to Pecky Beauty, ${primaryInformation.firstName}!`, {
          style: { background: "#C9748A", color: "#fff" },
        });
      } else {
        toast.success(`Welcome back, ${primaryInformation.firstName}!`, {
          style: { background: "#C9748A", color: "#fff" },
        });
      }

      store.dispatch(
        setUser({
          providerId: providerData.providerId || "",
          uid: user.uid,
          primaryInformation,
          address: userSnapshot.exists()
            ? userSnapshot.data()?.user?.address || undefined
            : undefined,
        })
      );
    } catch (error) {
      console.error("Redirect auth error:", error);
      toast.error("Authentication failed. Please try again.");
    }
  }

  /* ── Email Sign-up ── */
  async handleEmailSignUp(email: string, password: string, firstName: string, lastName: string) {
    try {
      const result = await createUserWithEmailAndPassword(auth, email, password);
      const user = result.user;

      const userDocRef = doc(collection(db, "nerveaccount"), user.uid);
      
      const primaryInformation: PrimaryInformation = {
        firstName: capitalizeFirst(firstName),
        lastName: capitalizeFirst(lastName),
        email: email,
        phone: "",
        userType: "customer",
        nameInitials: getInitials([firstName, lastName]),
        uniqueIdentifier: user.uid,
        photoUrl: "",
        isLoggedIn: true,
        dateOfCreation: getCurrentDateTime(),
      };

      await setDoc(userDocRef, {
        user: { primaryInformation, address: {} },
        cart: [],
        orders: [],
      });

      store.dispatch(
        setUser({
          providerId: "password",
          uid: user.uid,
          primaryInformation,
        })
      );

      toast.success(`Welcome to Pecky Beauty, ${primaryInformation.firstName}!`, {
        style: { background: "#C9748A", color: "#fff" },
      });
      return { success: true };
    } catch (err: any) {
      console.error("Email Sign-up error:", err);
      toast.error(err.message || "Failed to create account.", {
        style: { background: "#C9546A", color: "#fff" },
      });
      return null;
    }
  }

  /* ── Email Login ── */
  async handleEmailLogin(email: string, password: string) {
    try {
      const result = await signInWithEmailAndPassword(auth, email, password);
      const user = result.user;

      const userDocRef = doc(collection(db, "nerveaccount"), user.uid);
      const userSnapshot = await getDoc(userDocRef);

      if (!userSnapshot.exists()) {
        toast.error("Account data not found.", {
          style: { background: "#C9546A", color: "#fff" },
        });
        return null;
      }

      const data = userSnapshot.data();
      const primaryInformation: PrimaryInformation = {
        ...data.user.primaryInformation,
        isLoggedIn: true,
      };

      store.dispatch(
        setUser({
          providerId: "password",
          uid: user.uid,
          primaryInformation,
          address: data.user.address,
        })
      );

      toast.success(`Welcome back, ${primaryInformation.firstName}!`, {
        style: { background: "#C9748A", color: "#fff" },
      });
      return { success: true };
    } catch (err: any) {
      console.error("Email Sign-in error:", err);
      toast.error("Invalid email or password.", {
        style: { background: "#C9546A", color: "#fff" },
      });
      return null;
    }
  }

  /* ── Update Profile ── */
  async updateUserProfile(firstName: string, lastName: string, phone: string, address: CustomerAddress) {
    try {
      const currentUser = auth.currentUser;
      if (!currentUser) throw new Error("User not authenticated.");

      const userDocRef = doc(db, "nerveaccount", currentUser.uid);
      const userSnapshot = await getDoc(userDocRef);

      if (!userSnapshot.exists()) throw new Error("User document not found.");
      
      const currentData = userSnapshot.data();
      const updatedPrimaryInfo = {
        ...currentData.user.primaryInformation,
        firstName: capitalizeFirst(firstName),
        lastName: capitalizeFirst(lastName),
        phone: phone,
        nameInitials: getInitials([firstName, lastName])
      };

      await updateDoc(userDocRef, {
        "user.primaryInformation": updatedPrimaryInfo,
        "user.address": address
      });

      // Update local redux state
      store.dispatch(updatePrimaryInformationS(updatedPrimaryInfo));
      store.dispatch(updateAddress(address));

      toast.success("Profile updated successfully!", {
        style: { background: "#C9748A", color: "#fff" },
      });
      return { success: true };
    } catch (err: any) {
      console.error("Profile update error:", err);
      toast.error(err.message || "Failed to update profile.", {
        style: { background: "#C9546A", color: "#fff" },
      });
      return null;
    }
  }

  /* ── Google Sign-up ── */
  async handleGoogleSignin() {
    try {
      const result = await signInWithPopup(auth, provider);
      const user = result.user;
      const providerData = user.providerData[0];
      const names = splitFullNameBySpace(providerData.displayName || "Beauty User");

      const userDocRef = doc(collection(db, "nerveaccount"), user.uid);
      const userSnapshot = await getDoc(userDocRef);

      const primaryInformation: PrimaryInformation = {
        firstName: capitalizeFirst(names[0] || ""),
        lastName: capitalizeFirst(names[1] || ""),
        email: providerData.email || "",
        phone: "",
        userType: "customer",
        nameInitials: getInitials(names),
        uniqueIdentifier: user.uid,
        photoUrl: providerData.photoURL || "",
        isLoggedIn: true,
        dateOfCreation: getCurrentDateTime(),
      };

      if (!userSnapshot.exists()) {
        // New user — create document
        await setDoc(userDocRef, {
          user: { primaryInformation, address: {} },
          cart: [],
          orders: [],
        });
      }

      store.dispatch(
        setUser({
          providerId: providerData.providerId || "",
          uid: user.uid,
          primaryInformation,
          address: userSnapshot.exists()
            ? userSnapshot.data()?.user?.address || undefined
            : undefined,
        })
      );

      toast.success(`Welcome to Pecky Beauty, ${primaryInformation.firstName}!`, {
        style: { background: "#C9748A", color: "#fff" },
      });
      return { success: true };
    } catch (err: any) {
      console.error("Sign-up error:", err);
      // Fallback for COOP / Blocked popups
      if (err?.message?.includes("Cross-Origin-Opener-Policy") || err?.code === "auth/popup-blocked" || err?.message?.includes("window.closed")) {
        console.warn("Popup blocked, falling back to redirect...");
        await signInWithRedirect(auth, provider);
        return null;
      }
      toast.error("Failed to create account. Please try again.", {
        style: { background: "#C9546A", color: "#fff" },
      });
      return null;
    }
  }

  /* ── Google Login ── */
  async handleUserLogin() {
    try {
      const result = await signInWithPopup(auth, provider);
      const user = result.user;
      const providerData = user.providerData[0];

      const userDocRef = doc(collection(db, "nerveaccount"), user.uid);
      const userSnapshot = await getDoc(userDocRef);

      if (!userSnapshot.exists()) {
        toast.error("Account not found. Please sign up first.", {
          style: { background: "#C9546A", color: "#fff" },
        });
        return null;
      }

      const data = userSnapshot.data();
      const primaryInformation: PrimaryInformation = {
        ...data.user.primaryInformation,
        isLoggedIn: true,
      };

      store.dispatch(
        setUser({
          providerId: providerData.providerId || "",
          uid: user.uid,
          primaryInformation,
          address: data.user?.address,
        })
      );

      toast.success(`Welcome back, ${primaryInformation.firstName}!`, {
        style: { background: "#C9748A", color: "#fff" },
      });
      return { success: true };
    } catch (err: any) {
      console.error("Sign-in error:", err);
      // Fallback for COOP / Blocked popups
      if (err?.message?.includes("Cross-Origin-Opener-Policy") || err?.code === "auth/popup-blocked" || err?.message?.includes("window.closed")) {
        console.warn("Popup blocked, falling back to redirect...");
        await signInWithRedirect(auth, provider);
        return null;
      }
      toast.error("Login failed. Please try again.", {
        style: { background: "#C9546A", color: "#fff" },
      });
      return null;
    }
  }

  /* ── Google Logout ── */
  async handleUserLogout() {
    try {
      await signOut(auth);
      return true;
    } catch (err) {
      console.error("Logout error:", err);
      return false;
    }
  }

  /* ── Update Profile ── */
  async updatePrimaryInformation(data: Partial<PrimaryInformation>) {
    try {
      const currentUser = auth.currentUser;
      if (!currentUser) return;
      const userDocRef = doc(db, "nerveaccount", currentUser.uid);
      const snapshot = await getDoc(userDocRef);
      if (!snapshot.exists()) return;
      const current = snapshot.data().user.primaryInformation;
      await updateDoc(userDocRef, {
        "user.primaryInformation": { ...current, ...data },
      });
    } catch (err) {
      console.error("Update profile error:", err);
    }
  }

  /* ── Fetch all products from Firestore ── */
  async fetchAllProducts(): Promise<BeautyProduct[]> {
    try {
      const productsRef = collection(db, "nerves_products");
      const snapshot = await getDocs(productsRef);

      if (snapshot.empty) {
        // No products in DB — use mock data
        store.dispatch(setProducts(mockBeautyProducts));
        return mockBeautyProducts;
      }

      const products: BeautyProduct[] = snapshot.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<BeautyProduct, "id">),
      }));

      const combinedProducts = [...mockBeautyProducts, ...products];

      store.dispatch(setProducts(combinedProducts));
      return combinedProducts;
    } catch (err) {
      console.error("Fetch products error:", err);
      // Fallback to mock data
      store.dispatch(setProducts(mockBeautyProducts));
      return mockBeautyProducts;
    }
  }

  /* ── Admin: Add product (Base64 image) ── */
  async addProduct(product: Omit<BeautyProduct, "id">): Promise<string | null> {
    try {
      const currentUser = auth.currentUser;
      if (!currentUser) {
        toast.error("Not authenticated.");
        return null;
      }

      const productsRef = collection(db, "nerves_products");
      const docRef = await addDoc(productsRef, {
        ...product,
        createdAt: getCurrentDateTime(),
      });

      toast.success("Product added successfully!", {
        style: { background: "#5A9A6F", color: "#fff" },
      });
      return docRef.id;
    } catch (err: any) {
      console.error("Add product error:", err);
      toast.error(`Failed to add product: ${err.message}`);
      return null;
    }
  }

  /* ── Admin: Update product ── */
  async updateProduct(id: string, data: Partial<BeautyProduct>): Promise<boolean> {
    try {
      const docRef = doc(db, "nerves_products", id);
      await updateDoc(docRef, data as any);
      toast.success("Product updated!", {
        style: { background: "#5A9A6F", color: "#fff" },
      });
      return true;
    } catch (err: any) {
      console.error("Update product error:", err);
      toast.error(`Failed to update: ${err.message}`);
      return false;
    }
  }

  /* ── Admin: Delete product ── */
  async deleteProduct(id: string): Promise<boolean> {
    try {
      const docRef = doc(db, "nerves_products", id);
      await deleteDoc(docRef);
      toast.success("Product deleted.", {
        style: { background: "#5A9A6F", color: "#fff" },
      });
      return true;
    } catch (err: any) {
      console.error("Delete product error:", err);
      toast.error(`Failed to delete: ${err.message}`);
      return false;
    }
  }

  /* ── Create order ── */
  async createOrder(order: Omit<Order, "id">): Promise<string | null> {
    try {
      const ordersRef = collection(db, "nerves_orders");
      const docRef = await addDoc(ordersRef, order);
      return docRef.id;
    } catch (err: any) {
      console.error("Create order error:", err);
      return null;
    }
  }

  /* ── Fetch user orders ── */
  async fetchUserOrders(uid: string): Promise<Order[]> {
    try {
      const ordersRef = collection(db, "nerves_orders");
      const snapshot = await getDocs(ordersRef);
      return snapshot.docs
        .map((d) => ({ id: d.id, ...(d.data() as Omit<Order, "id">) }))
        .filter((o) => o.shippingDetails?.email === uid);
    } catch (err) {
      console.error("Fetch orders error:", err);
      return [];
    }
  }

  /* ── Admin: Fetch all orders ── */
  async fetchAllOrders(): Promise<Order[]> {
    try {
      const ordersRef = collection(db, "nerves_orders");
      const snapshot = await getDocs(ordersRef);
      return snapshot.docs
        .map((d) => ({ id: d.id, ...(d.data() as Omit<Order, "id">) }))
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    } catch (err) {
      console.error("Fetch all orders error:", err);
      return [];
    }
  }

  /* ── Admin: Update order status ── */
  async updateOrderStatusInDb(orderId: string, status: string): Promise<boolean> {
    try {
      const orderRef = doc(db, "nerves_orders", orderId);
      const orderSnap = await getDoc(orderRef);
      
      await updateDoc(orderRef, {
        status,
        updatedAt: new Date().toISOString()
      });
      
      // Notify the customer
      if (orderSnap.exists()) {
        const orderData = orderSnap.data();
        const email = orderData.shippingDetails?.email;
        if (email) {
          const notification: Omit<Notification, "id"> & { userId: string } = {
            userId: email,
            type: "info",
            title: "Order Status Updated",
            message: `Your order #${orderData.orderId?.substring(0, 8)} is now ${status}.`,
            isRead: false,
            createdAt: new Date().toISOString(),
            actionUrl: "/order-status",
            actionText: "Track Order"
          };
          await addDoc(collection(db, "nerves_notifications"), notification);
        }
      }

      return true;
    } catch (err: any) {
      console.error("Update order status error:", err);
      throw err;
    }
  }

  /* ── Notifications ── */
  async fetchNotifications(email: string) {
    try {
      const notificationsRef = collection(db, "nerves_notifications");
      const snapshot = await getDocs(notificationsRef);
      const notifications: Notification[] = snapshot.docs
        .map(d => ({ id: d.id, ...(d.data() as Omit<Notification, "id">) }))
        .filter((n: any) => n.userId === email)
        .sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
      
      store.dispatch(setNotifications(notifications));
      return notifications;
    } catch (err) {
      console.error("Fetch notifications error:", err);
      return [];
    }
  }

  async markNotificationRead(id: string) {
    try {
      const docRef = doc(db, "nerves_notifications", id);
      await updateDoc(docRef, { isRead: true });
    } catch (err) {
      console.error("Mark notification read error:", err);
    }
  }

  async deleteNotification(id: string) {
    try {
      const docRef = doc(db, "nerves_notifications", id);
      await deleteDoc(docRef);
    } catch (err) {
      console.error("Delete notification error:", err);
    }
  }

  /* ── Legacy: fetch all listed items (used by old product pages) ── */
  async fetchAllListedItems() {
    return this.fetchAllProducts();
  }

  /* ── Legacy: addMyItem ── */
  async addMyItem(product: any) {
    return this.addProduct(product);
  }

  /* ── Legacy: deleteMyItem ── */
  async deleteMyItem(id: string) {
    return this.deleteProduct(id);
  }
}

export const authService = new AuthService();