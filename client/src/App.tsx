import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AdminShell } from "@/components/admin/AdminShell";
import { StoreProvider } from "@/context/StoreContext";
import { AboutPage } from "@/pages/AboutPage";
import { AccountPage } from "@/pages/AccountPage";
import { BrandsPage } from "@/pages/BrandsPage";
import { CartPage } from "@/pages/CartPage";
import { CatalogPage } from "@/pages/CatalogPage";
import { CategoryPage } from "@/pages/CategoryPage";
import { CheckoutPage } from "@/pages/CheckoutPage";
import { ContactPage } from "@/pages/ContactPage";
import { HomePage } from "@/pages/HomePage";
import { LoginPage } from "@/pages/LoginPage";
import { PrivacyPolicyPage } from "@/pages/PrivacyPolicyPage";
import { ProductDetailPage } from "@/pages/ProductDetailPage";
import { RegisterPage } from "@/pages/RegisterPage";
import { RequestQuotePage } from "@/pages/RequestQuotePage";
import { ReturnsPage } from "@/pages/ReturnsPage";
import { SellYourDevicePage } from "@/pages/SellYourDevicePage";
import { ServicesPage } from "@/pages/ServicesPage";
import { TermsPage } from "@/pages/TermsPage";
import { TrackOrderPage } from "@/pages/TrackOrderPage";
import { WishlistPage } from "@/pages/WishlistPage";
import { AdminBroadcastsPage } from "@/pages/admin/AdminBroadcastsPage";
import { AdminCustomersPage } from "@/pages/admin/AdminCustomersPage";
import { AdminDashboardPage } from "@/pages/admin/AdminDashboardPage";
import { AdminInventoryPage } from "@/pages/admin/AdminInventoryPage";
import { AdminLoginPage } from "@/pages/admin/AdminLoginPage";
import { AdminOrdersPage } from "@/pages/admin/AdminOrdersPage";
import { AdminProductsPage } from "@/pages/admin/AdminProductsPage";
import { AdminSellRequestsPage } from "@/pages/admin/AdminSellRequestsPage";
import { AdminServiceBookingsPage } from "@/pages/admin/AdminServiceBookingsPage";
import { AdminSettingsPage } from "@/pages/admin/AdminSettingsPage";

export function App() {
  return (
    <BrowserRouter>
      <StoreProvider>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/catalog" element={<CatalogPage />} />
          <Route path="/category/:slug" element={<CategoryPage />} />
          <Route path="/products/:slug" element={<ProductDetailPage />} />
          <Route path="/brands" element={<BrandsPage />} />
          <Route path="/cart" element={<CartPage />} />
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="/track-order" element={<TrackOrderPage />} />
          <Route path="/account" element={<AccountPage />} />
          <Route path="/wishlist" element={<WishlistPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/sell-your-device" element={<SellYourDevicePage />} />
          <Route path="/request-quote" element={<RequestQuotePage />} />
          <Route path="/services" element={<ServicesPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
          <Route path="/terms" element={<TermsPage />} />
          <Route path="/returns" element={<ReturnsPage />} />

          <Route path="/admin/login" element={<AdminLoginPage />} />
          <Route path="/admin" element={<AdminShell />}>
            <Route index element={<Navigate to="/admin/dashboard" replace />} />
            <Route path="dashboard" element={<AdminDashboardPage />} />
            <Route path="products" element={<AdminProductsPage />} />
            <Route path="inventory" element={<AdminInventoryPage />} />
            <Route path="orders" element={<AdminOrdersPage />} />
            <Route path="service-bookings" element={<AdminServiceBookingsPage />} />
            <Route path="customers" element={<AdminCustomersPage />} />
            <Route path="sell-requests" element={<AdminSellRequestsPage />} />
            <Route path="broadcasts" element={<AdminBroadcastsPage />} />
            <Route path="settings" element={<AdminSettingsPage />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </StoreProvider>
    </BrowserRouter>
  );
}
export default App;
