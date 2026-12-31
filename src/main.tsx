import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router';
import './index.css';
import App from './pages/Home';
import Auth from './Auth';
import AdminRoute from './context/AdminRoute';
import DashboardLayouts from './components/layouts/DashboardLayout';
import Customers from './pages/dashboard/Customers';
import Dashboard from './pages/dashboard/Dashboard';
import Orders from './pages/dashboard/Orders';
import ShopProvider from './context/ShopContext';
import ProductDetail from './pages/ProductDetail';
import Shop from './pages/Shop';
import Products from './pages/dashboard/products';

createRoot(document.getElementById('root')!).render(
    <StrictMode>
        <ShopProvider>
            <BrowserRouter>
                <Routes>
                    <Route path="/" element={<App />} />
                    <Route path="/shop" element={<Shop />} />
                    <Route path="/product/:id" element={<ProductDetail />} />
                    <Route path="/login" element={<Auth />} />
                    <Route path="/dashboard" element={<AdminRoute />}>
                        <Route element={<DashboardLayouts />}>
                            <Route index element={<Dashboard />} />
                             <Route path="products" element={<Products />} />
                            <Route path="orders" element={<Orders />} />
                            <Route path="customers" element={<Customers />} />
                        </Route>
                    </Route>

                    <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
            </BrowserRouter>
        </ShopProvider>
    </StrictMode>,
);
