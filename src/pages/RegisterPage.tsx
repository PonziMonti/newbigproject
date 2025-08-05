import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import MobileHeader from '../components/MobileHeader';
import Sidebar from '../components/Sidebar';
import { useAuth } from '../context/AuthContext';

const RegisterPage: React.FC = () => {
  const navigate = useNavigate();
  const { register, isLoading, error } = useAuth();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [formData, setFormData] = useState({
    login: '',
    password: '',
    email: '',
    captcha: false
  });
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.captcha) {
      alert('Пожалуйста, подтвердите, что вы не робот');
      return;
    }

    const result = await register(formData.login, formData.password, formData.email);
    if (result) {
      setSuccess(true);
      setTimeout(() => {
        navigate('/');
      }, 2000);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value
    });
  };

  if (success) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="bg-white rounded-lg p-8 max-w-md w-full mx-4 text-center">
          <div className="text-green-600 text-6xl mb-4">✓</div>
          <h2 className="text-2xl font-semibold text-gray-800 mb-4">
            Регистрация успешна!
          </h2>
          <p className="text-gray-600 mb-4">
            Добро пожаловать в UZKISS! Вы будете перенаправлены на главную страницу.
          </p>
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Desktop Header */}
      <div className="hidden lg:block">
        <Header />
      </div>

      {/* Mobile Header */}
      <div className="lg:hidden">
        <MobileHeader isMenuOpen={isMenuOpen} setIsMenuOpen={setIsMenuOpen} />
      </div>

      <div className="max-w-7xl mx-auto px-4 py-4">
        {/* Breadcrumb */}
        <div className="mb-4 text-sm text-gray-600">
          <Link to="/" className="text-blue-600 hover:underline">Главная</Link>
          <span className="mx-2">→</span>
          <span>Регистрация</span>
        </div>

        <div className="flex gap-6">
          {/* Main Content */}
          <div className="flex-1">
            <div className="bg-white rounded border border-gray-300 p-6">
              <h2 className="text-xl font-semibold text-gray-800 mb-4">
                Регистрация пользователя
              </h2>

              <div className="mb-4 text-sm text-red-600">
                * Обязательное поле
              </div>

              <form onSubmit={handleSubmit} className="space-y-4 max-w-md">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    <span className="text-red-600">Логин *</span>
                  </label>
                  <input
                    type="text"
                    name="login"
                    value={formData.login}
                    onChange={handleChange}
                    required
                    disabled={isLoading}
                    minLength={3}
                    className="w-full px-3 py-2 border border-red-300 rounded focus:outline-none focus:border-red-500 disabled:bg-gray-100"
                  />
                  <div className="text-xs text-gray-500 mt-1">
                    Минимум 3 символа
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    <span className="text-red-600">Пароль *</span>
                  </label>
                  <input
                    type="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    required
                    disabled={isLoading}
                    minLength={6}
                    className="w-full px-3 py-2 border border-red-300 rounded focus:outline-none focus:border-red-500 disabled:bg-gray-100"
                  />
                  <div className="text-xs text-gray-500 mt-1">
                    Минимум 6 символов
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    <span className="text-red-600">Адрес e-mail *</span>
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    disabled={isLoading}
                    className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-blue-500 disabled:bg-gray-100"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <span className="text-red-600">CAPTCHA *</span>
                  </label>
                  <div className="bg-gray-100 border border-gray-300 rounded p-4 mb-2">
                    <div className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        name="captcha"
                        checked={formData.captcha}
                        onChange={handleChange}
                        required
                        disabled={isLoading}
                        className="w-4 h-4"
                      />
                      <span className="text-sm">Я не робот</span>
                    </div>
                    <div className="text-xs text-gray-500 mt-2">
                      reCAPTCHA<br />
                      Конфиденциальность - Условия использования
                    </div>
                  </div>
                </div>

                {error && (
                  <div className="text-red-600 text-sm bg-red-50 p-3 rounded">
                    {error}
                  </div>
                )}

                <div className="flex gap-3 pt-4">
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="bg-blue-600 text-white py-2 px-6 rounded hover:bg-blue-700 transition-colors disabled:bg-blue-400"
                  >
                    {isLoading ? 'Регистрация...' : 'Регистрация'}
                  </button>
                  <Link
                    to="/"
                    className="bg-gray-500 text-white py-2 px-6 rounded hover:bg-gray-600 transition-colors inline-block text-center"
                  >
                    Отменить
                  </Link>
                </div>
              </form>
            </div>
          </div>

          {/* Sidebar - Hidden on mobile */}
          <div className="hidden lg:block w-80">
            <Sidebar 
              searchTerm=""
              setSearchTerm={() => {}}
              selectedCategory=""
              setSelectedCategory={() => {}}
            />
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-gray-800 text-white mt-12">
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="mb-4 text-sm text-gray-600">
            <Link to="/" className="text-blue-400 hover:underline">Главная</Link>
            <span className="mx-2">→</span>
            <span>Регистрация</span>
          </div>

          <div className="flex items-center gap-4 mb-4">
            <span className="text-xl font-bold">UZKISS</span>
          </div>

          <div className="text-xs text-gray-400 space-y-2">
            <p>© 2025 UZKISS является торговой маркой. Все права защищены</p>
            <p>
              Все фотографии и личные данные в анкетах размещаются исключительно пользователями ресурса. Администрация не занимается
              размещением анкет и за их содержание ответственности не несет.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default RegisterPage;