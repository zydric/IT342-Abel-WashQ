import React, { useRef, useState } from 'react';
import { uploadAvatar } from '../../features/user/api/userApi';
import Button from './ui/Button';

export default function AvatarUpload({ user, onAvatarUpdated }) {
  const fileInputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const initials =
    [user?.firstName?.[0], user?.lastName?.[0]].filter(Boolean).join('').toUpperCase() || 'U';

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setErrorMsg('');

    if (file.type !== 'image/jpeg' && file.type !== 'image/png') {
      setErrorMsg('Use a JPEG or PNG under 2 MB.');
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setErrorMsg('Use a JPEG or PNG under 2 MB.');
      return;
    }

    setUploading(true);
    try {
      const response = await uploadAvatar(user.id, file);
      if (response.data && response.data.success) {
        onAvatarUpdated(response.data.data.profilePictureUrl);
      } else {
        setErrorMsg('Failed to upload profile picture.');
      }
    } catch (err) {
      setErrorMsg(
        err.response?.data?.error?.message || 'Use a JPEG or PNG under 2 MB.'
      );
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const hasPhoto = Boolean(user?.profilePictureUrl);

  return (
    <div className="flex flex-col sm:flex-row sm:items-center gap-5 pb-7 border-b border-black/[0.06]">
      <div className="w-20 h-20 rounded-full overflow-hidden bg-[#EFF6FF] text-accent flex items-center justify-center shrink-0">
        {hasPhoto ? (
          <img
            src={user.profilePictureUrl}
            alt="Profile avatar"
            className="w-full h-full object-cover"
          />
        ) : (
          <span className="text-[24px] font-semibold tracking-[-0.02em]">
            {initials}
          </span>
        )}
      </div>

      <div className="flex-1 min-w-0">
        <p className="text-[16px] font-semibold text-fg-primary tracking-[-0.015em]">
          {user?.firstName} {user?.lastName}
        </p>
        <p className="text-[13px] text-fg-muted mt-0.5">JPEG or PNG · Max 2 MB</p>

        <div className="flex flex-wrap items-center gap-2 mt-3.5">
          <input
            type="file"
            accept="image/jpeg, image/png"
            ref={fileInputRef}
            onChange={handleFileChange}
            className="hidden"
          />
          <Button
            variant="secondary"
            size="sm"
            loading={uploading}
            onClick={() => fileInputRef.current?.click()}
          >
            {uploading ? 'Uploading…' : hasPhoto ? 'Change photo' : 'Upload photo'}
          </Button>

          {hasPhoto && !uploading && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onAvatarUpdated(null)}
            >
              Remove
            </Button>
          )}
        </div>

        {errorMsg && (
          <p className="text-[12px] font-medium text-fg-primary mt-2">{errorMsg}</p>
        )}
      </div>
    </div>
  );
}
