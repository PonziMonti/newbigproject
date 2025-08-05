import React, { useState } from 'react';
import { useParams } from 'react-router-dom';
import Header from '../components/Header';
import Sidebar from '../components/Sidebar';
import ServiceCard from '../components/ServiceCard';
import TelegramBanner from '../components/TelegramBanner';
import MobileHeader from '../components/MobileHeader';
import { ServiceProvider } from '../types/ServiceProvider';
import { supabase } from '../lib/supabase';

const mockServices: ServiceProvider[] = [
  {
    id: 1,
    name: 'ФЕЯ DIANA',
    username: '@Mery_Cat88',
    phone: '+998 900039060',
    age: 27,
    height: 160,
    weight: 50,
    bust: 1,
    category: 'Проститутки',
    hourlyRate: 1300000,
    halfDayRate: 2600000,
    nightRate: 5000000,
    type: 'vip',
    verified: true,
    image: 'https://images.pexels.com/photos/1239291/pexels-photo-1239291.jpeg?auto=compress&cs=tinysrgb&w=300&h=400&fit=crop',
    location: 'Ташкент',
    description: 'Профессиональный консультант с большим опытом работы',
    photos: 3,
    comments: 59,
    atHome: true,
    outcall: true,
    services: ['Классический секс', 'Групповой секс', 'Минет с презервативом']
  },
  {
    id: 2,
    name: 'ФЕЯ МАРИЯ_RUSS',
    username: '@Anna_Volk25',
    phone: '+998 909985550',
    age: 25,
    height: 170,
    weight: 55,
    bust: 3,
    category: 'Проститутки',
    hourlyRate: 4000000,
    halfDayRate: 17000000,
    nightRate: 0,
    type: 'vip',
    verified: true,
    image: 'https://images.pexels.com/photos/1036623/pexels-photo-1036623.jpeg?auto=compress&cs=tinysrgb&w=300&h=400&fit=crop',
    location: 'Ташкент',
    description: 'Креативный дизайнер интерьеров',
    photos: 4,
    comments: 0,
    atHome: true,
    outcall: true,
    services: ['Классический секс', 'Лесбийский секс', 'Минет без презерватива', 'Кунилингус']
  },
  {
    id: 3,
    name: 'МАССАЖИСТКА MUNISKA',
    username: '@MohnatkaLara',
    phone: '+998 971112928',
    age: 19,
    height: 170,
    weight: 54,
    bust: 2,
    category: 'Массажистки',
    hourlyRate: 500000,
    halfDayRate: 0,
    nightRate: 0,
    type: 'premium',
    verified: false,
    image: 'https://images.pexels.com/photos/1181686/pexels-photo-1181686.jpeg?auto=compress&cs=tinysrgb&w=300&h=400&fit=crop',
    location: 'Ташкент',
    description: 'Профессиональный массажист',
    photos: 6,
    comments: 0,
    atHome: true,
    outcall: false,
    services: ['Расслабляющий массаж', 'Классический массаж']
  },
  {
    id: 4,
    name: 'ФЕЯ KARINA',
    username: '@Regina_0020',
    phone: '+998 909885550',
    age: 25,
    height: 170,
    weight: 60,
    bust: 3,
    category: 'Проститутки',
    hourlyRate: 1500000,
    halfDayRate: 5000000,
    nightRate: 8000000,
    type: 'premium',
    verified: true,
    image: 'https://images.pexels.com/photos/1858175/pexels-photo-1858175.jpeg?auto=compress&cs=tinysrgb&w=300&h=400&fit=crop',
    location: 'Ташкент',
    description: 'Профессиональный фотограф',
    photos: 6,
    comments: 0,
    atHome: true,
    outcall: true,
    services: ['Классический секс', 'Групповой секс', 'Глубокий минет', 'Стриптиз пробы']
  },
  {
    id: 5,
    name: 'ФЕЯ KARINA',
    username: '@elladolll',
    phone: '+37443781104',
    age: 23,
    height: 175,
    weight: 57,
    bust: 2,
    category: 'Трансексуалки',
    hourlyRate: 2600000,
    halfDayRate: 3500000,
    nightRate: 0,
    type: 'standard',
    verified: true,
    image: 'https://images.pexels.com/photos/1130626/pexels-photo-1130626.jpeg?auto=compress&cs=tinysrgb&w=300&h=400&fit=crop',
    location: 'Ташкент',
    description: 'Опытный переводчик',
    photos: 7,
    comments: 1,
    atHome: true,
    outcall: true,
    services: ['Классический секс', 'Анилингус мне (даме)']
  },
  {
    id: 6,
    name: 'ФЕЯ ALSU S.W',
    username: '@MohnatkaLara',
    phone: '+998 774437602',
    age: 21,
    height: 168,
    weight: 50,
    bust: 2.5,
    category: 'Парни',
    hourlyRate: 1100000,
    halfDayRate: 1800000,
    nightRate: 5100000,
    type: 'standard',
    verified: false,
    image: 'https://images.pexels.com/photos/1065084/pexels-photo-1065084.jpeg?auto=compress&cs=tinysrgb&w=300&h=400&fit=crop',
    location: 'Ташкент',
    description: 'Квалифицированный репетитор',
    photos: 5,
    comments: 0,
    atHome: true,
    outcall: true,
    services: ['Классический секс', 'Групповой секс', 'Услуги семейной паре']
  }
];

const CategoryPage: React.FC = () => {
  const { categoryName } = useParams<{ categoryName: string }>();
  const [searchTerm, setSearchTerm] = useState('');
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [publishedServices, setPublishedServices] = useState<ServiceProvider[]>([]);
  const [loading, setLoading] = useState(true);

  React.useEffect(() => {
    loadPublishedProfiles();
  }, []);

  const loadPublishedProfiles = async () => {
    try {
      setLoading(true);
      
      // Load published profiles from Supabase
      const { data: profiles, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('published', true);

      if (error) {
        console.error('Error loading profiles:', error);
      if (error) {
        console.warn('Failed to load profiles from database:', error);
        // Fallback to localStorage
        const localProfiles = JSON.parse(localStorage.getItem('profiles') || '[]');
        setProfiles(localProfiles.filter((p: any) => p.published && p.category === category));
        return;
      }
        setPublishedServices(mockServices);
        return;
      }

      // Convert database profiles to ServiceProvider format
      const convertedProfiles: ServiceProvider[] = profiles.map(profile => ({
        id: parseInt(profile.id.replace(/-/g, '').substring(0, 8), 16), // Convert UUID to number for compatibility
        name: profile.name,
        username: profile.username,
        phone: profile.phone,
        age: profile.age,
        height: profile.height,
        weight: profile.weight,
        bust: profile.bust,
        category: profile.category,
        hourlyRate: profile.hourly_rate,
        halfDayRate: profile.half_day_rate,
        nightRate: profile.night_rate,
        type: profile.type as 'vip' | 'premium' | 'standard',
        verified: profile.verified,
        image: profile.image,
        images: profile.images || [],
        location: profile.location,
        description: profile.description,
        photos: profile.photos,
        comments: profile.comments_count,
        atHome: profile.at_home,
        outcall: profile.outcall,
        services: profile.services || [],
        published: profile.published,
        verificationPhoto: profile.verification_photo
      }));

      // Combine with mock services
      const combinedServices = [...mockServices, ...convertedProfiles];
      setPublishedServices(combinedServices);
    } catch (error) {
      console.warn('Error loading profiles, using localStorage fallback:', error);
      // Fallback to mock services
      setPublishedServices(mockServices);
    } finally {
      setLoading(false);
    }
  };

  const decodedCategory = decodeURIComponent(categoryName || '');
  
  const filteredServices = publishedServices.filter(service => {
    const matchesCategory = service.category === decodedCategory;
    const matchesSearch = service.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         service.category.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  // Sort services by type priority: VIP first, then Premium, then Standard
  const sortedServices = filteredServices.sort((a, b) => {
    const typeOrder = { vip: 0, premium: 1, standard: 2 };
    return typeOrder[a.type] - typeOrder[b.type];
  });
  const getCategoryTitle = () => {
    switch (decodedCategory) {
      case 'Проститутки':
        return 'Проститутки Ташкента. Секс знакомства. Интим услуги. Досуг для взрослых';
      case 'Массажистки':
        return 'Массажистки Ташкента. Эротический массаж. Релакс услуги';
      case 'Трансексуалки':
        return 'Трансексуалки Ташкента. Транс услуги. Досуг для взрослых';
      case 'Парни':
        return 'Парни Ташкента. Мужской эскорт. Досуг услуги';
      default:
        return 'Услуги в Ташкенте';
    }
  };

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
        <div className="flex gap-6">
          {/* Main Content */}
          <div className="flex-1">
            <TelegramBanner />
            
            <div className="mb-4">
              <h1 className="text-xl font-normal text-gray-800 mb-2">
                {getCategoryTitle()}
              </h1>
            </div>

            {loading ? (
              <div className="flex justify-center items-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                <span className="ml-2 text-gray-600">Загрузка анкет...</span>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {sortedServices.map(service => (
                    <ServiceCard key={service.id} service={service} />
                  ))}
                </div>

                {sortedServices.length === 0 && (
                  <div className="text-center py-8">
                    <p className="text-gray-500">В данной категории пока нет объявлений</p>
                  </div>
                )}
              </>
            )}
          </div>

          {/* Sidebar - Hidden on mobile */}
          <div className="hidden lg:block w-80">
            <Sidebar 
              searchTerm={searchTerm}
              setSearchTerm={setSearchTerm}
              selectedCategory={decodedCategory}
              setSelectedCategory={() => {}}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default CategoryPage;