import React, { useState } from 'react';
import { X, Phone, MessageCircle, ChevronLeft, ChevronRight, MapPin, Maximize2 } from 'lucide-react';
import { ServiceProvider } from '../types/ServiceProvider';
import { supabase } from '../lib/supabase';

interface Comment {
  id: string;
  profileId: number;
  author: string;
  text: string;
  createdAt: string;
  approved: boolean;
}

interface ProfileModalProps {
  service: ServiceProvider;
  isOpen: boolean;
  onClose: () => void;
}

const ProfileModal: React.FC<ProfileModalProps> = ({ service, isOpen, onClose }) => {
  const [currentPhotoIndex, setCurrentPhotoIndex] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [fullscreenPhotoIndex, setFullscreenPhotoIndex] = useState(0);
  const [comment, setComment] = useState('');
  const [comments, setComments] = useState<Comment[]>([]);
  const [commentCount, setCommentCount] = useState(0);

  const serviceImages = service.images && service.images.length > 0 ? service.images : [service.image];

  React.useEffect(() => {
    if (isOpen) {
      loadComments();
      setCurrentPhotoIndex(0);
    }
  }, [isOpen, service.id]);

  const loadComments = () => {
    loadCommentsFromSupabase();
  };

  const loadCommentsFromSupabase = async () => {
    try {
      // Try to find the profile in Supabase first
      const { data: profiles } = await supabase
        .from('profiles')
        .select('id')
        .eq('name', service.name)
        .eq('phone', service.phone)
        .limit(1);

      let profileId = null;
      if (profiles && profiles.length > 0) {
        profileId = profiles[0].id;
      }

      if (profileId) {
        // Load comments from Supabase
        const { data: supabaseComments, error } = await supabase
          .from('comments')
          .select('*')
          .eq('profile_id', profileId)
          .eq('approved', true)
          .order('created_at', { ascending: false });

        if (!error && supabaseComments) {
          const convertedComments: Comment[] = supabaseComments.map(comment => ({
            id: comment.id,
            profileId: service.id, // Use the service ID for compatibility
            author: comment.author,
            text: comment.text,
            createdAt: comment.created_at,
            approved: comment.approved
          }));
          
          setComments(convertedComments);
          setCommentCount(convertedComments.length);
          return;
        }
      }

      // Fallback to localStorage
      const allComments = JSON.parse(localStorage.getItem('uzkiss_comments') || '[]');
      const profileComments = allComments.filter((c: Comment) => 
        c.profileId === service.id
      );
      setComments(profileComments);
      setCommentCount(profileComments.length);
    } catch (error) {
      console.error('Error loading comments:', error);
      // Fallback to localStorage
      const allComments = JSON.parse(localStorage.getItem('uzkiss_comments') || '[]');
      const profileComments = allComments.filter((c: Comment) => 
        c.profileId === service.id
      );
      setComments(profileComments);
      setCommentCount(profileComments.length);
    }
  };

  if (!isOpen) return null;

  const formatPrice = (price: number) => {
    if (price === 0) return '-';
    return price.toLocaleString('uz-UZ').replace(/,/g, ' ') + ' сум';
  };

  const nextPhoto = () => {
    setCurrentPhotoIndex((prev) => (prev + 1) % serviceImages.length);
  };

  const prevPhoto = () => {
    setCurrentPhotoIndex((prev) => (prev - 1 + serviceImages.length) % serviceImages.length);
  };

  const openFullscreen = (index: number) => {
    setFullscreenPhotoIndex(index);
    setIsFullscreen(true);
  };

  const closeFullscreen = () => {
    setIsFullscreen(false);
  };

  const nextFullscreenPhoto = () => {
    setFullscreenPhotoIndex((prev) => (prev + 1) % serviceImages.length);
  };

  const prevFullscreenPhoto = () => {
    setFullscreenPhotoIndex((prev) => (prev - 1 + serviceImages.length) % serviceImages.length);
  };

  const handleCommentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!comment.trim()) return;

    submitCommentToSupabase();
  };

  const submitCommentToSupabase = async () => {
    try {
      // Try to find the profile in Supabase first
      const { data: profiles } = await supabase
        .from('profiles')
        .select('id')
        .eq('name', service.name)
        .eq('phone', service.phone)
        .limit(1);

      let profileId = null;
      if (profiles && profiles.length > 0) {
        profileId = profiles[0].id;
      }

      if (profileId) {
        // Insert comment into Supabase
        const { error } = await supabase
          .from('comments')
          .insert({
            profile_id: profileId,
            author: 'Аноним',
            text: comment.trim(),
            approved: true
          });

        if (!error) {
          loadComments();
          setComment('');
          return;
        }
      }

      // Fallback to localStorage
      const newComment: Comment = {
        id: Date.now().toString(),
        profileId: service.id,
        author: 'Аноним',
        text: comment.trim(),
        createdAt: new Date().toISOString(),
        approved: true
      };

      const allComments = JSON.parse(localStorage.getItem('uzkiss_comments') || '[]');
      allComments.push(newComment);
      localStorage.setItem('uzkiss_comments', JSON.stringify(allComments));

      loadComments();
      setComment('');
    } catch (error) {
      console.error('Error submitting comment:', error);
      // Fallback to localStorage
      const newComment: Comment = {
        id: Date.now().toString(),
        profileId: service.id,
        author: 'Аноним',
        text: comment.trim(),
        createdAt: new Date().toISOString(),
        approved: true
      };

      const allComments = JSON.parse(localStorage.getItem('uzkiss_comments') || '[]');
      allComments.push(newComment);
      localStorage.setItem('uzkiss_comments', JSON.stringify(allComments));

      loadComments();
      setComment('');
    }
  };

  const getServicesList = () => {
    const services = service.services || [];
    
    const basicServices = [
      'Классический секс',
      'Лесбийский секс',
      'Анальный секс',
      'Групповой секс',
      'Минет с презервативом'
    ];
    
    const additionalServices = [
      'Минет без презерватива',
      'Кончить в рот',
      'Кончить на тело',
      'Игрушки',
      'Услуги семейной паре',
      'Сопровождение',
      'Глубокий минет',
      'Кончить на лицо',
      'Кунилингус',
      'Ролевые игры',
      'Фото/видео съемка',
      'Минет в машине',
      'Есть подруга (Ж/Ж/М)'
    ];
    
    const massageServices = [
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
    ];
    
    const stripteaseServices = [
      'Стриптиз профи',
      'Откровенное лесби-шоу',
      'Стриптиз не профи',
      'Легкое лесби шоу'
    ];
    
    const extremeServices = [
      'Анилингус вам (мужчине)',
      'Золотой дождь вам (мужчине)',
      'Копрофагия',
      'Фистинг анальный',
      'Анилингус мне (даме)',
      'Золотой дождь мне (даме)',
      'Страпон',
      'Фистинг вагинальный'
    ];
    
    const sadomasoServices = [
      'Бандаж',
      'Раб(ыня)',
      'Фетиш',
      'Госпожа',
      'Легкая доминация',
      'Трамплинг'
    ];

    return {
      basic: services.filter(s => basicServices.includes(s)),
      additional: services.filter(s => additionalServices.includes(s)),
      massage: services.filter(s => massageServices.includes(s)),
      striptease: services.filter(s => stripteaseServices.includes(s)),
      extreme: services.filter(s => extremeServices.includes(s)),
      sadomaso: services.filter(s => sadomasoServices.includes(s))
    };
  };

  const serviceCategories = getServicesList();

  return (
    <>
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
          <div className="sticky top-0 bg-white border-b border-gray-200 p-4 flex items-center justify-between">
            <h2 className="text-xl font-semibold text-gray-800">{service.name}</h2>
            <button
              onClick={onClose}
              className="text-gray-500 hover:text-gray-700 p-1"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          <div className="p-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Left Column - Photos */}
              <div>
                <div className="relative mb-4">
                  <div className="relative cursor-pointer group">
                    <img
                      src={serviceImages[currentPhotoIndex]}
                      alt={service.name}
                      className="w-full h-96 object-cover rounded-lg"
                      onClick={() => openFullscreen(currentPhotoIndex)}
                    />
                    <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-20 transition-all duration-200 rounded-lg flex items-center justify-center">
                      <Maximize2 className="w-8 h-8 text-white opacity-0 group-hover:opacity-100 transition-opacity duration-200" />
                    </div>
                  </div>
                  {serviceImages.length > 1 && (
                    <>
                      <button
                        onClick={prevPhoto}
                        className="absolute left-2 top-1/2 transform -translate-y-1/2 bg-black bg-opacity-50 text-white p-2 rounded-full hover:bg-opacity-70"
                      >
                        <ChevronLeft className="w-5 h-5" />
                      </button>
                      <button
                        onClick={nextPhoto}
                        className="absolute right-2 top-1/2 transform -translate-y-1/2 bg-black bg-opacity-50 text-white p-2 rounded-full hover:bg-opacity-70"
                      >
                        <ChevronRight className="w-5 h-5" />
                      </button>
                      <div className="absolute bottom-2 left-1/2 transform -translate-x-1/2 bg-black bg-opacity-50 text-white px-2 py-1 rounded text-sm">
                        {currentPhotoIndex + 1} / {serviceImages.length}
                      </div>
                    </>
                  )}
                </div>

                {/* Thumbnail photos */}
                {serviceImages.length > 1 && (
                  <div className="flex gap-2 overflow-x-auto">
                    {serviceImages.slice(0, 4).map((image, index) => (
                      <button
                        key={index}
                        onClick={() => {
                          setCurrentPhotoIndex(index);
                          openFullscreen(index);
                        }}
                        className={`flex-shrink-0 w-16 h-16 rounded border-2 cursor-pointer hover:opacity-80 transition-opacity ${
                          currentPhotoIndex === index ? 'border-blue-500' : 'border-gray-300'
                        }`}
                      >
                        <img
                          src={image}
                          alt={`${service.name} ${index + 1}`}
                          className="w-full h-full object-cover rounded"
                        />
                      </button>
                    ))}
                    {serviceImages.length > 4 && (
                      <div className="flex-shrink-0 w-16 h-16 rounded border-2 border-gray-300 flex items-center justify-center bg-gray-100 text-xs text-gray-600">
                        +{serviceImages.length - 4}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Right Column - Info */}
              <div className="space-y-6">
                {/* Contact Info */}
                <div className="bg-blue-50 p-4 rounded-lg">
                  <div className="flex items-center gap-2 mb-2">
                    <Phone className="w-4 h-4 text-blue-600" />
                    <span className="font-semibold text-blue-600">{service.phone}</span>
                  </div>
                  {service.username && (
                    <div className="flex items-center gap-2 mb-2">
                      <MessageCircle className="w-4 h-4 text-blue-600" />
                      <span className="text-blue-600">{service.username}</span>
                    </div>
                  )}
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-blue-600" />
                    <span className="text-blue-600">{service.location}</span>
                  </div>
                  <div className="text-sm text-gray-600 mt-2">
                    Время работы: 24/7
                  </div>
                </div>

                {/* Pricing */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-3">Тарифы</h3>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span>Ходка:</span>
                      <span className="font-medium">{formatPrice(service.hourlyRate)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>1 час:</span>
                      <span className="font-medium">{formatPrice(service.halfDayRate)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>2 часа:</span>
                      <span className="font-medium">{formatPrice(service.halfDayRate * 1.8)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Ночь:</span>
                      <span className="font-medium">{formatPrice(service.nightRate)}</span>
                    </div>
                  </div>
                </div>

                {/* Parameters */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-3">Параметры</h3>
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div>
                      <span className="text-gray-600">Возраст:</span>
                      <span className="ml-2 font-medium">{service.age}</span>
                    </div>
                    <div>
                      <span className="text-gray-600">Рост:</span>
                      <span className="ml-2 font-medium">{service.height} см</span>
                    </div>
                    <div>
                      <span className="text-gray-600">Вес:</span>
                      <span className="ml-2 font-medium">{service.weight} кг</span>
                    </div>
                    <div>
                      <span className="text-gray-600">Грудь:</span>
                      <span className="ml-2 font-medium">{service.bust}</span>
                    </div>
                    <div>
                      <span className="text-gray-600">Цвет волос:</span>
                      <span className="ml-2 font-medium">брюнет(ка)</span>
                    </div>
                    <div>
                      <span className="text-gray-600">Знание языков:</span>
                      <span className="ml-2 font-medium">Русский, Узбекский, Турецкий</span>
                    </div>
                  </div>
                  <div className="mt-2 text-sm">
                    <span className="text-gray-600">Ограничения по возрасту:</span>
                    <span className="ml-2 font-medium">25/55</span>
                  </div>
                </div>

                {/* About */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-3">О себе</h3>
                  <p className="text-sm text-gray-600 leading-relaxed">
                    {service.description || 'Я раньше работала Модельером. Я Очень люблю Веселить и Танцевать. Я Очень Веселая и Широкой Души.'}
                  </p>
                </div>

                {/* Services */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-3">Услуги</h3>
                  
                  {serviceCategories.basic.length > 0 && (
                    <div className="mb-4">
                      <h4 className="font-medium text-gray-700 mb-2">Основные:</h4>
                      <ul className="text-sm text-gray-600 space-y-1">
                        {serviceCategories.basic.map((service, index) => (
                          <li key={index}>• {service}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {serviceCategories.additional.length > 0 && (
                    <div className="mb-4">
                      <h4 className="font-medium text-gray-700 mb-2">Дополнительные:</h4>
                      <ul className="text-sm text-gray-600 space-y-1">
                        {serviceCategories.additional.map((service, index) => (
                          <li key={index}>• {service}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {serviceCategories.massage.length > 0 && (
                    <div className="mb-4">
                      <h4 className="font-medium text-gray-700 mb-2">Массаж:</h4>
                      <ul className="text-sm text-gray-600 space-y-1">
                        {serviceCategories.massage.map((service, index) => (
                          <li key={index}>• {service}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {serviceCategories.striptease.length > 0 && (
                    <div className="mb-4">
                      <h4 className="font-medium text-gray-700 mb-2">Стриптиз:</h4>
                      <ul className="text-sm text-gray-600 space-y-1">
                        {serviceCategories.striptease.map((service, index) => (
                          <li key={index}>• {service}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {serviceCategories.extreme.length > 0 && (
                    <div className="mb-4">
                      <h4 className="font-medium text-gray-700 mb-2">Экстрим:</h4>
                      <ul className="text-sm text-gray-600 space-y-1">
                        {serviceCategories.extreme.map((service, index) => (
                          <li key={index}>• {service}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {serviceCategories.sadomaso.length > 0 && (
                    <div className="mb-4">
                      <h4 className="font-medium text-gray-700 mb-2">Садо-мазо:</h4>
                      <ul className="text-sm text-gray-600 space-y-1">
                        {serviceCategories.sadomaso.map((service, index) => (
                          <li key={index}>• {service}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Default services if none selected */}
                  {(!service.services || service.services.length === 0) && (
                    <div className="mb-4">
                      <h4 className="font-medium text-gray-700 mb-2">Основные:</h4>
                      <ul className="text-sm text-gray-600 space-y-1">
                        <li>• Классический секс</li>
                        <li>• Групповой секс</li>
                        <li>• Лесбийский секс</li>
                        <li>• Минет с презервативом</li>
                      </ul>
                    </div>
                  )}
                </div>

                {/* Location options */}
                <div>
                  <div className="flex items-center gap-4 text-sm">
                    <div className="flex items-center gap-1">
                      <span className={`w-3 h-3 rounded-full ${service.atHome ? 'bg-green-500' : 'bg-red-500'}`}></span>
                      <span>У себя</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <span className={`w-3 h-3 rounded-full ${service.outcall ? 'bg-green-500' : 'bg-red-500'}`}></span>
                      <span>Выезд</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Comments Section */}
            <div className="mt-8 border-t border-gray-200 pt-6">
              {/* Existing Comments */}
              {comments.length > 0 && (
                <div className="mb-6">
                  <h3 className="text-lg font-semibold text-gray-800 mb-4">Комментарии</h3>
                  <div className="space-y-4">
                    {comments.map((comment) => (
                      <div key={comment.id} className="bg-gray-50 p-4 rounded-lg">
                        <div className="flex items-center justify-between mb-2">
                          <span className="font-medium text-gray-800">{comment.author}</span>
                          <span className="text-sm text-gray-500">
                            {new Date(comment.createdAt).toLocaleDateString('ru-RU')}
                          </span>
                        </div>
                        <p className="text-gray-700 text-sm">{comment.text}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <h3 className="text-lg font-semibold text-gray-800 mb-4">Добавить комментарий</h3>
              
              <form onSubmit={handleCommentSubmit} className="mb-6">
                <textarea
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Ваш комментарий"
                  className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-blue-500 resize-none"
                  rows={4}
                />
                <button
                  type="submit"
                  className="mt-2 bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition-colors"
                >
                  Отправить
                </button>
              </form>

              <div className="text-sm text-gray-600">
                Всего комментариев: {commentCount}
              </div>
            </div>

            {/* Similar profiles */}
            <div className="mt-8 border-t border-gray-200 pt-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">Вам могут понравиться</h3>
              <div className="text-sm text-gray-600">
                Здесь будут показаны похожие анкеты...
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Fullscreen Image Viewer */}
      {isFullscreen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-95 flex items-center justify-center z-[60]"
          onClick={closeFullscreen}
        >
          <div className="relative max-w-full max-h-full" onClick={(e) => e.stopPropagation()}>
            <img
              src={serviceImages[fullscreenPhotoIndex]}
              alt={`${service.name} ${fullscreenPhotoIndex + 1}`}
              className="max-w-full max-h-full object-contain"
            />
            
            {/* Close button */}
            <button
              onClick={closeFullscreen}
              className="absolute top-4 right-4 bg-black bg-opacity-50 text-white p-2 rounded-full hover:bg-opacity-70 transition-all"
            >
              <X className="w-6 h-6" />
            </button>

            {/* Navigation buttons */}
            {serviceImages.length > 1 && (
              <>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    prevFullscreenPhoto();
                  }}
                  className="absolute left-4 top-1/2 transform -translate-y-1/2 bg-black bg-opacity-50 text-white p-3 rounded-full hover:bg-opacity-70 transition-all"
                >
                  <ChevronLeft className="w-6 h-6" />
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    nextFullscreenPhoto();
                  }}
                  className="absolute right-4 top-1/2 transform -translate-y-1/2 bg-black bg-opacity-50 text-white p-3 rounded-full hover:bg-opacity-70 transition-all"
                >
                  <ChevronRight className="w-6 h-6" />
                </button>
              </>
            )}

            {/* Photo counter */}
            <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 bg-black bg-opacity-50 text-white px-3 py-1 rounded-full text-sm">
              {fullscreenPhotoIndex + 1} / {serviceImages.length}
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default ProfileModal;