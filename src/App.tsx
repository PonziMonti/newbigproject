import React from 'react';
import { Routes, Route } from 'react-router-dom';
import HomePage from './pages/HomePage';
import CategoryPage from './pages/CategoryPage';
import RegisterPage from './pages/RegisterPage';
import AddProfilePage from './pages/AddProfilePage';
import ProfileManagementPage from './pages/ProfileManagementPage';
import EditProfilePage from './pages/EditProfilePage';
import SettingsPage from './pages/SettingsPage';
import AdminPage from './pages/AdminPage';

function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/category/:categoryName" element={<CategoryPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/add-profile" element={<AddProfilePage />} />
      <Route path="/profile-management" element={<ProfileManagementPage />} />
      <Route path="/edit-profile/:profileId" element={<EditProfilePage />} />
      <Route path="/settings" element={<SettingsPage />} />
      <Route path="/admin" element={<AdminPage />} />
    </Routes>
  );
}

export default App;