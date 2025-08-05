import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { User, Lock } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import LoginModal from './LoginModal';

interface SidebarProps {
  searchTerm: string;
  setSearchTerm: (term: string) => void;
  selectedCategory: string;
  setSelectedCategory: (category: string) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ 
  searchTerm, 
  setSearchTerm, 
  selectedCategory, 
  setSelectedCategory 
}) => {
  const { user, login, isLoading, error } = useAuth();
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [loginData, setLoginData] = useState({ login: '', password: '' });

  const categories = [
    'Проститутки',
    'Массажистки', 
    'Трансексуалки',
    'Парни'
  ];

  const handleSidebarLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const success = await login(loginData.login, loginData.password);
    if (success) {
      setLoginData({ login: '', password: '' });
    }
  };

  const handleLoginChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setLoginData({
      ...loginData,
      [e.target.name]: e.target.value
    });
  };

  return (
    <>
      <div className="space-y-4">
        {/* Search Section */}
        <div className="bg-white rounded border border-gray-300 p-4">
          <h3 className="text-base font-semibold text-gray-800 mb-3 border-b border-gray-200 pb-2">Поиск</h3>
          
          <div className="space-y-3">
            <div>
              <label className="block text-sm text-gray-700 mb-1">
                Категория
              </label>
              <select 
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full px-2 py-1 border border-gray-300 rounded text-sm focus:outline-none focus:border-blue-500"
              >
                <option value="">- Выберите категорию -</option>
                {categories.map(category => (
                  <option key={category} value={category}>{category}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm text-gray-700 mb-1">
                Имя/Телефон
              </label>
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Имя или телефон 066 +998"
                className="w-full px-2 py-1 border border-gray-300 rounded text-sm focus:outline-none focus:border-blue-500"
              />
            </div>

            <div className="text-sm">
              <a href="#" className="text-blue-600 hover:underline">Расширенный поиск 🔍</a>
            </div>

            <button className="w-full bg-blue-600 text-white py-2 px-4 rounded text-sm hover:bg-blue-700 transition-colors">
              Поиск
            </button>
          </div>
        </div>

        {/* Profile Section */}
        <div className="bg-white rounded border border-gray-300 p-4">
          <h3 className="text-base font-semibold text-gray-800 mb-3 border-b border-gray-200 pb-2">Профиль</h3>
          
          {user ? (
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-green-600">
                <User className="w-4 h-4" />
                <span className="text-sm font-medium">{user.login}</span>
              </div>
              <div className="text-xs text-gray-600">
                {user.email}
              </div>
              <div className="pt-2 border-t border-gray-200">
                <div className="text-xs space-y-1">
                  <div>
                    <Link to="/profile-management" className="text-blue-600 hover:underline">Мои объявления</Link>
                  </div>
                  <div>
                    <Link to="/add-profile" className="text-blue-600 hover:underline">Добавить анкету</Link>
                  </div>
                  <div>
                    <Link to="/settings" className="text-blue-600 hover:underline">Настройки</Link>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSidebarLogin} className="space-y-3">
              <div className="relative">
                <User className="absolute left-2 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <input
                  type="text"
                  name="login"
                  value={loginData.login}
                  onChange={handleLoginChange}
                  placeholder="Логин/E-mail"
                  disabled={isLoading}
                  className="w-full pl-8 pr-2 py-1 border border-gray-300 rounded text-sm focus:outline-none focus:border-blue-500 disabled:bg-gray-100"
                />
              </div>

              <div className="relative">
                <Lock className="absolute left-2 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <input
                  type="password"
                  name="password"
                  value={loginData.password}
                  onChange={handleLoginChange}
                  placeholder="Пароль"
                  disabled={isLoading}
                  className="w-full pl-8 pr-2 py-1 border border-gray-300 rounded text-sm focus:outline-none focus:border-blue-500 disabled:bg-gray-100"
                />
              </div>

              {error && (
                <div className="text-red-600 text-xs bg-red-50 p-2 rounded">
                  {error}
                </div>
              )}

              <button 
                type="submit"
                disabled={isLoading}
                className="w-full bg-blue-600 text-white py-2 px-4 rounded text-sm hover:bg-blue-700 transition-colors disabled:bg-blue-400"
              >
                {isLoading ? 'Вход...' : 'Войти'}
              </button>

              <div className="text-xs text-center space-y-1">
                <div>
                  <a href="/register" className="text-blue-600 hover:underline">Регистрация ➜</a>
                </div>
                <div>
                  <button
                    type="button"
                    onClick={() => setIsLoginModalOpen(true)}
                    className="text-blue-600 hover:underline"
                  >
                    Забыли пароль?
                  </button>
                </div>
              </div>
            </form>
          )}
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

export default Sidebar;