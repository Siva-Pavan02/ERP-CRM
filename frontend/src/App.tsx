import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ProtectedRoute } from './components/layout/ProtectedRoute';
import { Navbar } from './components/layout/Navbar';
import { Sidebar } from './components/layout/Sidebar';

import { LoginPage } from './pages/auth/LoginPage';
import { DashboardPage } from './pages/DashboardPage';
import { CustomerListPage } from './pages/customers/CustomerListPage';
import { CustomerDetailPage } from './pages/customers/CustomerDetailPage';
import { ProductListPage } from './pages/products/ProductListPage';
import { ProductDetailPage } from './pages/products/ProductDetailPage';
import { ChallanListPage } from './pages/challans/ChallanListPage';
import { ChallanCreatePage } from './pages/challans/ChallanCreatePage';
import { ChallanDetailPage } from './pages/challans/ChallanDetailPage';

const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar />
      <div style={{ display: 'flex', flex: 1 }}>
        <Sidebar />
        <main style={{ flex: 1, backgroundColor: 'var(--bg-dark)', overflowY: 'auto' }}>
          {children}
        </main>
      </div>
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Login Route */}
          <Route path="/login" element={<LoginPage />} />

          {/* Protected Routes */}
          <Route element={<ProtectedRoute />}>
            <Route
              path="/"
              element={
                <Layout>
                  <DashboardPage />
                </Layout>
              }
            />
            
            {/* Customer CRM */}
            <Route
              path="/customers"
              element={
                <Layout>
                  <CustomerListPage />
                </Layout>
              }
            />
            <Route
              path="/customers/:id"
              element={
                <Layout>
                  <CustomerDetailPage />
                </Layout>
              }
            />

            {/* Product & Stock */}
            <Route
              path="/products"
              element={
                <Layout>
                  <ProductListPage />
                </Layout>
              }
            />
            <Route
              path="/products/:id"
              element={
                <Layout>
                  <ProductDetailPage />
                </Layout>
              }
            />

            {/* Sales Challans */}
            <Route
              path="/challans"
              element={
                <Layout>
                  <ChallanListPage />
                </Layout>
              }
            />
            <Route
              path="/challans/new"
              element={
                <Layout>
                  <ChallanCreatePage />
                </Layout>
              }
            />
            <Route
              path="/challans/:id"
              element={
                <Layout>
                  <ChallanDetailPage />
                </Layout>
              }
            />
          </Route>

          {/* Catch-all redirect */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
};
