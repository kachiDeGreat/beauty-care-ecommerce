// import { auth } from "../../firebase";
// import { store } from "../store";
// import { addSale, SaleItem } from "../slice/sales";
// import { authService } from "./auth.service";

export class SalesService {
  async createSaleFromOrder(order: any) {
    return true;
  }

  getSalesForCurrentUser() {
    return [];
  }

  addTestSales() {
    // no-op
  }

  loadSalesFromStorage() {
    return [];
  }

  clearAllSales() {
    // no-op
  }
}

export const salesService = new SalesService();
