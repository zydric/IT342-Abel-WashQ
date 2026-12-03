import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import AvatarUpload from '../../shared/components/AvatarUpload';
import Navbar from '../../shared/components/Navbar';
import Button from '../../shared/components/ui/Button';
import Toast from '../../shared/components/ui/Toast';
import { updateProfile, getMe } from './api/userApi';

export default function ProfilePage() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    address: '',
    contactNumber: '',
  });

  const [saving, setSaving] = useState(false);
  const [isChanged, setIsChanged] = useState(false);
  const [toastMsg, setToastMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    const storedUser = JSON.parse(localStorage.getItem('user') || 'null');
    if (!storedUser) {
      navigate('/login');
      return;
    }
    setUser(storedUser);
    setFormData({
      firstName: storedUser.firstName || '',
      lastName: storedUser.lastName || '',
      address: storedUser.address || '',
      contactNumber: storedUser.contactNumber || '',
    });

    getMe()
      .then((res) => {
        if (res.data && res.data.success) {
          const freshUser = res.data.data;
          setUser(freshUser);
          setFormData({
            firstName: freshUser.firstName || '',
            lastName: freshUser.lastName || '',
            address: freshUser.address || '',
            contactNumber: freshUser.contactNumber || '',
          });
          localStorage.setItem('user', JSON.stringify(freshUser));
          window.dispatchEvent(new Event('userUpdated'));
        }
      })
      .catch(() => {});
  }, [navigate]);

  useEffect(() => {
    if (!user) return;
    const changed =
      formData.firstName !== (user.firstName || '') ||
      formData.lastName !== (user.lastName || '') ||
      formData.address !== (user.address || '') ||
      formData.contactNumber !== (user.contactNumber || '');
    setIsChanged(changed);
  }, [formData, user]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleAvatarUpdated = (newUrl) => {
    const updatedUser = { ...user, profilePictureUrl: newUrl };
    setUser(updatedUser);
    localStorage.setItem('user', JSON.stringify(updatedUser));
    window.dispatchEvent(new Event('userUpdated'));
    setToastMsg(newUrl ? 'Profile photo updated.' : 'Profile photo removed.');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setErrorMsg('');
    setToastMsg('');

    try {
      const res = await updateProfile(user.id, formData);
      if (res.data && res.data.success) {
        const updatedUser = { ...user, ...res.data.data };
        setUser(updatedUser);
        localStorage.setItem('user', JSON.stringify(updatedUser));
        window.dispatchEvent(new Event('userUpdated'));
        setIsChanged(false);
        setToastMsg('Profile saved.');
      } else {
        setErrorMsg('Failed to update profile.');
      }
    } catch (err) {
      setErrorMsg(err.response?.data?.error?.message || 'Server error occurred.');
    } finally {
      setSaving(false);
    }
  };

  if (!user) return null;

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <main className="flex-1 w-full max-w-narrow mx-auto px-4 sm:px-6 pt-4 pb-20 space-y-8">
        <header>
          <h1 className="text-[32px] font-semibold text-fg-primary tracking-[-0.03em] leading-[1.12]">
            Profile &amp; Contact
          </h1>
          <p className="text-[15px] text-fg-secondary mt-1.5">
            Keep your pickup contact and address up to date.
          </p>
        </header>

        <section className="studio-card-hero p-6 sm:p-8 space-y-7">
          <AvatarUpload user={user} onAvatarUpdated={handleAvatarUpdated} />

          {errorMsg && (
            <div
              role="alert"
              className="px-4 py-3 rounded-[14px] bg-[#F2F2F5] text-fg-primary border border-black/15 text-[13px] font-medium"
            >
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="profile-first" className="block text-[13px] font-medium text-fg-secondary mb-1.5">
                  First name
                </label>
                <input
                  id="profile-first"
                  type="text"
                  name="firstName"
                  value={formData.firstName}
                  onChange={handleChange}
                  disabled={saving}
                  className="apple-input"
                  required
                />
              </div>

              <div>
                <label htmlFor="profile-last" className="block text-[13px] font-medium text-fg-secondary mb-1.5">
                  Last name
                </label>
                <input
                  id="profile-last"
                  type="text"
                  name="lastName"
                  value={formData.lastName}
                  onChange={handleChange}
                  disabled={saving}
                  className="apple-input"
                  required
                />
              </div>
            </div>

            <div>
              <label htmlFor="profile-email" className="block text-[13px] font-medium text-fg-secondary mb-1.5">
                Email
              </label>
              <input
                id="profile-email"
                type="email"
                value={user.email || ''}
                disabled
                className="apple-input"
              />
              <p className="text-[12px] text-fg-muted mt-1.5">
                Managed by your Sudsy sign-in credentials.
              </p>
            </div>

            <div>
              <label htmlFor="profile-contact" className="block text-[13px] font-medium text-fg-secondary mb-1.5">
                Contact number
              </label>
              <input
                id="profile-contact"
                type="tel"
                name="contactNumber"
                value={formData.contactNumber}
                onChange={handleChange}
                disabled={saving}
                placeholder="0917 441 8820"
                className="apple-input tabular"
              />
            </div>

            <div>
              <label htmlFor="profile-address" className="block text-[13px] font-medium text-fg-secondary mb-1.5">
                Address
              </label>
              <input
                id="profile-address"
                type="text"
                name="address"
                value={formData.address}
                onChange={handleChange}
                disabled={saving}
                placeholder="Street, Barangay, City"
                className="apple-input"
              />
            </div>

            <div className="pt-4 flex items-center justify-end">
              <Button type="submit" loading={saving} disabled={!isChanged || saving}>
                Save Changes
              </Button>
            </div>
          </form>
        </section>
      </main>

      <Toast message={toastMsg} type="success" onClose={() => setToastMsg('')} />
    </div>
  );
}
