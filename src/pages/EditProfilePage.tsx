import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { MessageCircle } from 'lucide-react';
import Header from '../components/Header';
import MobileHeader from '../components/MobileHeader';
import Sidebar from '../components/Sidebar';
import { useAuth } from '../context/AuthContext';
import { ServiceProvider } from '../types/ServiceProvider';

const availableServices = {
  basic: [
    'Классический секс',
    'Анальный секс',
    'Минет с презервативом',
    'Лесбийский секс',
    'Групповой секс'
  ],
  additional: [
    'Минет без презерватива',
    'Кончить на тело',
    'Услуги семейской пары',
    'Анальный секс',
    'Кончить на лицо',
    'Ролевые игры',
    'Минет в машине',
    'Кончить в рот',
    'Игрушки',
    'Сопровождение',
    'Глубокий минет',
    'Кунилингус',
    'Фото/видео съемка',
    'Есть подруга (Ж/Ж/М)'
  ],
  massage: [
    'Расслабляющий массаж',
    'Массаж простаты',
    'Массаж девушками',
    'Тайский массаж',
    'Антицеллюлитный массаж',
    'Профессиональный массаж',
    'Ветка сакуры',
    'Классический массаж',
    'Эротический массаж',
    'Лингам'
  ],
  striptease: [
    'Стриптиз профи',
    'Стриптиз не профи',
    'Откровенное лесби-шоу',
    'Легкое лесби шоу'
  ],
  extreme: [
    'Анилингус вам (мужчине)',
    'Копрофагия',
    'Анилингус мне (даме)',
    'Страпон',
    'Золотой дождь вам (мужчине)',
    'Фистинг анальный',
    'Золотой дождь мне (даме)',
    'Фистинг вагинальный'
  ],
  sadomaso: [
    'Бандаж',
    'Фетиш',
    'Легкая доминация',
    'Рабыня',
    'Госпожа',
    'Трамплинг'
  ]
};

const EditProfilePage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { profileId } = useParams<{ profileId: string }>();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [photos, setPhotos] = useState<string[]>([]);
  const [verificationPhoto, setVerificationPhoto] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    age: 18,
    height: 160,
    weight: 50,
    bust: 1,
    category: 'Проститутки',
    hourlyRate: 0,
    halfDayRate: 0,
    nightRate: 0,
    type: 'standard' as 'vip' | 'premium' | 'standard',
    location: 'Ташкент',
    description: '',
    atHome: true,
    outcall: true,
    username: '',
    services: [] as string[]
  });

  useEffect(() => {
    if (!user) {
      navigate('/');
      return;
    }

    if (profileId) {
      // Load existing profile for editing
      const savedProfiles = localStorage.getItem(`user_profiles_${user.id}`);
      if (savedProfiles) {
        const profiles: ServiceProvider[] = JSON.parse(savedProfiles);
        const profile = profiles.find(p => p.id === parseInt(profileId));
        if (profile) {
          setPhotos(profile.images && profile.images.length > 0 ? profile.images : [profile.image]);
          setVerificationPhoto((profile as any).verificationPhoto || null);
          setFormData({
            name: profile.name,
            phone: profile.phone,
            age: profile.age,
            height: profile.height,
            weight: profile.weight,
            bust: profile.bust,
            category: profile.category,
            hourlyRate: profile.hourlyRate,
            halfDayRate: profile.halfDayRate,
            nightRate: profile.nightRate,
            type: profile.type,
            location: profile.location,
            description: profile.description,
            atHome: profile.atHome,
            outcall: profile.outcall,
            username: profile.username || '',
            services: profile.services || []
          });
        } else {
          navigate('/profile-management');
        }
      }
    }
  }, [user, navigate, profileId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 1000));

      // Get existing profiles
      const savedProfiles = localStorage.getItem(`user_profiles_${user!.id}`);
      const profiles: ServiceProvider[] = savedProfiles ? JSON.parse(savedProfiles) : [];

      if (profileId) {
        // Update existing profile
        const profileIndex = profiles.findIndex(p => p.id === parseInt(profileId));
        if (profileIndex !== -1) {
          const updatedProfile = {
            ...profiles[profileIndex],
            ...formData,
            image: photos.length > 0 ? photos[0] : (profiles[profileIndex].images && profiles[profileIndex].images!.length > 0 ? profiles[profileIndex].images![0] : profiles[profileIndex].image),
            images: photos,
            photos: photos.length,
            verified: profiles[profileIndex].verified, // Keep existing verification status
            comments: profiles[profileIndex].comments, // Keep existing comment count
            verificationPhoto: verificationPhoto || undefined
          };
          profiles[profileIndex] = updatedProfile;
        }
      }

      // Save updated profiles
      localStorage.setItem(`user_profiles_${user!.id}`, JSON.stringify(profiles));
      
      setSuccess(true);
      setTimeout(() => {
        navigate('/profile-management');
      }, 2000);
    } catch (error) {
      console.error('Error updating profile:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    
    if (type === 'checkbox') {
      const checked = (e.target as HTMLInputElement).checked;
      setFormData({
        ...formData,
        [name]: checked
      });
    } else if (type === 'number') {
      setFormData({
        ...formData,
        [name]: parseFloat(value) || 0
      });
    } else {
      setFormData({
        ...formData,
        [name]: value
      });
    }
  };

  const handleServiceChange = (service: string, checked: boolean) => {
    if (checked) {
      setFormData({
        ...formData,
        services: [...formData.services, service]
      });
    } else {
      setFormData({
        ...formData,
        services: formData.services.filter(s => s !== service)
      });
    }
  };

  const handlePhotoUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (files) {
      const newPhotos: string[] = [];
      Array.from(files).forEach(file => {
        const reader = new FileReader();
        reader.onload = (e) => {
          if (e.target?.result) {
            newPhotos.push(e.target.result as string);
            if (newPhotos.length === files.length) {
              setPhotos(prev => [...prev, ...newPhotos].slice(0, 10));
            }
          }
        };
        reader.readAsDataURL(file);
      });
    }
  };

  const removePhoto = (index: number) => {
    setPhotos(prev => prev.filter((_, i) => i !== index));
  };

  const handleVerificationPhotoUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        if (e.target?.result) {
          setVerificationPhoto(e.target.result as string);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const removeVerificationPhoto = () => {
    setVerificationPhoto(null);
  };

  const handleContactTelegram = () => {
    window.open('https://t.me/cc_minded', '_blank');
  };

  if (!user) {
    return null;
  }

  if (success) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="bg-white rounded-lg p-8 max-w-md w-full mx-4 text-center">
          <div className="text-green-600 text-6xl mb-4">✓</div>
          <h2 className="text-2xl font-semibold text-gray-800 mb-4">
            Анкета обновлена!
          </h2>
          <p className="text-gray-600 mb-6">
            Ваша анкета успешно обновлена. Теперь свяжитесь с нами через Telegram для публикации.
          </p>
          <button
            onClick={handleContactTelegram}
            className="bg-blue-500 text-white px-6 py-3 rounded hover:bg-blue-600 transition-colors flex items-center gap-2 mx-auto mb-4"
          >
            <MessageCircle className="w-5 h-5" />
            Связаться через Telegram для публикации поста
          </button>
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
          <Link to="/profile-management" className="text-blue-600 hover:underline">Мои анкеты</Link>
          <span className="mx-2">→</span>
          <span>Редактировать анкету</span>
        </div>

        <div className="flex gap-6">
          {/* Main Content */}
          <div className="flex-1">
            <div className="bg-white rounded border border-gray-300 p-6">
              <h2 className="text-xl font-semibold text-gray-800 mb-4">
                Редактировать анкету
              </h2>

              <div className="mb-4 text-sm text-red-600">
                * Обязательное поле
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      <span className="text-red-600">Имя *</span>
                    </label>
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      required
                      disabled={isLoading}
                      className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-blue-500 disabled:bg-gray-100"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      <span className="text-red-600">Телефон *</span>
                    </label>
                    <input
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      required
                      disabled={isLoading}
                      placeholder="+998 90 123 45 67"
                      className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-blue-500 disabled:bg-gray-100"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Telegram username
                    </label>
                    <input
                      type="text"
                      name="username"
                      value={formData.username}
                      onChange={handleChange}
                      disabled={isLoading}
                      placeholder="@username"
                      className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-blue-500 disabled:bg-gray-100"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      <span className="text-red-600">Категория *</span>
                    </label>
                    <select
                      name="category"
                      value={formData.category}
                      onChange={handleChange}
                      required
                      disabled={isLoading}
                      className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-blue-500 disabled:bg-gray-100"
                    >
                      <option value="Проститутки">Проститутки</option>
                      <option value="Массажистки">Массажистки</option>
                      <option value="Трансексуалки">Трансексуалки</option>
                      <option value="Парни">Парни</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      <span className="text-red-600">Возраст *</span>
                    </label>
                    <input
                      type="number"
                      name="age"
                      value={formData.age}
                      onChange={handleChange}
                      required
                      disabled={isLoading}
                      min="18"
                      max="65"
                      className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-blue-500 disabled:bg-gray-100"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Рост (см)
                    </label>
                    <input
                      type="number"
                      name="height"
                      value={formData.height}
                      onChange={handleChange}
                      disabled={isLoading}
                      min="140"
                      max="200"
                      className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-blue-500 disabled:bg-gray-100"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Вес (кг)
                    </label>
                    <input
                      type="number"
                      name="weight"
                      value={formData.weight}
                      onChange={handleChange}
                      disabled={isLoading}
                      min="35"
                      max="120"
                      className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-blue-500 disabled:bg-gray-100"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Размер груди
                    </label>
                    <input
                      type="number"
                      name="bust"
                      value={formData.bust}
                      onChange={handleChange}
                      disabled={isLoading}
                      min="1"
                      max="6"
                      step="0.5"
                      className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-blue-500 disabled:bg-gray-100"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Локация
                    </label>
                    <input
                      type="text"
                      name="location"
                      value={formData.location}
                      onChange={handleChange}
                      disabled={isLoading}
                      className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-blue-500 disabled:bg-gray-100"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Тип анкеты
                    </label>
                    <select
                      name="type"
                      value={formData.type}
                      onChange={handleChange}
                      disabled={isLoading}
                      className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-blue-500 disabled:bg-gray-100"
                    >
                      <option value="standard">Стандарт</option>
                      <option value="premium">Премиум</option>
                      <option value="vip">VIP</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Ходка (сум)
                    </label>
                    <input
                      type="number"
                      name="hourlyRate"
                      value={formData.hourlyRate}
                      onChange={handleChange}
                      disabled={isLoading}
                      min="0"
                      className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-blue-500 disabled:bg-gray-100"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      1 час (сум)
                    </label>
                    <input
                      type="number"
                      name="halfDayRate"
                      value={formData.halfDayRate}
                      onChange={handleChange}
                      disabled={isLoading}
                      min="0"
                      className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-blue-500 disabled:bg-gray-100"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Ночь (сум)
                    </label>
                    <input
                      type="number"
                      name="nightRate"
                      value={formData.nightRate}
                      onChange={handleChange}
                      disabled={isLoading}
                      min="0"
                      className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-blue-500 disabled:bg-gray-100"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Описание
                  </label>
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    disabled={isLoading}
                    rows={4}
                    className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-blue-500 disabled:bg-gray-100"
                    placeholder="Расскажите о себе и ваших услугах..."
                  />
                </div>

                {/* Services Selection */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-3">
                    Услуги (выберите предоставляемые услуги)
                  </label>
                  
                  <div className="space-y-4">
                    <div>
                      <h4 className="font-medium text-gray-700 mb-2">Основные:</h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                        {availableServices.basic.map((service) => (
                          <label key={service} className="flex items-center">
                            <input
                              type="checkbox"
                              checked={formData.services.includes(service)}
                              onChange={(e) => handleServiceChange(service, e.target.checked)}
                              disabled={isLoading}
                              className="w-4 h-4 mr-2"
                            />
                            <span className="text-sm">{service}</span>
                          </label>
                        ))}
                      </div>
                    </div>

                    <div>
                      <h4 className="font-medium text-gray-700 mb-2">Дополнительные:</h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                        {availableServices.additional.map((service) => (
                          <label key={service} className="flex items-center">
                            <input
                              type="checkbox"
                              checked={formData.services.includes(service)}
                              onChange={(e) => handleServiceChange(service, e.target.checked)}
                              disabled={isLoading}
                              className="w-4 h-4 mr-2"
                            />
                            <span className="text-sm">{service}</span>
                          </label>
                        ))}
                      </div>
                    </div>

                    <div>
                      <h4 className="font-medium text-gray-700 mb-2">Массаж:</h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                        {availableServices.massage.map((service) => (
                          <label key={service} className="flex items-center">
                            <input
                              type="checkbox"
                              checked={formData.services.includes(service)}
                              onChange={(e) => handleServiceChange(service, e.target.checked)}
                              disabled={isLoading}
                              className="w-4 h-4 mr-2"
                            />
                            <span className="text-sm">{service}</span>
                          </label>
                        ))}
                      </div>
                    </div>

                    <div>
                      <h4 className="font-medium text-gray-700 mb-2">Стриптиз:</h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                        {availableServices.striptease.map((service) => (
                          <label key={service} className="flex items-center">
                            <input
                              type="checkbox"
                              checked={formData.services.includes(service)}
                              onChange={(e) => handleServiceChange(service, e.target.checked)}
                              disabled={isLoading}
                              className="w-4 h-4 mr-2"
                            />
                            <span className="text-sm">{service}</span>
                          </label>
                        ))}
                      </div>
                    </div>

                    <div>
                      <h4 className="font-medium text-gray-700 mb-2">Экстрим:</h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                        {availableServices.extreme.map((service) => (
                          <label key={service} className="flex items-center">
                            <input
                              type="checkbox"
                              checked={formData.services.includes(service)}
                              onChange={(e) => handleServiceChange(service, e.target.checked)}
                              disabled={isLoading}
                              className="w-4 h-4 mr-2"
                            />
                            <span className="text-sm">{service}</span>
                          </label>
                        ))}
                      </div>
                    </div>

                    <div>
                      <h4 className="font-medium text-gray-700 mb-2">Садо-мазо:</h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                        {availableServices.sadomaso.map((service) => (
                          <label key={service} className="flex items-center">
                            <input
                              type="checkbox"
                              checked={formData.services.includes(service)}
                              onChange={(e) => handleServiceChange(service, e.target.checked)}
                              disabled={isLoading}
                              className="w-4 h-4 mr-2"
                            />
                            <span className="text-sm">{service}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      name="atHome"
                      checked={formData.atHome}
                      onChange={handleChange}
                      disabled={isLoading}
                      className="w-4 h-4 mr-2"
                    />
                    <label className="text-sm font-medium text-gray-700">
                      У себя
                    </label>
                  </div>

                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      name="outcall"
                      checked={formData.outcall}
                      onChange={handleChange}
                      disabled={isLoading}
                      className="w-4 h-4 mr-2"
                    />
                    <label className="text-sm font-medium text-gray-700">
                      Выезд
                    </label>
                  </div>
                </div>

                {/* Photo Gallery */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-4">Ваши фотографии</h3>
                  <div className="mb-4">
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handlePhotoUpload}
                      className="hidden"
                      id="photo-upload"
                    />
                    <label
                      htmlFor="photo-upload"
                      className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 transition-colors cursor-pointer inline-block"
                    >
                      Добавить фото
                    </label>
                  </div>
                  
                  {/* Photo Grid */}
                  {photos.length > 0 && (
                    <div className="grid grid-cols-4 gap-2 mb-4">
                      {photos.map((photo, index) => (
                        <div key={index} className="relative">
                          <img
                            src={photo}
                            alt={`Photo ${index + 1}`}
                            className="w-full h-24 object-cover rounded border"
                          />
                          <button
                            type="button"
                            onClick={() => removePhoto(index)}
                            className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs hover:bg-red-600"
                          >
                            ×
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                  
                  <div className="text-sm text-gray-600">
                    Максимальное количество изображений: {photos.length} / 10
                  </div>
                </div>

                {/* Verification Photo Section */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-4">Проверочное фото</h3>
                  <div className="mb-4">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleVerificationPhotoUpload}
                      className="mb-2"
                      id="verification-photo"
                    />
                    {verificationPhoto && (
                      <div className="mt-2 relative inline-block">
                        <img
                          src={verificationPhoto}
                          alt="Verification"
                          className="w-32 h-32 object-cover rounded border"
                        />
                        <button
                          type="button"
                          onClick={removeVerificationPhoto}
                          className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-sm hover:bg-red-600"
                        >
                          ×
                        </button>
                      </div>
                    )}
                  </div>
                  <div className="bg-yellow-50 border border-yellow-200 rounded p-3 text-sm text-yellow-800">
                    Чтобы получить статус "фото реальное" сфотографируйте себя, держа лист бумаги с надписью "сегодняшней датой uzkiss.com". Это фото не будет доступно пользователям.
                  </div>
                </div>

                <div className="flex gap-3 pt-4">
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="bg-blue-600 text-white py-2 px-6 rounded hover:bg-blue-700 transition-colors disabled:bg-blue-400"
                  >
                    {isLoading ? 'Сохранение...' : 'Сохранить изменения'}
                  </button>
                  <Link
                    to="/profile-management"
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

export default EditProfilePage;