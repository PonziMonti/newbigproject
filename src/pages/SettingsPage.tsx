import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { User, Mail, Lock, Save } from 'lucide-react';
import Header from '../components/Header';
import MobileHeader from '../components/MobileHeader';
import Sidebar from '../components/Sidebar';
import { useAuth } from '../context/AuthContext';

const SettingsPage: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    login: user?.login || '',
    email: user?.email || '',
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  React.useEffect(() => {
    if (!user) {
      navigate('/');
      return;
    }
  }, [user, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    setSuccess('');

    try {
      // Validate passwords if changing password
      if (formData.newPassword) {
        if (formData.newPassword !== formData.confirmPassword) {
          setError('Новые пароли не совпадают');
          setIsLoading(false);
          return;
        }
        if (formData.newPassword.length < 6) {
          setError('Новый пароль должен содержать минимум 6 символов');
          setIsLoading(false);
          return;
        }
      }

      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 1000));

      // Get users from localStorage
      const users = JSON.parse(localStorage.getItem('uzkiss_users') || '[]');
      const userIndex = users.findIndex((u: any) => u.id === user!.id);
      
      if (userIndex === -1) {
        setError('Пользователь не найден');
        setIsLoading(false);
        return;
      }

      // Verify current password if changing password
      if (formData.newPassword && users[userIndex].password !== formData.currentPassword) {
        setError('Неверный текущий пароль');
        setIsLoading(false);
        return;
      }

      // Check if new login/email already exists
      const existingUser = users.find((u: any, index: number) => 
        index !== userIndex && (u.login === formData.login || u.email === formData.email)
      );
      if (existingUser) {
        setError('Пользователь с таким логином или email уже существует');
        setIsLoading(false);
        return;
      }

      // Update user data
      users[userIndex] = {
        ...users[userIndex],
        login: formData.login,
        email: formData.email,
        ...(formData.newPassword && { password: formData.newPassword })
      };

      // Save to localStorage
      localStorage.setItem('uzkiss_users', JSON.stringify(users));

      // Update current user session
      const updatedUser = {
        id: user!.id,
        login: formData.login,
        email: formData.email
      };
      localStorage.setItem('uzkiss_user', JSON.stringify(updatedUser));

      setSuccess('Настройки успешно обновлены!');
      
      // Reset password fields
      setFormData({
        ...formData,
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
      });

      // Force page reload to update user context
      setTimeout(() => {
        window.location.reload();
      }, 1500);

    } catch (err) {
      setError('Произошла ошибка при обновлении настроек');
    } finally {
      setIsLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  if (!user) {
    return null;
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
          <span>Настройки</span>
        </div>

        <div className="flex gap-6">
          {/* Main Content */}
          <div className="flex-1">
            <div className="bg-white rounded border border-gray-300 p-6">
              <h2 className="text-xl font-semibold text-gray-800 mb-6">
                Настройки профиля
              </h2>

              <form onSubmit={handleSubmit} className="space-y-6 max-w-md">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    <User className="w-4 h-4 inline mr-1" />
                    Логин *
                  </label>
                  <input
                    type="text"
                    name="login"
                    value={formData.login}
                    onChange={handleChange}
                    required
                    disabled={isLoading}
                    minLength={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-blue-500 disabled:bg-gray-100"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    <Mail className="w-4 h-4 inline mr-1" />
                    Email *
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

                <div className="border-t border-gray-200 pt-6">
                  <h3 className="text-lg font-medium text-gray-800 mb-4">
                    Изменить пароль
                  </h3>
                  <p className="text-sm text-gray-600 mb-4">
                    Оставьте поля пустыми, если не хотите менять пароль
                  </p>

                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        <Lock className="w-4 h-4 inline mr-1" />
                        Текущий пароль
                      </label>
                      <input
                        type="password"
                        name="currentPassword"
                        value={formData.currentPassword}
                        onChange={handleChange}
                        disabled={isLoading}
                        className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-blue-500 disabled:bg-gray-100"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        <Lock className="w-4 h-4 inline mr-1" />
                        Новый пароль
                      </label>
                      <input
                        type="password"
                        name="newPassword"
                        value={formData.newPassword}
                        onChange={handleChange}
                        disabled={isLoading}
                        minLength={6}
                        className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-blue-500 disabled:bg-gray-100"
                      />
                      <div className="text-xs text-gray-500 mt-1">
                        Минимум 6 символов
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        <Lock className="w-4 h-4 inline mr-1" />
                        Подтвердите новый пароль
                      </label>
                      <input
                        type="password"
                        name="confirmPassword"
                        value={formData.confirmPassword}
                        onChange={handleChange}
                        disabled={isLoading}
                        className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-blue-500 disabled:bg-gray-100"
                      />
                    </div>
                  </div>
                </div>

                {error && (
                  <div className="text-red-600 text-sm bg-red-50 p-3 rounded">
                    {error}
                  </div>
                )}

                {success && (
                  <div className="text-green-600 text-sm bg-green-50 p-3 rounded">
                    {success}
                  </div>
                )}

                <div className="flex gap-3 pt-4">
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="bg-blue-600 text-white py-2 px-6 rounded hover:bg-blue-700 transition-colors disabled:bg-blue-400 flex items-center gap-2"
                  >
                    <Save className="w-4 h-4" />
                    {isLoading ? 'Сохранение...' : 'Сохранить'}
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
    </div>
  );
};

export default SettingsPage;