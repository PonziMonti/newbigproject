import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Edit, Plus, MessageCircle } from 'lucide-react';
import Header from '../components/Header';
import MobileHeader from '../components/MobileHeader';
import Sidebar from '../components/Sidebar';
import { useAuth } from '../context/AuthContext';
import { ServiceProvider } from '../types/ServiceProvider';
import { supabase } from '../lib/supabase';

interface PublishModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const PublishModal: React.FC<PublishModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  const handleAdminContact = () => {
    window.open('https://t.me/cc_minded', '_blank');
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">
          Публикация анкеты
        </h3>
        <p className="text-gray-600 mb-6">
          Свяжитесь с администратором ниже
        </p>
        <div className="flex gap-3">
          <button
            onClick={handleAdminContact}
            className="bg-blue-500 text-white px-6 py-2 rounded hover:bg-blue-600 transition-colors flex items-center gap-2"
          >
            <MessageCircle className="w-4 h-4" />
            Админ
          </button>
          <button
            onClick={onClose}
            className="bg-gray-500 text-white px-6 py-2 rounded hover:bg-gray-600 transition-colors"
          >
            Отменить
          </button>
        </div>
      </div>
    </div>
  );
};

const ProfileManagementPage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [userProfiles, setUserProfiles] = useState<ServiceProvider[]>([]);
  const [publishModalOpen, setPublishModalOpen] = useState(false);
  const [selectedProfileId, setSelectedProfileId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      navigate('/');
      return;
    }

    loadUserProfiles();
  }, [user, navigate]);

  const loadUserProfiles = async () => {
    try {
      setLoading(true);
      
      // Load user's profiles from Supabase
      const { data: profiles, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_id', user!.id);

      if (error) {
      if (error) {
        console.warn('Failed to load user profiles from database:', error);
        // Fallback to localStorage
        const localProfiles = JSON.parse(localStorage.getItem('profiles') || '[]');
        setProfiles(localProfiles.filter((p: any) => p.user_id === user.id));
        return;
      }
        // Fallback to localStorage
        const savedProfiles = localStorage.getItem(`user_profiles_${user!.id}`);
        if (savedProfiles) {
          setUserProfiles(JSON.parse(savedProfiles));
        }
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
        verificationPhoto: profile.verification_photo,
        dbId: profile.id // Store the actual database ID for updates
      }));

      setUserProfiles(convertedProfiles);
    } catch (error) {
      console.warn('Error loading user profiles, using localStorage fallback:', error);
      // Fallback to localStorage
      const savedProfiles = localStorage.getItem(`user_profiles_${user!.id}`);
      if (savedProfiles) {
        setUserProfiles(JSON.parse(savedProfiles));
      }
    } finally {
      setLoading(false);
    }
  };

  const handleEditProfile = (profileId: number) => {
    const profile = userProfiles.find(p => p.id === profileId);
    if (profile && (profile as any).dbId) {
      // Use database ID for editing
      navigate(`/edit-profile/${(profile as any).dbId}`);
    } else {
      // Fallback to legacy ID
      navigate(`/edit-profile/${profileId}`);
    }
  };

  const handlePublishProfile = (profileId: number) => {
    setSelectedProfileId(profileId);
    setPublishModalOpen(true);
  };

  const formatPrice = (price: number) => {
    if (price === 0) return '-';
    return price.toLocaleString('uz-UZ').replace(/,/g, ' ');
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
          <span>Мои объявления</span>
        </div>

        <div className="flex gap-6">
          {/* Main Content */}
          <div className="flex-1">
            <div className="bg-white rounded border border-gray-300 p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-gray-800">
                  Мои объявления
                </h2>
                <Link
                  to="/add-profile"
                  className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition-colors flex items-center gap-2"
                >
                  <Plus className="w-4 h-4" />
                  Добавить анкету
                </Link>
              </div>

              {userProfiles.length === 0 ? (
                <div className="text-center py-12">
                  <div className="text-gray-400 mb-4">
                    <Plus className="w-16 h-16 mx-auto" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-2">
                    У вас пока нет объявлений
                  </h3>
                  <p className="text-gray-500 mb-4">
                    Создайте свою первую анкету, чтобы начать получать клиентов
                  </p>
                  <Link
                    to="/add-profile"
                    className="bg-blue-600 text-white px-6 py-3 rounded hover:bg-blue-700 transition-colors inline-flex items-center gap-2"
                  >
                    <Plus className="w-4 h-4" />
                    Создать анкету
                  </Link>
                </div>
              ) : (
                <div className="space-y-4">
                  {userProfiles.map((profile) => (
                    <div key={profile.id} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex gap-4">
                        {/* Profile Image */}
                        <div className="flex-shrink-0">
                          <img
                            src={profile.image}
                            alt={profile.name}
                            className="w-32 h-40 object-cover rounded"
                          />
                        </div>

                        {/* Profile Info */}
                        <div className="flex-1">
                          <div className="flex items-start justify-between mb-2">
                            <h3 className="text-lg font-semibold text-gray-800">
                              {profile.name}
                            </h3>
                            <div className="flex gap-2">
                              <button
                                onClick={() => handleEditProfile(profile.id)}
                                className="bg-blue-600 text-white px-3 py-1 rounded text-sm hover:bg-blue-700 transition-colors flex items-center gap-1"
                              >
                                <Edit className="w-3 h-3" />
                                Изменить
                              </button>
                              <button
                                onClick={() => handlePublishProfile(profile.id)}
                                className="bg-green-600 text-white px-3 py-1 rounded text-sm hover:bg-green-700 transition-colors"
                              >
                                Опубликовать
                              </button>
                            </div>
                          </div>

                          <div className="grid grid-cols-2 gap-4 text-sm mb-3">
                            <div>
                              <span className="text-gray-600">Категория:</span>
                              <span className="ml-2 font-medium">{profile.category}</span>
                            </div>
                            <div>
                              <span className="text-gray-600">Возраст:</span>
                              <span className="ml-2 font-medium">{profile.age}</span>
                            </div>
                            <div>
                              <span className="text-gray-600">Телефон:</span>
                              <span className="ml-2 font-medium">{profile.phone}</span>
                            </div>
                            <div>
                              <span className="text-gray-600">Локация:</span>
                              <span className="ml-2 font-medium">{profile.location}</span>
                            </div>
                          </div>

                          <div className="grid grid-cols-3 gap-4 text-sm mb-4">
                            <div>
                              <span className="text-gray-600">Ходка:</span>
                              <span className="ml-2 font-medium">{formatPrice(profile.hourlyRate)}</span>
                            </div>
                            <div>
                              <span className="text-gray-600">1 час:</span>
                              <span className="ml-2 font-medium">{formatPrice(profile.halfDayRate)}</span>
                            </div>
                            <div>
                              <span className="text-gray-600">Ночь:</span>
                              <span className="ml-2 font-medium">{formatPrice(profile.nightRate)}</span>
                            </div>
                          </div>

                          <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                            {profile.description}
                          </p>

                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-4 text-sm text-gray-500">
                              <span>Фото: {profile.photos}</span>
                              <span>Комментарии: {profile.comments}</span>
                              <span className={`px-2 py-1 rounded text-xs font-medium ${
                                profile.published ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                              }`}>
                                {profile.published ? 'Опубликовано' : 'Не опубликовано'}
                              </span>
                              <span className={`px-2 py-1 rounded text-xs font-medium ${
                                profile.type === 'vip' ? 'bg-pink-100 text-pink-800' :
                                profile.type === 'premium' ? 'bg-green-100 text-green-800' :
                                'bg-gray-100 text-gray-800'
                              }`}>
                                {profile.type.toUpperCase()}
                              </span>
                            </div>
                          </div>

                          {/* Services Preview */}
                          {profile.services && profile.services.length > 0 && (
                            <div className="mt-3 pt-3 border-t border-gray-200">
                              <h4 className="text-sm font-medium text-gray-700 mb-2">Услуги:</h4>
                              <div className="flex flex-wrap gap-1">
                                {profile.services.slice(0, 5).map((service, index) => (
                                  <span key={index} className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded">
                                    {service}
                                  </span>
                                ))}
                                {profile.services.length > 5 && (
                                  <span className="text-xs text-gray-500">
                                    +{profile.services.length - 5} еще
                                  </span>
                                )}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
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

      <PublishModal 
        isOpen={publishModalOpen}
        onClose={() => setPublishModalOpen(false)}
      />
    </div>
  );
};

export default ProfileManagementPage;