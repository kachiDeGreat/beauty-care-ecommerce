import { useEffect } from "react";
import { authService } from "../redux/configuration/auth.service";

/**
 * ProductInitializer — Runs once on app boot.
 * Fetches all beauty products from Firestore (falls back to mock data).
 */
export const ProductInitializer = () => {

  useEffect(() => {
    authService.fetchAllProducts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return null;
};

export default ProductInitializer;
