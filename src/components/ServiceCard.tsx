import React from 'react';
import { Phone, MessageCircle, CheckCircle, XCircle, Camera } from 'lucide-react';
import { ServiceProvider } from '../types/ServiceProvider';
import ProfileModal from './ProfileModal';
import { supabase } from '../lib/supabase';

interface ServiceCardProps {
  service: ServiceProvider;
}

const ServiceCard: React.FC<ServiceCardProps> = ({ service }) => {
  const [isModalOpen, setIsModalOpen] = React.useState(false);
  const [commentCount, setCommentCount] = React.useState(0);

  React.useEffect(() => {
    // Load real comment count
    loadCommentCount();
  }, [service.id]);

  const loadCommentCount = async () => {
    try {
      // Try to find the profile in Supabase first
      const { data: profiles, error: supabaseError } = await supabase
        .from('profiles')
        .select('id, comments_count')
        .eq('name', service.name)
        .eq('phone', service.phone)
      if (supabaseError) {
        console.warn('Failed to load comment count from database:', supabaseError);
        // Fallback to localStorage
        const allComments = JSON.parse(localStorage.getItem('uzkiss_comments') || '[]');
        const profileComments = allComments.filter((c: any) => c.profileId === service.id);
        setCommentCount(profileComments.length);
        return;
      }

      if (profiles && profiles.length > 0) {
        setCommentCount(profiles[0].comments_count || 0);
        return;
      }

      // Fallback to localStorage
      const allComments = JSON.parse(localStorage.getItem('uzkiss_comments') || '[]');
      const profileComments = allComments.filter((c: any) => c.profileId === service.id);
      setCommentCount(profileComments.length);
    } catch (error) {
      console.warn('Error loading comment count, using fallback:', error);
      // Fallback to localStorage
      const allComments = JSON.parse(localStorage.getItem('uzkiss_comments') || '[]');
      const profileComments = allComments.filter((c: any) => c.profileId === service.id);
      setCommentCount(profileComments.length);
    }
  };

  // Get the correct image count and images array
  const serviceImages = service.images && service.images.length > 0 ? service.images : [service.image];
  const imageCount = serviceImages.length;
  const getBorderColor = () => {
    switch (service.type) {
      case 'vip':
        return 'border-pink-500 border-4';
      case 'premium':
        return 'border-green-500 border-4';
      default:
        return 'border-gray-300 border-2';
    }
  };

  const getBadge = () => {
    switch (service.type) {
      case 'vip':
        return (
          <div className="absolute top-2 right-2 bg-pink-500 text-white px-2 py-1 rounded text-xs font-bold shadow-lg">
            VIP
          </div>
        );
      case 'premium':
        return (
          <div className="absolute top-2 right-2 bg-green-500 text-white px-2 py-1 rounded text-xs font-bold shadow-lg">
            PREMIUM
          </div>
        );
      default:
        return null;
    }
  };

  const getButtonColor = () => {
    switch (service.type) {
      case 'vip':
        return 'bg-pink-500 hover:bg-pink-600';
      case 'premium':
        return 'bg-green-500 hover:bg-green-600';
      default:
        return 'bg-blue-500 hover:bg-blue-600';
    }
  };

  const formatPrice = (price: number) => {
    if (price === 0) return '-';
    return price.toLocaleString('uz-UZ').replace(/,/g, ' ');
  };

  return (
    <div className={`bg-white rounded border ${getBorderColor()} relative overflow-hidden`}>
      {getBadge()}
      
      <div className="p-3">
        <h3 className="font-bold text-sm text-gray-800 mb-2">{service.name}</h3>
        
        <div className="flex gap-3">
          {/* Profile Image - Left side */}
          <div className="relative flex-shrink-0">
            <img
              src={service.image}
              alt={service.name}
              className="w-48 h-56 object-cover rounded"
            />
            <div className="absolute bottom-1 left-1 bg-black bg-opacity-70 text-white text-xs px-1 py-0.5 rounded flex items-center gap-1">
              <Camera className="w-3 h-3" />
              {imageCount}
            </div>
          </div>

          {/* Profile Info - Right side */}
          <div className="flex-1 min-w-0 flex flex-col">
            <div className="flex-1">
              <div className="flex items-center gap-1 mb-2">
                <Phone className="w-3 h-3 text-red-500" />
                <span className="font-semibold text-red-600 text-sm">{service.phone}</span>
              </div>

              {service.username && (
                <div className="flex items-center gap-1 mb-2">
                  <MessageCircle className="w-3 h-3 text-red-500" />
                  <span className="text-xs text-red-500">{service.username}</span>
                </div>
              )}

              <div className="space-y-0.5 text-xs mb-3">
                <div className="flex">
                  <span className="text-red-500 w-16">▶ Возраст:</span>
                  <span className="font-medium">{service.age}</span>
                </div>
                <div className="flex">
                  <span className="text-red-500 w-16">▶ Рост:</span>
                  <span className="font-medium">{service.height}</span>
                </div>
                <div className="flex">
                  <span className="text-red-500 w-16">▶ Вес:</span>
                  <span className="font-medium">{service.weight}</span>
                </div>
                <div className="flex">
                  <span className="text-red-500 w-16">▶ Грудь:</span>
                  <span className="font-medium">{service.bust}</span>
                </div>
              </div>

              <div className="space-y-0.5 text-xs mb-3">
                <div className="flex">
                  <span className="text-red-500 w-16">▶ Ходка:</span>
                  <span className="font-semibold">{formatPrice(service.hourlyRate)}</span>
                </div>
                <div className="flex">
                  <span className="text-red-500 w-16">▶ 1 час:</span>
                  <span className="font-semibold">{formatPrice(service.halfDayRate)}</span>
                </div>
                <div className="flex">
                  <span className="text-red-500 w-16">▶ Ночь:</span>
                  <span className="font-semibold">{formatPrice(service.nightRate)}</span>
                </div>
              </div>

              <div className="space-y-0.5 text-xs mb-2">
                <div className="flex items-center gap-1">
                  {service.atHome ? (
                    <CheckCircle className="w-3 h-3 text-green-500" />
                  ) : (
                    <XCircle className="w-3 h-3 text-red-500" />
                  )}
                  <span>У себя</span>
                </div>
                <div className="flex items-center gap-1">
                  {service.outcall ? (
                    <CheckCircle className="w-3 h-3 text-green-500" />
                  ) : (
                    <XCircle className="w-3 h-3 text-red-500" />
                  )}
                  <span>Выезд</span>
                </div>
              </div>

              <div className="mb-2">
                <span className="text-blue-600 text-xs">▶ {service.location}</span>
              </div>

              {/* Services Preview */}
              {service.services && service.services.length > 0 && (
                <div className="mb-2">
                  <div className="text-xs text-gray-600 mb-1">Услуги:</div>
                  <div className="flex flex-wrap gap-1">
                    {service.services.slice(0, 3).map((serviceItem, index) => (
                      <span key={index} className="bg-blue-100 text-blue-800 text-xs px-1 py-0.5 rounded">
                        {serviceItem}
                      </span>
                    ))}
                    {service.services.length > 3 && (
                      <span className="text-xs text-gray-500">
                        +{service.services.length - 3}
                      </span>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* ФОТО РЕАЛЬНОЕ badge - positioned above button */}
            <div className="flex justify-between items-end">
              <div className="flex items-center gap-1 text-gray-500">
                <MessageCircle className="w-3 h-3" />
                <span className="text-xs">{commentCount}</span>
              </div>
              
              <div className="flex flex-col items-end justify-end h-20 gap-2">
                <div className="flex-1 flex items-end">
                  {/* ФОТО РЕАЛЬНОЕ badge */}
                  {service.verified && (
                    <div className="w-16 h-16 bg-white border-2 border-gray-300 rounded-full flex items-center justify-center">
                      <div className="text-xs text-gray-600 text-center leading-tight font-medium">
                        <div>ФОТО</div>
                        <div>РЕАЛЬНОЕ</div>
                      </div>
                    </div>
                  )}
                </div>
                
                <button 
                  onClick={() => setIsModalOpen(true)}
                  className={`px-4 py-1 rounded text-white text-xs font-medium transition-colors ${getButtonColor()}`}
                >
                  Подробнее...
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <ProfileModal 
        service={service}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </div>
  );
};

export default ServiceCard;