import React from 'react';
import { Link, Outlet, useLocation } from 'react-router';
import { Home, History, ShoppingCart, ChefHat, ArrowLeft } from 'lucide-react';

export const Layout = () => {
  const location = useLocation();
  const isHome = location.pathname === '/';

  return (
    <div className="min-h-screen bg-gray-50 font-sans text-gray-900 pb-20 md:pb-0">
      <header className="sticky top-0 z-50 bg-white border-b border-gray-100 px-4 py-3 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-2">
          {!isHome && (
            <Link to=".." className="mr-2 md:hidden p-1 rounded-full hover:bg-gray-100">
              <ArrowLeft size={20} className="text-gray-600" />
            </Link>
          )}
          <Link to="/" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-green-500 rounded-lg flex items-center justify-center text-white">
              <ChefHat size={20} />
            </div>
            <span className="font-bold text-lg tracking-tight text-gray-800">Pocket Chef</span>
          </Link>
        </div>

        <nav className="hidden md:flex items-center gap-6">
          <Link to="/" className={`flex items-center gap-2 text-sm font-medium ${location.pathname === '/' ? 'text-green-600' : 'text-gray-500 hover:text-gray-900'}`}>
            <Home size={18} />
            Home
          </Link>
          <Link to="/history" className={`flex items-center gap-2 text-sm font-medium ${location.pathname === '/history' ? 'text-green-600' : 'text-gray-500 hover:text-gray-900'}`}>
            <History size={18} />
            History
          </Link>
        </nav>

        <div className="md:hidden">
          {/* Mobile Menu Icon if needed, or just rely on bottom nav */}
        </div>
      </header>

      <main className="max-w-md mx-auto md:max-w-4xl px-4 py-6">
        <Outlet />
      </main>

      {/* Mobile Bottom Nav */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-6 py-3 flex justify-between items-center z-50 pb-safe">
        <Link to="/" className={`flex flex-col items-center gap-1 ${location.pathname === '/' ? 'text-green-600' : 'text-gray-400'}`}>
          <Home size={24} />
          <span className="text-[10px] font-medium">Home</span>
        </Link>
        <Link to="/shopping-list" className={`flex flex-col items-center gap-1 ${location.pathname === '/shopping-list' ? 'text-green-600' : 'text-gray-400'}`}>
          <ShoppingCart size={24} />
          <span className="text-[10px] font-medium">Shop</span>
        </Link>
         <Link to="/recipes" className={`flex flex-col items-center gap-1 ${location.pathname.includes('/recipes') ? 'text-green-600' : 'text-gray-400'}`}>
          <ChefHat size={24} />
          <span className="text-[10px] font-medium">Recipes</span>
        </Link>
        <Link to="/history" className={`flex flex-col items-center gap-1 ${location.pathname === '/history' ? 'text-green-600' : 'text-gray-400'}`}>
          <History size={24} />
          <span className="text-[10px] font-medium">History</span>
        </Link>
      </nav>
    </div>
  );
};
