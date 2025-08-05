import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { User, LogOut, Settings } from 'lucide-react';
import LoginModal from './LoginModal';
import { useAuth } from '../context/AuthContext';

const Header: React.FC = () => {
  const { user, logout } = useAuth();
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);

  const handleAddProfileClick = (e: React.MouseEvent) => {
    if (!user) {
      e.preventDefault();
      setIsLoginModalOpen(true);
    }
  };
  const handleLogout = () => {
    logout();
  };

  return (
    <>
      <div className="bg-gray-700 text-white">
        {/* Top bar */}
        <div className="bg-gray-800 px-4 py-2">
          <div className="max-w-7xl mx-auto flex justify-end gap-6 text-sm">
            {user ? (
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <User className="w-4 h-4" />
                  <span>Добро пожаловать, {user.login}!</span>
                </div>
                {user.isAdmin && (
                  <Link 
                    to="/admin"
                    className="hover:text-gray-300 transition-colors flex items-center gap-1"
                  >
                    <Settings className="w-4 h-4" />
                    Админ панель
                  </Link>
                )}
                <Link 
                  to="/profile-management"
                  className="hover:text-gray-300 transition-colors"
                >
                  Мои объявления
                </Link>
                <button 
                  onClick={handleLogout}
                  className="hover:text-gray-300 transition-colors flex items-center gap-1"
                >
                  <LogOut className="w-4 h-4" />
                  Выход
                </button>
              </div>
            ) : (
              <>
                <Link to="/register" className="hover:text-gray-300 transition-colors">Регистрация</Link>
                <button 
                  onClick={() => setIsLoginModalOpen(true)}
                  className="hover:text-gray-300 transition-colors"
                >
                  Вход
                </button>
              </>
            )}
            <Link 
              to="/add-profile" 
              onClick={handleAddProfileClick}
              className="hover:text-gray-300 transition-colors"
            >
              Добавить анкету
            </Link>
          </div>
        </div>

        {/* Main header */}
        <div className="max-w-7xl mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-8">
              <div>
                <Link to="/" className="text-xl font-bold hover:text-gray-300 transition-colors">
                  UZKISS
                </Link>
              </div>

              <nav className="hidden lg:flex items-center gap-6 text-sm">
                <Link to="/category/Проститутки" className="hover:text-gray-300 transition-colors">Проститутки</Link>
                <Link to="/category/Массажистки" className="hover:text-gray-300 transition-colors">Массажистки</Link>
                <Link to="/category/Трансексуалки" className="hover:text-gray-300 transition-colors">Трансексуалки</Link>
                <Link to="/category/Парни" className="hover:text-gray-300 transition-colors">Парни</Link>
                <a href="https://t.me/cc_minded" target="_blank" rel="noopener noreferrer" className="hover:text-gray-300 transition-colors">Поддержка</a>
              </nav>
            </div>
          </div>
        </div>
      </div>

      <LoginModal 
        isOpen={isLoginModalOpen}
        onClose={() => setIsLoginModalOpen(false)}
        onSwitchToRegister={() => {
          setIsLoginModalOpen(false);
          window.location.href = '/register';
        }}
      />
    </>
  );
};

export default Header;