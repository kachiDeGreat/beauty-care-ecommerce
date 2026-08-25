import { useEffect } from "react";
import { useDispatch } from "react-redux";
import { setProducts } from "../redux/slice/products";
import { authService } from "../redux/configuration/auth.service";

/**
 * ProductInitializer — Runs once on app boot.
 * Fetches all beauty products from Firestore (falls back to mock data).
 */
export const ProductInitializer = () => {
  const dispatch = useDispatch();

  useEffect(() => {
    authService.fetchAllProducts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return null;
};

export default ProductInitializer;
