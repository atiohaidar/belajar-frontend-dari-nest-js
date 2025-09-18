
import React from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Header from './components/Header';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ArticlesPage from './pages/ArticlesPage';
import TodosPage from './pages/TodosPage';
import AdminDashboardPage from './pages/AdminDashboardPage';
import ProfilePage from './pages/ProfilePage';
import ProtectedRoute from './components/ProtectedRoute';
import AdminRoute from './components/AdminRoute';
import { APP_ROUTES } from './constants';

const App: React.FC = () => {
  return (
    <AuthProvider>
      <HashRouter>
        <div className="bg-gray-100 dark:bg-gray-900 text-gray-900 dark:text-gray-100 min-h-screen">
          <Header />
          <main className="container mx-auto p-4 md:p-8">
            <Routes>
              <Route path={APP_ROUTES.HOME} element={<Navigate to={APP_ROUTES.ARTICLES} replace />} />
              <Route path={APP_ROUTES.LOGIN} element={<LoginPage />} />
              <Route path={APP_ROUTES.REGISTER} element={<RegisterPage />} />
              <Route path={APP_ROUTES.ARTICLES} element={<ArticlesPage />} />
              
              <Route 
                path={APP_ROUTES.TODOS} 
                element={
                  <ProtectedRoute>
                    <TodosPage />
                  </ProtectedRoute>
                } 
              />
               <Route 
                path={APP_ROUTES.PROFILE} 
                element={
                  <ProtectedRoute>
                    <ProfilePage />
                  </ProtectedRoute>
                } 
              />
              
              <Route 
                path={APP_ROUTES.ADMIN} 
                element={
                  <AdminRoute>
                    <AdminDashboardPage />
                  </AdminRoute>
                } 
              />
              
              <Route path="*" element={<Navigate to={APP_ROUTES.ARTICLES} replace />} />
            </Routes>
          </main>
        </div>
      </HashRouter>
    </AuthProvider>
  );
};

export default App;