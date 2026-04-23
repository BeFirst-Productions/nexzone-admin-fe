import { Navigate, Route, Routes } from 'react-router-dom'
import AuthLayout from '@/layouts/AuthLayout'
import { lazy } from 'react';
import { AuthProvider } from '@/context/AuthContext';
import HeroSectionManagement from '@/app/(admin)/HeroSection/HeroSectionManagement';
import AdminLayout from '@/layouts/AdminLayout'
import ProtectedRoute from './ProtectedRoute';
import SignIn from '@/app/(other)/auth/sign-in/page'
import FAQManagement from '@/app/(admin)/faq/page'
import 'react-toastify/dist/ReactToastify.css'
import EnquiryManagement from '@/app/(admin)/enquiry/EnquiryManagement'
const Pricing = lazy(() => import('@/app/(admin)/pages/pricing/page'))
import SeoLayout from '@/app/(admin)/seo/SeoLayout'
const Cards = lazy(() => import('@/app/(admin)/ui/cards/page'))

const Analytics = lazy(() => import('@/app/(admin)/dashboard/analytics/page'))
const Dashboard = lazy(() => import('@/app/(admin)/dashboard/page'))
const UserManagement = lazy(() => import('@/app/(admin)/ecommerce/sellers/page'))
const UserCreation = lazy(() => import('@/app/(admin)/forms/basic/page'))
const Blogs = lazy(() => import('@/app/(admin)/apps/contacts/page'))
const EcommerceProductDetails = lazy(() => import('@/app/(admin)/ecommerce/products/[productId]/page'))
const EcommerceProductCreate = lazy(() => import('@/app/(admin)/ecommerce/products/create/page'))
const Invoices = lazy(() => import('@/app/(admin)/invoices/page'))
const Products = lazy(() => import('@/app/(admin)/ecommerce/products/page'))
const Categories = lazy(() => import('@/app/(admin)/ecommerce/categories/page'))
const Settings = lazy(() => import('@/app/(admin)/settings/Page'))
const AddAccessory = lazy(() => import('@/app/(admin)/ecommerce/accessories/add/page'))
const AccessoriesPage = lazy(() => import('@/app/(admin)/ecommerce/accessories/page'))
const AccessoryDetailPage = lazy(() => import('@/app/(admin)/ecommerce/accessories/details/page'))

const AppRouter = props => {
  return (
    <>
      <AuthProvider>
        <Routes>
          <Route path="*" element={<Navigate to="/" replace />} />

          <Route path="/login" element={<AuthLayout><SignIn /></AuthLayout>} />

          <Route
            path="/"
            element={
              <ProtectedRoute>
                <AdminLayout>
                  <Dashboard />
                </AdminLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/user-management"
            element={
              <ProtectedRoute>
                <AdminLayout>
                  <UserManagement />
                </AdminLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/user-management/add"
            element={
              <ProtectedRoute>
                <AdminLayout>
                  <UserCreation />
                </AdminLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/faqs"
            element={
              <ProtectedRoute>
                <AdminLayout>
                  <FAQManagement />
                </AdminLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/enquiry"
            element={
              <ProtectedRoute>
                <AdminLayout>
                  <EnquiryManagement />
                </AdminLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/blogs"
            element={
              <ProtectedRoute>
                <AdminLayout>
                  <Blogs />
                </AdminLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/blogs/details/:blogId"
            element={
              <ProtectedRoute>
                <AdminLayout>
                  <EcommerceProductDetails />
                </AdminLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/products"
            element={
              <ProtectedRoute>
                <AdminLayout>
                  <Products />
                </AdminLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/categories"
            element={
              <ProtectedRoute>
                <AdminLayout>
                  <Categories />
                </AdminLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/products/details/:productId"
            element={
              <ProtectedRoute>
                <AdminLayout>
                  <EcommerceProductDetails />
                </AdminLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/product/add-product"
            element={
              <ProtectedRoute>
                <AdminLayout>
                  <EcommerceProductCreate />
                </AdminLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/accessories/add"
            element={
              <ProtectedRoute>
                <AdminLayout>
                  <AddAccessory />
                </AdminLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/accessories"
            element={
              <ProtectedRoute>
                <AdminLayout>
                  <AccessoriesPage />
                </AdminLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/accessories/details/:id"
            element={
              <ProtectedRoute>
                <AdminLayout>
                  <AccessoryDetailPage />
                </AdminLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/blogs/edit-blog/:blogId"
            element={
              <ProtectedRoute>
                <AdminLayout>
                  <EcommerceProductCreate />
                </AdminLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/newsletter/subscribers"
            element={
              <ProtectedRoute>
                <AdminLayout>
                  <Invoices />
                </AdminLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/seo"
            element={
              <ProtectedRoute>
                <AdminLayout>
                  <SeoLayout />
                </AdminLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/gallery"
            element={
              <ProtectedRoute>
                <AdminLayout>
                  <Cards />
                </AdminLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/packages"
            element={
              <ProtectedRoute>
                <AdminLayout>
                  <Pricing />
                </AdminLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/herosection"
            element={
              <ProtectedRoute>
                <AdminLayout>
                  <HeroSectionManagement />
                </AdminLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/settings"
            element={
              <ProtectedRoute>
                <AdminLayout>
                  <Settings />
                </AdminLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/analytics"
            element={
              <ProtectedRoute>
                <AdminLayout>
                  <Analytics />
                </AdminLayout>
              </ProtectedRoute>
            }
          />
        </Routes>
      </AuthProvider>
    </>
  )
};
export default AppRouter;
