import { useEffect } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import useAuthStore, { useCustomerAuthStore } from "./store/authStore";
import useThemeStore from "./store/themeStore";

import Landing from "./pages/landing/Landing";
import Login from "./pages/auth/Login";
import Privacy from "./pages/legal/Privacy";
import Terms from "./pages/legal/Terms";
import CustomerLogin from "./pages/customer-portal/CustomerLogin";

import Layout from "./components/Layout";
import Dashboard from "./pages/owner/Dashboard";
import CreateInvoice from "./pages/billing/CreateInvoice";
import Invoices from "./pages/invoices/Invoices";
import Inventory from "./pages/inventory/Inventory";
import Customers from "./pages/customers/Customers";
import PriceManager from "./pages/pricing/PriceManager";
import OrderRequests from "./pages/orders/OrderRequests";

import CustomerLayout from "./pages/customer-portal/CustomerLayout";
import CustomerProducts from "./pages/customer-portal/CustomerProducts";
import CustomerInvoices from "./pages/customer-portal/CustomerInvoices";
import CustomerOrders from "./pages/customer-portal/CustomerOrders";
import CustomerAccount from "./pages/customer-portal/CustomerAccount";

const ProtectedRoute = ({ children }) => {
  const { isAuthenticated } = useAuthStore();
  return isAuthenticated ? children : <Navigate to="/login" replace />;
};

const CustomerRoute = ({ children }) => {
  const { isAuthenticated } = useCustomerAuthStore();
  return isAuthenticated ? children : <Navigate to="/customer/login" replace />;
};

export default function App() {
  const { theme } = useThemeStore();

  useEffect(() => {
    const root = document.documentElement;
    if (theme === "light") {
      root.classList.add("light-mode");
      root.classList.remove("dark-mode");
    } else {
      root.classList.remove("light-mode");
      root.classList.add("dark-mode");
    }
  }, [theme]);

  const toastStyle = theme === "light"
    ? { background:"#fff", color:"#0f0f1a", border:"0.5px solid rgba(0,0,0,0.1)", fontSize:"13px", fontWeight:"500" }
    : { background:"#111120", color:"white", border:"0.5px solid rgba(255,255,255,0.1)", fontSize:"13px", fontWeight:"500" };

  return (
    <BrowserRouter>
      <Toaster position="top-right" toastOptions={{ duration:3000, style:toastStyle }} />
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/privacy" element={<Privacy />} />
        <Route path="/terms" element={<Terms />} />
        <Route path="/customer/login" element={<CustomerLogin />} />

        <Route path="/" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="billing"   element={<CreateInvoice />} />
          <Route path="invoices"  element={<Invoices />} />
          <Route path="inventory" element={<Inventory />} />
          <Route path="customers" element={<Customers />} />
          <Route path="pricing"   element={<PriceManager />} />
          <Route path="orders"    element={<OrderRequests />} />
        </Route>

        <Route path="/customer" element={<CustomerRoute><CustomerLayout /></CustomerRoute>}>
          <Route index element={<Navigate to="/customer/products" replace />} />
          <Route path="products" element={<CustomerProducts />} />
          <Route path="invoices" element={<CustomerInvoices />} />
          <Route path="orders"   element={<CustomerOrders />} />
          <Route path="account"  element={<CustomerAccount />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}