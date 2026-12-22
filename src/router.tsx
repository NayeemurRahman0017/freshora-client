import { createBrowserRouter } from 'react-router-dom';
import MainLayout from './layouts/MainLayout';
import DashboardLayout from './layouts/DashboardLayout';
import { DashboardIndex, GuestRoute, PrivateRoute, RoleRoute } from './components/RouteGuards';
import Home from './pages/Home';
import Shop from './pages/Shop';
import ProductDetails from './pages/ProductDetails';
import Login from './pages/Login';
import Register from './pages/Register';
import { ForgotPassword, ResetPassword } from './pages/PasswordReset';
import PaymentResult from './pages/PaymentResult';
import { ErrorPage, NotFound } from './pages/ErrorPages';
import ProfilePage from './pages/dashboard/ProfilePage';
import AdminOverview from './pages/dashboard/admin/AdminOverview';
import AdminManagers from './pages/dashboard/admin/AdminManagers';
import AdminTransactions from './pages/dashboard/admin/AdminTransactions';
import ManagerOverview from './pages/dashboard/manager/ManagerOverview';
import MyStore from './pages/dashboard/manager/MyStore';
import AddProduct from './pages/dashboard/manager/AddProduct';
import ManagerOrders from './pages/dashboard/manager/ManagerOrders';
import CustomerOverview from './pages/dashboard/customer/CustomerOverview';
import Cart from './pages/dashboard/customer/Cart';
import Checkout from './pages/dashboard/customer/Checkout';
import CustomerOrders from './pages/dashboard/customer/CustomerOrders';

export const router = createBrowserRouter([
  {
    errorElement: <ErrorPage />,
    children: [
      {
        element: <MainLayout />,
        children: [
          { path: '/', element: <Home /> },
          { path: '/shop', element: <Shop /> },
          { path: '/payment/:status', element: <PaymentResult /> },
          // logged-out users are sent to Login first, then back to the product
          { element: <PrivateRoute />, children: [{ path: '/product/:id', element: <ProductDetails /> }] },
        ],
      },
      {
        element: <GuestRoute />,
        children: [
          { path: '/login', element: <Login /> },
          { path: '/register', element: <Register /> },
          { path: '/forgot-password', element: <ForgotPassword /> },
          { path: '/reset-password/:token', element: <ResetPassword /> },
        ],
      },
      {
        element: <PrivateRoute />,
        children: [
          {
            path: '/dashboard',
            element: <DashboardLayout />,
            children: [
              { index: true, element: <DashboardIndex /> },
              {
                path: 'admin',
                element: <RoleRoute role="admin" />,
                children: [
                  { index: true, element: <AdminOverview /> },
                  { path: 'managers', element: <AdminManagers /> },
                  { path: 'transactions', element: <AdminTransactions /> },
                  { path: 'profile', element: <ProfilePage /> },
                ],
              },
              {
                path: 'manager',
                element: <RoleRoute role="manager" />,
                children: [
                  { index: true, element: <ManagerOverview /> },
                  { path: 'my-store', element: <MyStore /> },
                  { path: 'add-product', element: <AddProduct /> },
                  { path: 'edit-product/:id', element: <AddProduct /> },
                  { path: 'orders', element: <ManagerOrders /> },
                  { path: 'profile', element: <ProfilePage /> },
                ],
              },
              {
                path: 'customer',
                element: <RoleRoute role="customer" />,
                children: [
                  { index: true, element: <CustomerOverview /> },
                  { path: 'cart', element: <Cart /> },
                  { path: 'checkout', element: <Checkout /> },
                  { path: 'orders', element: <CustomerOrders /> },
                  { path: 'profile', element: <ProfilePage /> },
                ],
              },
            ],
          },
        ],
      },
      { path: '*', element: <NotFound /> },
    ],
  },
]);