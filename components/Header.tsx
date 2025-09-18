
import React from 'react';
import { NavLink, Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { APP_ROUTES } from '../constants';

const Header: React.FC = () => {
  const { isAuthenticated, user, logout, isAdmin } = useAuth();

  const navLinkClasses = "px-3 py-2 rounded-md text-sm font-medium transition-colors";
  const activeNavLinkClasses = "bg-gray-900 dark:bg-gray-700 text-white";
  const inactiveNavLinkClasses = "text-gray-500 hover:bg-gray-200 dark:text-gray-300 dark:hover:bg-gray-700 hover:text-gray-900 dark:hover:text-white";

  return (
    <header className="bg-white dark:bg-gray-800 shadow-md">
      <nav className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center">
            <Link to={APP_ROUTES.HOME} className="text-2xl font-bold text-indigo-600 dark:text-indigo-400">
              NestApp
            </Link>
            <div className="hidden md:block ml-10">
              <div className="flex items-baseline space-x-4">
                <NavLink 
                  to={APP_ROUTES.ARTICLES} 
                  className={({ isActive }) => `${navLinkClasses} ${isActive ? activeNavLinkClasses : inactiveNavLinkClasses}`}
                >
                  Articles
                </NavLink>
                {isAuthenticated && (
                   <NavLink 
                     to={APP_ROUTES.TODOS} 
                     className={({ isActive }) => `${navLinkClasses} ${isActive ? activeNavLinkClasses : inactiveNavLinkClasses}`}
                   >
                     My Todos
                   </NavLink>
                )}
                {isAdmin && (
                   <NavLink 
                     to={APP_ROUTES.ADMIN} 
                     className={({ isActive }) => `${navLinkClasses} ${isActive ? activeNavLinkClasses : inactiveNavLinkClasses}`}
                   >
                     Admin Dashboard
                   </NavLink>
                )}
              </div>
            </div>
          </div>
          <div className="flex items-center">
            {isAuthenticated ? (
              <div className="flex items-center space-x-4">
                <span className="text-gray-700 dark:text-gray-300">Welcome, {user?.username}</span>
                 <Link
                  to={APP_ROUTES.PROFILE}
                  className="text-gray-500 hover:bg-gray-200 dark:hover:bg-gray-700 px-3 py-2 rounded-md text-sm font-medium"
                >
                  My Profile
                </Link>
                <button
                  onClick={logout}
                  className="bg-red-500 hover:bg-red-600 text-white px-3 py-2 rounded-md text-sm font-medium"
                >
                  Logout
                </button>
              </div>
            ) : (
              <div className="space-x-2">
                 <Link
                  to={APP_ROUTES.LOGIN}
                  className="bg-indigo-500 hover:bg-indigo-600 text-white px-3 py-2 rounded-md text-sm font-medium"
                >
                  Login
                </Link>
                 <Link
                  to={APP_ROUTES.REGISTER}
                  className="text-gray-500 hover:bg-gray-200 dark:hover:bg-gray-700 px-3 py-2 rounded-md text-sm font-medium"
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      </nav>
    </header>
  );
};

export default Header;