import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import MobileHeader from '../components/MobileHeader';
import Sidebar from '../components/Sidebar';
import { useAuth } from '../context/AuthContext';
import { ServiceProvider } from '../types/ServiceProvider';
import { supabase } from '../lib/supabase';

const AddProfilePage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [photos, setPhotos] = useState<string[]>([]);
  const [verificationPhoto, setVerificationPhoto] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    phone: '+998',
    telegram: '',
    age: '',
    height: '',
    weight: '',
    hairColor: '',
    languages: [] as string[],
    location: { atHome: false, outcall: false },
    description: '',
    workingHours: '',
    ageRestrictions: '',
    prices: {
      quickVisit: '',
      oneHour: '',
      twoHours: '',
      night: ''
    },
    services: {
      basic: [] as string[],
      additional: [] as string[],
      massage: [] as string[],
      striptease: [] as string[],
      extreme: [] as string[],
      sadomaso: [] as string[]
    },
    category: 'Проститутки'
  });

  const availableServices = {
    basic: [
      'Классический секс',
      'Лесбийский секс',
      'Анальный секс',
      'Групповой секс',
      'Минет с презервативом'
    ],
    additional: [
      'Минет без презерватива',
      'Кончить в рот',
      'Кончить на тело',
      'Игрушки',
      'Услуги семейной паре',
      'Сопровождение',
      'Анальный секс',
      'Глубокий минет',
      'Кончить на лицо',
      'Кунилингус',
      'Ролевые игры',
      'Фото/видео съемка',
      'Минет в машине',
      'Есть подруга (Ж/Ж/М)'
    ],
    massage: [
      'Расслабляющий массаж',
      'Профессиональный массаж',
      'Массаж простаты',
      'Ветка сакуры',
      'Массаж девушками',
      'Классический массаж',
      'Тайский массаж',
      'Эротический массаж',
      'Авиационный массаж',
      'Лингам'
    ],
    striptease: [
      'Стриптиз профи',
      'Откровенное лесби-шоу',
      'Стриптиз не профи',
      'Легкое лесби шоу'
    ],
    extreme: [
      'Анилингус вам (мужчине)',
      'Золотой дождь вам (мужчине)',
      'Копрофагия',
      'Фистинг анальный',
      'Анилингус мне (даме)',
      'Золотой дождь мне (даме)',
      'Страпон',
      'Фистинг вагинальный'
    ],
    sadomaso: [
      'Бандаж',
      'Раб(ыня)',
      'Фетиш',
      'Госпожа',
      'Легкая доминация',
      'Трамплинг'
    ]
  };

  const languageOptions = ['Русский', 'Узбекский', 'Английский', 'Турецкий'];
  const hairColorOptions = ['Блондинка', 'Брюнетка', 'Шатенка', 'Рыжая'];

  React.useEffect(() => {
    if (!user) {
      navigate('/');
      return;
    }
  }, [user, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      await new Promise(resolve => setTimeout(resolve, 1000));

      // Combine all selected services
      const allServices = [
        ...formData.services.basic,
        ...formData.services.additional,
        ...formData.services.massage,
        ...formData.services.striptease,
        ...formData.services.extreme,
        ...formData.services.sadomaso
      ];

      // Insert profile into Supabase
      const { data, error } = await supabase
        .from('profiles')
        .insert({
          user_id: user!.id,
          name: formData.name,
          phone: formData.phone,
          username: formData.telegram,
          age: parseInt(formData.age) || 18,
          height: parseInt(formData.height) || 160,
          weight: parseInt(formData.weight) || 50,
          bust: Math.floor(Math.random() * 4) + 1,
          category: formData.category,
          hourly_rate: parseInt(formData.prices.quickVisit) || 0,
          half_day_rate: parseInt(formData.prices.oneHour) || 0,
          night_rate: parseInt(formData.prices.night) || 0,
          type: 'standard',
          verified: false,
          image: photos.length > 0 ? photos[0] : 'https://images.pexels.com/photos/1239291/pexels-photo-1239291.jpeg?auto=compress&cs=tinysrgb&w=300&h=400&fit=crop',
          images: photos.length > 0 ? photos : [],
          location: 'Ташкент',
          description: formData.description,
          photos: Math.max(photos.length, 1),
          comments_count: 0,
          at_home: formData.location.atHome,
          outcall: formData.location.outcall,
          services: allServices,
          published: false,
          verification_photo: verificationPhoto || null
        })
        .select()
        .single();

      if (error) {
        console.error('Error creating profile:', error);
        throw error;
      }

      navigate('/profile-management');
    } catch (error) {
      console.error('Error creating profile:', error);
      alert('Произошла ошибка при создании анкеты. Попробуйте еще раз.');
    } finally {
      setIsLoading(false);
    }
  };

  // Legacy method for backward compatibility
  const handleSubmitLegacy = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      await new Promise(resolve => setTimeout(resolve, 1000));

      // Combine all selected services
      const allServices = [
        ...formData.services.basic,
        ...formData.services.additional,
        ...formData.services.massage,
        ...formData.services.striptease,
        ...formData.services.extreme,
        ...formData.services.sadomaso
      ];

      const savedProfiles = localStorage.getItem(`user_profiles_${user!.id}`);
      const profiles: ServiceProvider[] = savedProfiles ? JSON.parse(savedProfiles) : [];

      const newProfile: ServiceProvider = {
        id: Date.now() + Math.floor(Math.random() * 100000),
        name: formData.name,
        phone: formData.phone,
        username: formData.telegram,
        age: parseInt(formData.age) || 18,
        height: parseInt(formData.height) || 160,
        weight: parseInt(formData.weight) || 50,
        bust: Math.floor(Math.random() * 4) + 1,
        category: formData.category,
        hourlyRate: parseInt(formData.prices.quickVisit) || 0,
        halfDayRate: parseInt(formData.prices.oneHour) || 0,
        nightRate: parseInt(formData.prices.night) || 0,
        type: 'standard' as const,
        verified: false,
        image: photos.length > 0 ? photos[0] : 'https://images.pexels.com/photos/1239291/pexels-photo-1239291.jpeg?auto=compress&cs=tinysrgb&w=300&h=400&fit=crop',
        images: photos.length > 0 ? photos : [],
        location: 'Ташкент',
        description: formData.description,
        photos: Math.max(photos.length, 1),
        comments: 0,
        atHome: formData.location.atHome,
        outcall: formData.location.outcall,
        services: allServices,
        published: false,
        verificationPhoto: verificationPhoto || undefined
      };

      profiles.push(newProfile);
      localStorage.setItem(`user_profiles_${user!.id}`, JSON.stringify(profiles));
      navigate('/profile-management');
    } catch (error) {
      console.error('Error creating profile:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    
    if (name.startsWith('prices.')) {
      const priceField = name.split('.')[1];
      setFormData(prev => ({
        ...prev,
        prices: { ...prev.prices, [priceField]: value }
      }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleLanguageChange = (language: string, checked: boolean) => {
    setFormData(prev => ({
      ...prev,
      languages: checked 
        ? [...prev.languages, language]
        : prev.languages.filter(l => l !== language)
    }));
  };

  const handleLocationChange = (type: 'atHome' | 'outcall', checked: boolean) => {
    setFormData(prev => ({
      ...prev,
      location: { ...prev.location, [type]: checked }
    }));
  };

  const handleServiceChange = (category: keyof typeof formData.services, service: string, checked: boolean) => {
    setFormData(prev => ({
      ...prev,
      services: {
        ...prev.services,
        [category]: checked
          ? [...prev.services[category], service]
          : prev.services[category].filter(s => s !== service)
      }
    }));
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
              setPhotos(prev => [...prev, ...newPhotos].slice(0, 10)); // Max 10 photos
            }
          }
        };
        reader.readAsDataURL(file);
      });
    }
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

  const removePhoto = (index: number) => {
    setPhotos(prev => prev.filter((_, i) => i !== index));
  };

  const removeVerificationPhoto = () => {
    setVerificationPhoto(null);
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
          <span>Добавить анкету</span>
        </div>

        {/* Info Banner */}
        <div className="bg-green-100 border border-green-300 rounded p-3 mb-4 text-sm text-green-700">
          Если у вас возникнут вопросы, наша команда всегда с радостью поможет! Пишите в телеграм @cc_minded
        </div>

        <div className="flex gap-6">
          {/* Main Content */}
          <div className="flex-1">
            <div className="bg-white rounded border border-gray-300 p-6">
              <h2 className="text-xl font-semibold text-gray-800 mb-6">
                Добавить анкету
              </h2>

              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Category */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Категория
                  </label>
                  <select
                    name="category"
                    value={formData.category}
                    onChange={handleInputChange}
                    className="w-full max-w-xs px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-blue-500"
                  >
                    <option value="">- Выберите категорию -</option>
                    <option value="Проститутки">Проститутки</option>
                    <option value="Массажистки">Массажистки</option>
                    <option value="Трансексуалки">Трансексуалки</option>
                    <option value="Парни">Парни</option>
                  </select>
                </div>

                {/* Parameters Section */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-4">Параметры</h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Имя <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        name="name"
                        value={formData.name}
                        onChange={handleInputChange}
                        required
                        className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-blue-500"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Телефон
                      </label>
                      <input
                        type="tel"
                        name="phone"
                        value={formData.phone}
                        onChange={handleInputChange}
                        className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-blue-500"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Телеграм
                      </label>
                      <input
                        type="text"
                        name="telegram"
                        value={formData.telegram}
                        onChange={handleInputChange}
                        placeholder="Введите юзернейм"
                        className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-blue-500"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Возраст <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="number"
                        name="age"
                        value={formData.age}
                        onChange={handleInputChange}
                        required
                        min="18"
                        className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-blue-500"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Рост <span className="text-red-500">*</span>
                      </label>
                      <div className="flex items-center gap-2">
                        <input
                          type="number"
                          name="height"
                          value={formData.height}
                          onChange={handleInputChange}
                          required
                          className="flex-1 px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-blue-500"
                        />
                        <span className="text-sm text-gray-500">см</span>
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Вес <span className="text-red-500">*</span>
                      </label>
                      <div className="flex items-center gap-2">
                        <input
                          type="number"
                          name="weight"
                          value={formData.weight}
                          onChange={handleInputChange}
                          required
                          className="flex-1 px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-blue-500"
                        />
                        <span className="text-sm text-gray-500">кг</span>
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Цвет волос <span className="text-red-500">*</span>
                      </label>
                      <select
                        name="hairColor"
                        value={formData.hairColor}
                        onChange={handleInputChange}
                        required
                        className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-blue-500"
                      >
                        <option value="">- Выберите цвет -</option>
                        {hairColorOptions.map(color => (
                          <option key={color} value={color}>{color}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                {/* Languages */}
                <div>
                  <h4 className="text-sm font-medium text-gray-700 mb-2">Знание языков</h4>
                  <div className="grid grid-cols-2 gap-2">
                    {languageOptions.map(language => (
                      <label key={language} className="flex items-center">
                        <input
                          type="checkbox"
                          checked={formData.languages.includes(language)}
                          onChange={(e) => handleLanguageChange(language, e.target.checked)}
                          className="w-4 h-4 mr-2"
                        />
                        <span className="text-sm">{language}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Location */}
                <div>
                  <h4 className="text-sm font-medium text-gray-700 mb-2">
                    Место встречи <span className="text-red-500">*</span>
                  </h4>
                  <div className="space-y-2">
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        checked={formData.location.atHome}
                        onChange={(e) => handleLocationChange('atHome', e.target.checked)}
                        className="w-4 h-4 mr-2"
                      />
                      <span className="text-sm">У меня</span>
                    </label>
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        checked={formData.location.outcall}
                        onChange={(e) => handleLocationChange('outcall', e.target.checked)}
                        className="w-4 h-4 mr-2"
                      />
                      <span className="text-sm">Выезд</span>
                    </label>
                  </div>
                </div>

                {/* About */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    О себе
                  </label>
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleInputChange}
                    rows={4}
                    placeholder="Напишите что-нибудь оригинальное своими словами, это повысит заинтересованность для звонка!"
                    className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-blue-500"
                  />
                </div>

                {/* Working Hours */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Время работы
                  </label>
                  <input
                    type="text"
                    name="workingHours"
                    value={formData.workingHours}
                    onChange={handleInputChange}
                    placeholder="Пример: с 18:00 до 06:00"
                    className="w-full max-w-xs px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-blue-500"
                  />
                </div>

                {/* Age Restrictions */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Ограничения по возрасту
                  </label>
                  <input
                    type="text"
                    name="ageRestrictions"
                    value={formData.ageRestrictions}
                    onChange={handleInputChange}
                    placeholder="Пример: от 18 до 99"
                    className="w-full max-w-xs px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-blue-500"
                  />
                </div>

                {/* Prices */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-4">Цены</h3>
                  <div className="grid grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Ходка</label>
                      <div className="flex items-center gap-2">
                        <input
                          type="number"
                          name="prices.quickVisit"
                          value={formData.prices.quickVisit}
                          onChange={handleInputChange}
                          className="flex-1 px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-blue-500"
                        />
                        <span className="text-sm text-gray-500">сум</span>
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        1 час <span className="text-red-500">*</span>
                      </label>
                      <div className="flex items-center gap-2">
                        <input
                          type="number"
                          name="prices.oneHour"
                          value={formData.prices.oneHour}
                          onChange={handleInputChange}
                          required
                          className="flex-1 px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-blue-500"
                        />
                        <span className="text-sm text-gray-500">сум</span>
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">2 часа</label>
                      <div className="flex items-center gap-2">
                        <input
                          type="number"
                          name="prices.twoHours"
                          value={formData.prices.twoHours}
                          onChange={handleInputChange}
                          className="flex-1 px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-blue-500"
                        />
                        <span className="text-sm text-gray-500">сум</span>
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Ночь</label>
                      <div className="flex items-center gap-2">
                        <input
                          type="number"
                          name="prices.night"
                          value={formData.prices.night}
                          onChange={handleInputChange}
                          className="flex-1 px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-blue-500"
                        />
                        <span className="text-sm text-gray-500">сум</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Services */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-4">Услуги</h3>
                  
                  {/* Basic Services */}
                  <div className="mb-6">
                    <h4 className="font-medium text-gray-700 mb-3">Основные</h4>
                    <div className="grid grid-cols-2 gap-2">
                      {availableServices.basic.map(service => (
                        <label key={service} className="flex items-center">
                          <input
                            type="checkbox"
                            checked={formData.services.basic.includes(service)}
                            onChange={(e) => handleServiceChange('basic', service, e.target.checked)}
                            className="w-4 h-4 mr-2"
                          />
                          <span className="text-sm">{service}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  {/* Additional Services */}
                  <div className="mb-6">
                    <h4 className="font-medium text-gray-700 mb-3">Дополнительные</h4>
                    <div className="grid grid-cols-2 gap-2">
                      {availableServices.additional.map(service => (
                        <label key={service} className="flex items-center">
                          <input
                            type="checkbox"
                            checked={formData.services.additional.includes(service)}
                            onChange={(e) => handleServiceChange('additional', service, e.target.checked)}
                            className="w-4 h-4 mr-2"
                          />
                          <span className="text-sm">{service}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  {/* Massage Services */}
                  <div className="mb-6">
                    <h4 className="font-medium text-gray-700 mb-3">Массаж</h4>
                    <div className="grid grid-cols-2 gap-2">
                      {availableServices.massage.map(service => (
                        <label key={service} className="flex items-center">
                          <input
                            type="checkbox"
                            checked={formData.services.massage.includes(service)}
                            onChange={(e) => handleServiceChange('massage', service, e.target.checked)}
                            className="w-4 h-4 mr-2"
                          />
                          <span className="text-sm">{service}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  {/* Striptease Services */}
                  <div className="mb-6">
                    <h4 className="font-medium text-gray-700 mb-3">Стриптиз</h4>
                    <div className="grid grid-cols-2 gap-2">
                      {availableServices.striptease.map(service => (
                        <label key={service} className="flex items-center">
                          <input
                            type="checkbox"
                            checked={formData.services.striptease.includes(service)}
                            onChange={(e) => handleServiceChange('striptease', service, e.target.checked)}
                            className="w-4 h-4 mr-2"
                          />
                          <span className="text-sm">{service}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  {/* Extreme Services */}
                  <div className="mb-6">
                    <h4 className="font-medium text-gray-700 mb-3">Экстрим</h4>
                    <div className="grid grid-cols-2 gap-2">
                      {availableServices.extreme.map(service => (
                        <label key={service} className="flex items-center">
                          <input
                            type="checkbox"
                            checked={formData.services.extreme.includes(service)}
                            onChange={(e) => handleServiceChange('extreme', service, e.target.checked)}
                            className="w-4 h-4 mr-2"
                          />
                          <span className="text-sm">{service}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  {/* Sadomaso Services */}
                  <div className="mb-6">
                    <h4 className="font-medium text-gray-700 mb-3">Садо-мазо</h4>
                    <div className="grid grid-cols-2 gap-2">
                      {availableServices.sadomaso.map(service => (
                        <label key={service} className="flex items-center">
                          <input
                            type="checkbox"
                            checked={formData.services.sadomaso.includes(service)}
                            onChange={(e) => handleServiceChange('sadomaso', service, e.target.checked)}
                            className="w-4 h-4 mr-2"
                          />
                          <span className="text-sm">{service}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Photo Upload Section */}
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

                {/* Submit Button */}
                <div className="pt-6 border-t border-gray-200">
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="bg-blue-600 text-white px-8 py-3 rounded hover:bg-blue-700 transition-colors disabled:bg-blue-400 flex items-center gap-2"
                  >
                    {isLoading ? 'Сохранение...' : '✓ Сохранить'}
                  </button>
                  
                  <div className="mt-4 text-sm text-gray-600">
                    Если у вас возникнут вопросы, наша команда всегда с радостью поможет! Пишите в телеграм @cc_minded
                  </div>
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

export default AddProfilePage;