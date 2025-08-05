import React, { useState } from 'react';
import { Search, Menu, X, User, LogOut } from 'lucide-react';
import { Link } from 'react-router-dom';
import LoginModal from './LoginModal';
import { useAuth } from '../context/AuthContext';

interface MobileHeaderProps {
  isMenuOpen: boolean;
  setIsMenuOpen: (open: boolean) => void;
}

const MobileHeader: React.FC<MobileHeaderProps> = ({ isMenuOpen, setIsMenuOpen }) => {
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
    setIsMenuOpen(false);
  };

  return (
    <div>
      {/* Top bar */}
      <div className="bg-gray-800 text-white px-4 py-2">
        <div className="flex justify-center gap-4 text-sm">
          {user ? (
            <div className="flex items-center gap-2">
              <User className="w-3 h-3" />
              <span className="truncate max-w-20">{user.login}</span>
              <button 
                onClick={handleLogout}
                className="hover:text-gray-300 transition-colors"
              >
                <LogOut className="w-3 h-3" />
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
      <div className="bg-gray-700 text-white px-4 py-3">
        <div className="flex items-center justify-between">
          <div>
            <Link to="/" className="text-lg font-bold hover:text-gray-300 transition-colors">
              UZKISS
            </Link>
          </div>

          <div className="flex items-center gap-4">
            <Search className="w-5 h-5 hover:text-gray-300 cursor-pointer transition-colors" />
            <button 
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="p-1 hover:text-gray-300 transition-colors"
            >
              {isMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {isMenuOpen && (
          <nav className="mt-4 pb-4 border-t border-gray-600 pt-4">
            <div className="flex flex-col gap-3 text-sm">
              <Link to="/" className="hover:text-gray-300 transition-colors" onClick={() => setIsMenuOpen(false)}>Главная</Link>
              {user && (
                <Link to="/profile-management" className="hover:text-gray-300 transition-colors" onClick={() => setIsMenuOpen(false)}>Мои объявления</Link>
              )}
              <Link to="/category/Проститутки" className="hover:text-gray-300 transition-colors" onClick={() => setIsMenuOpen(false)}>Проститутки</Link>
              <Link to="/category/Массажистки" className="hover:text-gray-300 transition-colors" onClick={() => setIsMenuOpen(false)}>Массажистки</Link>
              <Link to="/category/Трансексуалки" className="hover:text-gray-300 transition-colors" onClick={() => setIsMenuOpen(false)}>Трансексуалки</Link>
              <Link to="/category/Парни" className="hover:text-gray-300 transition-colors" onClick={() => setIsMenuOpen(false)}>Парни</Link>
              <a href="https://t.me/cc_minded" target="_blank" rel="noopener noreferrer" className="hover:text-gray-300 transition-colors">Поддержка</a>
            </div>
          </nav>
        )}
      </div>

      <LoginModal 
        isOpen={isLoginModalOpen}
        onClose={() => setIsLoginModalOpen(false)}
        onSwitchToRegister={() => {
          setIsLoginModalOpen(false);
          window.location.href = '/register';
        }}
      />
    </div>
  );
};

export default MobileHeader;