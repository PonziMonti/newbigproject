import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  Users, 
  FileText, 
  CheckCircle, 
  XCircle, 
  Edit, 
  Trash2, 
  Eye,
  Upload,
  Star,
  Crown,
  Shield,
  Download,
  Settings,
  Save,
  User,
  Mail,
  Lock,
  Award
} from 'lucide-react';
import Header from '../components/Header';
import MobileHeader from '../components/MobileHeader';
import { useAuth } from '../context/AuthContext';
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

const AdminPage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'posts' | 'comments' | 'users' | 'settings'>('posts');
  const [allProfiles, setAllProfiles] = useState<ServiceProvider[]>([]);
  const [allComments, setAllComments] = useState<Comment[]>([]);
  const [selectedProfile, setSelectedProfile] = useState<ServiceProvider | null>(null);
  const [loading, setLoading] = useState(true);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [photoUploads, setPhotoUploads] = useState<string[]>([]);
  const [photoUpload, setPhotoUpload] = useState<string | null>(null);
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);
  const [adminSettings, setAdminSettings] = useState({
    login: user?.login || '',
    email: user?.email || '',
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [settingsError, setSettingsError] = useState('');
  const [settingsSuccess, setSettingsSuccess] = useState('');

  useEffect(() => {
    if (!user || !user.isAdmin) {
      navigate('/');
      return;
    }

    loadAllProfiles();
    loadAllComments();
  }, [user, navigate]);

  const loadAllProfiles = () => {
    loadAllProfilesFromSupabase();
  };

  const loadAllProfilesFromSupabase = async () => {
    try {
      setLoading(true);
      
      // Load all profiles from Supabase with user information
      const { data: profiles, error } = await supabase
        .from('profiles')
        .select(`
          *,
          user:user_id (
            email
          )
        `);

      if (error) {
        console.warn('Failed to load profiles from database:', error);
        // Fallback to localStorage
        loadAllProfilesFromLocalStorage();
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
        dbId: profile.id, // Store the actual database ID for updates
        ownerId: profile.user_id,
        ownerLogin: (profile as any).user?.email || 'Unknown'
      }));

      setAllProfiles(convertedProfiles);
    } catch (error) {
      console.warn('Error loading profiles, using localStorage fallback:', error);
      // Fallback to localStorage
      loadAllProfilesFromLocalStorage();
    } finally {
      setLoading(false);
    }
  };

  const loadAllProfilesFromLocalStorage = () => {
    try {
      const users = JSON.parse(localStorage.getItem('uzkiss_users') || '[]');
      const profiles: ServiceProvider[] = [];
      const seenProfileIds = new Set<number>();
      
      users.forEach((u: any) => {
        const storedProfiles = localStorage.getItem(`user_profiles_${u.id}`);
        if (storedProfiles) {
          const parsedProfiles = JSON.parse(storedProfiles);
          // Add user info to each profile
          parsedProfiles.forEach((p: ServiceProvider) => {
            // Only add if we haven't seen this profile ID before
            if (!seenProfileIds.has(p.id)) {
              seenProfileIds.add(p.id);
              profiles.push({
                ...p,
                ownerId: u.id,
                ownerLogin: u.login
              });
            }
          });
        }
      });

      setAllProfiles(profiles);
    } catch (error) {
      console.error('Error loading profiles from localStorage:', error);
      setAllProfiles([]);
    } finally {
      setLoading(false);
    }
  };

  const loadAllComments = () => {
    loadCommentsFromSupabase();
  };

  const loadCommentsFromSupabase = async () => {
    try {
      const { data: comments, error } = await supabase
        .from('comments')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error loading comments:', error);
        // Fallback to localStorage
        const localComments = JSON.parse(localStorage.getItem('uzkiss_comments') || '[]');
        setAllComments(localComments);
        return;
      }

      // Convert to expected format
      const convertedComments: Comment[] = comments.map(comment => ({
        id: comment.id,
        profileId: parseInt(comment.profile_id.replace(/-/g, '').substring(0, 8), 16), // Convert UUID to number for compatibility
        author: comment.author,
        text: comment.text,
        createdAt: comment.created_at,
        approved: comment.approved
      }));

      setAllComments(convertedComments);
    } catch (error) {
      console.error('Error loading comments from Supabase:', error);
      // Fallback to localStorage
      const localComments = JSON.parse(localStorage.getItem('uzkiss_comments') || '[]');
      setAllComments(localComments);
    }
  };

  const approveProfile = async (profileId: number) => {
    // Find the profile to approve
    const profileToApprove = allProfiles.find(profile => profile.id === profileId);
    if (profileToApprove) {
      try {
        const dbId = (profileToApprove as any).dbId;
        if (dbId) {
          // Update in Supabase
          const { error } = await supabase
            .from('profiles')
            .update({ published: true })
            .eq('id', dbId);

          if (error) {
            console.error('Error approving profile:', error);
            return;
          }
        }

        const updatedProfile = { ...profileToApprove, published: true };
        updateProfileInStorage(updatedProfile);
        
        // Update the local state
        const updatedProfiles = allProfiles.map(profile => 
          profile.id === profileId ? updatedProfile : profile
        );
        setAllProfiles(updatedProfiles);
      } catch (error) {
        console.error('Error approving profile:', error);
      }
    }
  };

  const rejectProfile = async (profileId: number) => {
    // Find the profile to reject
    const profileToReject = allProfiles.find(profile => profile.id === profileId);
    if (profileToReject) {
      try {
        const dbId = (profileToReject as any).dbId;
        if (dbId) {
          // Update in Supabase
          const { error } = await supabase
            .from('profiles')
            .update({ published: false })
            .eq('id', dbId);

          if (error) {
            console.error('Error rejecting profile:', error);
            return;
          }
        }

        const updatedProfile = { ...profileToReject, published: false };
        updateProfileInStorage(updatedProfile);
        
        // Update the local state
        const updatedProfiles = allProfiles.map(profile => 
          profile.id === profileId ? updatedProfile : profile
        );
        setAllProfiles(updatedProfiles);
      } catch (error) {
        console.error('Error rejecting profile:', error);
      }
    }
  };

  const changeProfileType = async (profileId: number, newType: 'vip' | 'premium' | 'standard') => {
    // Find the profile to update
    const profileToUpdate = allProfiles.find(profile => profile.id === profileId);
    if (profileToUpdate) {
      try {
        const dbId = (profileToUpdate as any).dbId;
        if (dbId) {
          // Update in Supabase
          const { error } = await supabase
            .from('profiles')
            .update({ type: newType })
            .eq('id', dbId);

          if (error) {
            console.error('Error updating profile type:', error);
            return;
          }
        }

        const updatedProfile = { ...profileToUpdate, type: newType };
        updateProfileInStorage(updatedProfile);
        
        // Update the local state
        const updatedProfiles = allProfiles.map(profile => 
          profile.id === profileId ? updatedProfile : profile
        );
        setAllProfiles(updatedProfiles);
      } catch (error) {
        console.error('Error updating profile type:', error);
      }
    }
  };

  const togglePhotoVerification = async (profileId: number) => {
    // Find the profile to update
    const profileToUpdate = allProfiles.find(profile => profile.id === profileId);
    if (profileToUpdate) {
      try {
        const dbId = (profileToUpdate as any).dbId;
        if (dbId) {
          // Update in Supabase
          const { error } = await supabase
            .from('profiles')
            .update({ verified: !profileToUpdate.verified })
            .eq('id', dbId);

          if (error) {
            console.error('Error updating verification status:', error);
            return;
          }
        }

        const updatedProfile = { ...profileToUpdate, verified: !profileToUpdate.verified };
        updateProfileInStorage(updatedProfile);
        
        // Update the local state
        const updatedProfiles = allProfiles.map(profile => 
          profile.id === profileId ? updatedProfile : profile
        );
        setAllProfiles(updatedProfiles);
      } catch (error) {
        console.error('Error updating verification status:', error);
      }
    }
  };

  const updateProfileInStorage = (updatedProfile: ServiceProvider) => {
    const ownerId = (updatedProfile as any).ownerId;
    if (!ownerId) return;
    
    const userProfiles = JSON.parse(localStorage.getItem(`user_profiles_${ownerId}`) || '[]');
    const profileIndex = userProfiles.findIndex((p: ServiceProvider) => 
      p.id === updatedProfile.id
    );
    
    if (profileIndex !== -1) {
      // Remove ownerId and ownerLogin from the stored profile to avoid data pollution
      const { ownerId: _, ownerLogin: __, ...cleanProfile } = updatedProfile as any;
      userProfiles[profileIndex] = cleanProfile;
      localStorage.setItem(`user_profiles_${ownerId}`, JSON.stringify(userProfiles));
    } else {
      console.warn(`Profile with ID ${updatedProfile.id} not found for user ${ownerId}`);
    }
  };

  const deleteProfile = (profileId: number) => {
    if (confirm('Вы уверены, что хотите удалить эту анкету?')) {
      const profile = allProfiles.find(p => p.id === profileId);
      if (profile) {
        const ownerId = (profile as any).ownerId;
        if (!ownerId) return;
        
        const userProfiles = JSON.parse(localStorage.getItem(`user_profiles_${ownerId}`) || '[]');
        const filteredProfiles = userProfiles.filter((p: ServiceProvider) => p.id !== profileId);
        localStorage.setItem(`user_profiles_${ownerId}`, JSON.stringify(filteredProfiles));
        
        // Remove from current view
        setAllProfiles(allProfiles.filter(p => !(p.id === profileId && (p as any).ownerId === ownerId)));
      }
    }
  };

  const openEditModal = (profile: ServiceProvider) => {
    setSelectedProfile(profile);
    setPhotoUploads([]);
    setIsEditModalOpen(true);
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
              setPhotoUploads(prev => [...prev, ...newPhotos].slice(0, 10));
            }
          }
        };
        reader.readAsDataURL(file);
      });
    }
  };

  const removeUploadedPhoto = (index: number) => {
    setPhotoUploads(prev => prev.filter((_, i) => i !== index));
  };

  const removeExistingPhoto = (index: number) => {
    if (selectedProfile) {
      const updatedImages = [...(selectedProfile.images || [selectedProfile.image])];
      updatedImages.splice(index, 1);
      
      const updatedProfile = {
        ...selectedProfile,
        images: updatedImages,
        image: updatedImages[0] || selectedProfile.image,
        photos: updatedImages.length
      };
      
      updateProfileInStorage(updatedProfile);
      
      const updatedProfiles = allProfiles.map(profile => 
        profile.id === selectedProfile.id ? updatedProfile : profile
      );
      setAllProfiles(updatedProfiles);
      setSelectedProfile(updatedProfile);
    }
  };

  const updateProfilePhotos = () => {
    if (selectedProfile) {
      const existingImages = selectedProfile.images || [selectedProfile.image];
      const allImages = [...existingImages, ...photoUploads];
      
      const updatedProfile = {
        ...selectedProfile,
        images: allImages,
        image: allImages[0],
        photos: allImages.length
      };
      
      updateProfileInStorage(updatedProfile);
      
      const updatedProfiles = allProfiles.map(profile => 
        profile.id === selectedProfile.id ? updatedProfile : profile
      );
      setAllProfiles(updatedProfiles);
      setPhotoUploads([]);
      setIsEditModalOpen(false);
      setSelectedProfile(null);
    }
  };

  const handleSinglePhotoUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        if (e.target?.result) {
          setPhotoUpload(e.target.result as string);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const updateProfilePhoto = () => {
    if (selectedProfile && photoUpload) {
      const updatedProfile = { ...selectedProfile, image: photoUpload };
      updateProfileInStorage(updatedProfile);
      
      const updatedProfiles = allProfiles.map(profile => 
        profile.id === selectedProfile.id ? updatedProfile : profile
      );
      setAllProfiles(updatedProfiles);
      setPhotoUpload(null);
      setIsEditModalOpen(false);
      setSelectedProfile(null);
    }
  };

  const downloadProfilePhoto = (profile: ServiceProvider) => {
    const link = document.createElement('a');
    link.href = profile.image;
    link.download = `${profile.name}_photo.jpg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const downloadVerificationPhoto = (profile: ServiceProvider) => {
    const verificationPhoto = (profile as any).verificationPhoto;
    if (verificationPhoto) {
      const link = document.createElement('a');
      link.href = verificationPhoto;
      link.download = `${profile.name}_verification.jpg`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  const deleteComment = (commentId: string) => {
    if (confirm('Вы уверены, что хотите удалить этот комментарий?')) {
      const updatedComments = allComments.filter(comment => comment.id !== commentId);
      setAllComments(updatedComments);
      localStorage.setItem('uzkiss_comments', JSON.stringify(updatedComments));
    }
  };

  const handleAdminSettingsSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSettingsError('');
    setSettingsSuccess('');

    try {
      // Validate passwords if changing password
      if (adminSettings.newPassword) {
        if (adminSettings.newPassword !== adminSettings.confirmPassword) {
          setSettingsError('Новые пароли не совпадают');
          return;
        }
        if (adminSettings.newPassword.length < 6) {
          setSettingsError('Новый пароль должен содержать минимум 6 символов');
          return;
        }
      }

      // Get users from localStorage
      const users = JSON.parse(localStorage.getItem('uzkiss_users') || '[]');
      const userIndex = users.findIndex((u: any) => u.id === user!.id);
      
      if (userIndex === -1) {
        setSettingsError('Пользователь не найден');
        return;
      }

      // Verify current password if changing password
      if (adminSettings.newPassword && users[userIndex].password !== adminSettings.currentPassword) {
        setSettingsError('Неверный текущий пароль');
        return;
      }

      // Update user data
      users[userIndex] = {
        ...users[userIndex],
        login: adminSettings.login,
        email: adminSettings.email,
        ...(adminSettings.newPassword && { password: adminSettings.newPassword })
      };

      // Save to localStorage
      localStorage.setItem('uzkiss_users', JSON.stringify(users));

      // Update current user session
      const updatedUser = {
        id: user!.id,
        login: adminSettings.login,
        email: adminSettings.email,
        isAdmin: true
      };
      localStorage.setItem('uzkiss_user', JSON.stringify(updatedUser));

      setSettingsSuccess('Настройки успешно обновлены!');
      
      // Reset password fields
      setAdminSettings({
        ...adminSettings,
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
      });

      // Force page reload to update user context
      setTimeout(() => {
        window.location.reload();
      }, 1500);

    } catch (err) {
      setSettingsError('Произошла ошибка при обновлении настроек');
    }
  };

  const formatPrice = (price: number) => {
    if (price === 0) return '-';
    return price.toLocaleString('uz-UZ').replace(/,/g, ' ');
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'vip':
        return <Crown className="w-4 h-4 text-pink-500" />;
      case 'premium':
        return <Star className="w-4 h-4 text-green-500" />;
      default:
        return <Shield className="w-4 h-4 text-gray-500" />;
    }
  };

  if (!user || !user.isAdmin) {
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
          <span>Админ панель</span>
        </div>

        <div className="bg-white rounded border border-gray-300 p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-semibold text-gray-800">
              Панель администратора
            </h2>
            <button
              onClick={() => setIsSettingsModalOpen(true)}
              className="bg-gray-600 text-white px-4 py-2 rounded hover:bg-gray-700 transition-colors flex items-center gap-2"
            >
              <Settings className="w-4 h-4" />
              Настройки админа
            </button>
          </div>

          {/* Tabs */}
          <div className="flex gap-4 mb-6 border-b border-gray-200">
            <button
              onClick={() => setActiveTab('posts')}
              className={`pb-2 px-1 border-b-2 transition-colors ${
                activeTab === 'posts' 
                  ? 'border-blue-500 text-blue-600' 
                  : 'border-transparent text-gray-600 hover:text-gray-800'
              }`}
            >
              <FileText className="w-4 h-4 inline mr-2" />
              Управление анкетами ({allProfiles.length})
            </button>
            <button
              onClick={() => setActiveTab('comments')}
              className={`pb-2 px-1 border-b-2 transition-colors ${
                activeTab === 'comments' 
                  ? 'border-blue-500 text-blue-600' 
                  : 'border-transparent text-gray-600 hover:text-gray-800'
              }`}
            >
              <Users className="w-4 h-4 inline mr-2" />
              Комментарии ({allComments.length})
            </button>
          </div>

          {/* Posts Management */}
          {activeTab === 'posts' && (
            <div className="space-y-4">
              {loading ? (
                <div className="flex justify-center items-center py-12">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                  <span className="ml-2 text-gray-600">Загрузка анкет...</span>
                </div>
              ) : allProfiles.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  Нет анкет для управления
                </div>
              ) : (
                allProfiles.map((profile) => (
                  <div key={profile.id} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex gap-4">
                      {/* Profile Image */}
                      <div className="flex-shrink-0">
                        <img
                          src={profile.image}
                          alt={profile.name}
                          className="w-24 h-32 object-cover rounded"
                        />
                      </div>

                      {/* Profile Info */}
                      <div className="flex-1">
                        <div className="flex items-start justify-between mb-2">
                          <div>
                            <h3 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
                              {profile.name}
                              {getTypeIcon(profile.type)}
                              {profile.verified && (
                                <div className="bg-green-100 text-green-800 px-2 py-1 rounded text-xs font-medium">
                                  ФОТО РЕАЛЬНОЕ
                                </div>
                              )}
                            </h3>
                            <p className="text-sm text-gray-600">
                              Владелец: {(profile as any).ownerLogin}
                            </p>
                          </div>
                          
                          <div className="flex gap-2 flex-wrap">
                            {/* Type Change Buttons */}
                            <select
                              value={profile.type}
                              onChange={(e) => changeProfileType(profile.id, e.target.value as any)}
                              className="text-xs px-2 py-1 border border-gray-300 rounded"
                            >
                              <option value="standard">STANDARD</option>
                              <option value="premium">PREMIUM</option>
                              <option value="vip">VIP</option>
                            </select>

                            <button
                              onClick={() => togglePhotoVerification(profile.id)}
                              className={`px-2 py-1 rounded text-xs font-medium transition-colors flex items-center gap-1 ${
                                profile.verified 
                                  ? 'bg-red-600 text-white hover:bg-red-700' 
                                  : 'bg-green-600 text-white hover:bg-green-700'
                              }`}
                            >
                              <Award className="w-3 h-3" />
                              {profile.verified ? 'Убрать стикер' : 'Фото реальное'}
                            </button>

                            {(profile as any).verificationPhoto && (
                              <button
                                onClick={() => downloadVerificationPhoto(profile)}
                                className="bg-orange-600 text-white px-2 py-1 rounded text-xs hover:bg-orange-700 transition-colors flex items-center gap-1"
                              >
                                <Download className="w-3 h-3" />
                                Проверочное фото
                              </button>
                            )}

                            <button
                              onClick={() => downloadProfilePhoto(profile)}
                              className="bg-purple-600 text-white px-2 py-1 rounded text-xs hover:bg-purple-700 transition-colors flex items-center gap-1"
                            >
                              <Download className="w-3 h-3" />
                              Скачать фото
                            </button>

                            <button
                              onClick={() => openEditModal(profile)}
                              className="bg-blue-600 text-white px-2 py-1 rounded text-xs hover:bg-blue-700 transition-colors flex items-center gap-1"
                            >
                              <Edit className="w-3 h-3" />
                              Изменить
                            </button>

                            {profile.published ? (
                              <button
                                onClick={() => rejectProfile(profile.id)}
                                className="bg-red-600 text-white px-2 py-1 rounded text-xs hover:bg-red-700 transition-colors flex items-center gap-1"
                              >
                                <XCircle className="w-3 h-3" />
                                Скрыть
                              </button>
                            ) : (
                              <button
                                onClick={() => approveProfile(profile.id)}
                                className="bg-green-600 text-white px-2 py-1 rounded text-xs hover:bg-green-700 transition-colors flex items-center gap-1"
                              >
                                <CheckCircle className="w-3 h-3" />
                                Одобрить
                              </button>
                            )}

                            <button
                              onClick={() => deleteProfile(profile.id)}
                              className="bg-red-600 text-white px-2 py-1 rounded text-xs hover:bg-red-700 transition-colors flex items-center gap-1"
                            >
                              <Trash2 className="w-3 h-3" />
                              Удалить
                            </button>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-xs mb-2">
                          <div>
                            <span className="text-gray-600">Категория:</span>
                            <span className="ml-1 font-medium">{profile.category}</span>
                          </div>
                          <div>
                            <span className="text-gray-600">Возраст:</span>
                            <span className="ml-1 font-medium">{profile.age}</span>
                          </div>
                          <div>
                            <span className="text-gray-600">Телефон:</span>
                            <span className="ml-1 font-medium">{profile.phone}</span>
                          </div>
                          <div>
                            <span className="text-gray-600">Статус:</span>
                            <span className={`ml-1 font-medium ${
                              profile.published ? 'text-green-600' : 'text-red-600'
                            }`}>
                              {profile.published ? 'Опубликовано' : 'Не опубликовано'}
                            </span>
                          </div>
                        </div>

                        <div className="grid grid-cols-3 gap-2 text-xs mb-2">
                          <div>
                            <span className="text-gray-600">Ходка:</span>
                            <span className="ml-1 font-medium">{formatPrice(profile.hourlyRate)}</span>
                          </div>
                          <div>
                            <span className="text-gray-600">1 час:</span>
                            <span className="ml-1 font-medium">{formatPrice(profile.halfDayRate)}</span>
                          </div>
                          <div>
                            <span className="text-gray-600">Ночь:</span>
                            <span className="ml-1 font-medium">{formatPrice(profile.nightRate)}</span>
                          </div>
                        </div>

                        <p className="text-gray-600 text-xs line-clamp-2">
                          {profile.description}
                        </p>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* Comments Management */}
          {activeTab === 'comments' && (
            <div className="space-y-4">
              {allComments.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  Нет комментариев
                </div>
              ) : (
                allComments.map((comment) => (
                  <div key={comment.id} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <h4 className="font-medium text-gray-800">{comment.author}</h4>
                        <p className="text-sm text-gray-600">
                          {new Date(comment.createdAt).toLocaleString('ru-RU')}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => deleteComment(comment.id)}
                          className="bg-red-600 text-white px-2 py-1 rounded text-xs hover:bg-red-700 transition-colors flex items-center gap-1"
                        >
                          <Trash2 className="w-3 h-3" />
                          Удалить
                        </button>
                      </div>
                    </div>
                    <p className="text-gray-700 text-sm mb-2">{comment.text}</p>
                    <div className="flex items-center gap-2 text-xs">
                      <span className="bg-green-100 text-green-800 px-2 py-1 rounded">
                        Опубликован
                      </span>
                      <span className="text-gray-500">ID анкеты: {comment.profileId}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>

      {/* Edit Profile Modal */}
      {isEditModalOpen && selectedProfile && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">
              Редактировать анкету: {selectedProfile.name}
            </h3>
            
            <div className="mb-4">
              <img
                src={selectedProfile.image}
                alt={selectedProfile.name}
                className="w-full h-48 object-cover rounded mb-2"
              />
              
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">
                  Изменить фото:
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleSinglePhotoUpload}
                  className="w-full text-sm"
                />
                
                {photoUpload && (
                  <div className="mt-2">
                    <img
                      src={photoUpload}
                      alt="Preview"
                      className="w-full h-32 object-cover rounded"
                    />
                  </div>
                )}
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={updateProfilePhoto}
                disabled={!photoUpload}
                className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition-colors disabled:bg-blue-400 flex items-center gap-2"
              >
                <Upload className="w-4 h-4" />
                Обновить фото
              </button>
              <button
                onClick={() => {
                  setIsEditModalOpen(false);
                  setSelectedProfile(null);
                  setPhotoUpload(null);
                }}
                className="bg-gray-500 text-white px-4 py-2 rounded hover:bg-gray-600 transition-colors"
              >
                Отменить
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Admin Settings Modal */}
      {isSettingsModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">
              Настройки администратора
            </h3>
            
            <form onSubmit={handleAdminSettingsSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  <User className="w-4 h-4 inline mr-1" />
                  Логин *
                </label>
                <input
                  type="text"
                  value={adminSettings.login}
                  onChange={(e) => setAdminSettings({...adminSettings, login: e.target.value})}
                  required
                  minLength={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  <Mail className="w-4 h-4 inline mr-1" />
                  Email *
                </label>
                <input
                  type="email"
                  value={adminSettings.email}
                  onChange={(e) => setAdminSettings({...adminSettings, email: e.target.value})}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-blue-500"
                />
              </div>

              <div className="border-t border-gray-200 pt-4">
                <h4 className="text-md font-medium text-gray-800 mb-3">
                  Изменить пароль
                </h4>
                <p className="text-sm text-gray-600 mb-3">
                  Оставьте поля пустыми, если не хотите менять пароль
                </p>

                <div className="space-y-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      <Lock className="w-4 h-4 inline mr-1" />
                      Текущий пароль
                    </label>
                    <input
                      type="password"
                      value={adminSettings.currentPassword}
                      onChange={(e) => setAdminSettings({...adminSettings, currentPassword: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      <Lock className="w-4 h-4 inline mr-1" />
                      Новый пароль
                    </label>
                    <input
                      type="password"
                      value={adminSettings.newPassword}
                      onChange={(e) => setAdminSettings({...adminSettings, newPassword: e.target.value})}
                      minLength={6}
                      className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      <Lock className="w-4 h-4 inline mr-1" />
                      Подтвердите новый пароль
                    </label>
                    <input
                      type="password"
                      value={adminSettings.confirmPassword}
                      onChange={(e) => setAdminSettings({...adminSettings, confirmPassword: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-blue-500"
                    />
                  </div>
                </div>
              </div>

              {settingsError && (
                <div className="text-red-600 text-sm bg-red-50 p-3 rounded">
                  {settingsError}
                </div>
              )}

              {settingsSuccess && (
                <div className="text-green-600 text-sm bg-green-50 p-3 rounded">
                  {settingsSuccess}
                </div>
              )}

              <div className="flex gap-3 pt-4">
                <button
                  type="submit"
                  className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition-colors flex items-center gap-2"
                >
                  <Save className="w-4 h-4" />
                  Сохранить
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsSettingsModalOpen(false);
                    setSettingsError('');
                    setSettingsSuccess('');
                  }}
                  className="bg-gray-500 text-white px-4 py-2 rounded hover:bg-gray-600 transition-colors"
                >
                  Отменить
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminPage;