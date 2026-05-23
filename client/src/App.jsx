import { useEffect, lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import useAuthStore, { useCustomerAuthStore } from "./store/authStore";
import useThemeStore from "./store/themeStore";
import ErrorBoundary from "./components/ErrorBoundary";
import PWAInstall from "./components/PWAInstall";

import Landing from "./pages/landing/Landing";
import Login from "./pages/auth/Login";
import Privacy from "./pages/legal/Privacy";
import Terms from "./pages/legal/Terms";
import CustomerLogin from "./pages/customer-portal/CustomerLogin";

import Layout from "./components/Layout";
const Dashboard = lazy(() => import("./pages/owner/Dashboard"));
const CreateInvoice = lazy(() => import("./pages/billing/CreateInvoice"));
const Invoices = lazy(() => import("./pages/invoices/Invoices"));
const Inventory = lazy(() => import("./pages/inventory/Inventory"));
import Customers from "./pages/customers/Customers";
import PriceManager from "./pages/pricing/PriceManager";
const Analytics = lazy(() => import("./pages/analytics/Analytics"));
import ReceiptGenerator from "./pages/receipts/ReceiptGenerator";
import OrderRequests from "./pages/orders/OrderRequests";

import CustomerLayout from "./pages/customer-portal/CustomerLayout";
import CustomerProducts from "./pages/customer-portal/CustomerProducts";
import CustomerInvoices from "./pages/customer-portal/CustomerInvoices";
import CustomerOrders from "./pages/customer-portal/CustomerOrders";
import CustomerAccount from "./pages/customer-portal/CustomerAccount";

const PublicRoute = ({ children }) => {
  const { isAuthenticated } = useAuthStore();
  if (isAuthenticated) return <Navigate to="/dashboard" replace />;
  return children;
};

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
    document.documentElement.classList.toggle("light-mode", theme === "light");
  }, [theme]);

  const toastStyle = theme === "light"
    ? { background:"#fff",color:"#111118",border:"0.5px solid rgba(0,0,0,0.1)",fontSize:"13px",fontWeight:"500",borderRadius:"10px" }
    : { background:"#111120",color:"white",border:"0.5px solid rgba(255,255,255,0.1)",fontSize:"13px",fontWeight:"500",borderRadius:"10px" };

  return (
    <ErrorBoundary>
      <BrowserRouter>
        <PWAInstall />
      <Toaster position="top-right" toastOptions={{ duration:3000, style:toastStyle }} />
        <Suspense fallback={<div style={{display:"flex",alignItems:"center",justifyContent:"center",height:"100vh",background:"var(--bg)"}}><div style={{width:32,height:32,borderRadius:"50%",border:"3px solid #ea580c",borderTopColor:"transparent",animation:"spin 0.7s linear infinite"}}/><style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style></div>}><Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="/terms" element={<Terms />} />
          <Route path="/customer/login" element={<CustomerLogin />} />

          <Route path="/" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
            <Route path="dashboard" element={<ErrorBoundary><Dashboard /></ErrorBoundary>} />
            <Route path="billing"   element={<ErrorBoundary><CreateInvoice /></ErrorBoundary>} />
            <Route path="invoices"  element={<ErrorBoundary><Invoices /></ErrorBoundary>} />
            <Route path="inventory" element={<ErrorBoundary><Inventory /></ErrorBoundary>} />
            <Route path="customers" element={<ErrorBoundary><Customers /></ErrorBoundary>} />
            <Route path="pricing"   element={<ErrorBoundary><PriceManager /></ErrorBoundary>} />
            <Route path="analytics" element={<ErrorBoundary><Analytics /></ErrorBoundary>} />
            <Route path="orders"    element={<ErrorBoundary><OrderRequests /></ErrorBoundary>} />
            <Route path="receipts"  element={<ErrorBoundary><ReceiptGenerator /></ErrorBoundary>} />
          </Route>

          <Route path="/customer" element={<CustomerRoute><CustomerLayout /></CustomerRoute>}>
            <Route index element={<Navigate to="/customer/products" replace />} />
            <Route path="products" element={<ErrorBoundary><CustomerProducts /></ErrorBoundary>} />
            <Route path="invoices" element={<ErrorBoundary><CustomerInvoices /></ErrorBoundary>} />
            <Route path="orders"   element={<ErrorBoundary><CustomerOrders /></ErrorBoundary>} />
            <Route path="account"  element={<ErrorBoundary><CustomerAccount /></ErrorBoundary>} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes></Suspense>
      </BrowserRouter>
    </ErrorBoundary>
  );
}