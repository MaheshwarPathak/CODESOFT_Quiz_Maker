import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { User, Mail, FileText, Save } from 'lucide-react';
import toast from 'react-hot-toast';
import { DashboardLayout } from '../components/layout/DashboardLayout';
import { Button } from '../components/ui/Button';
import { Input, Textarea } from '../components/ui/Input';
import { useAuthStore } from '../store/authStore';
import api from '../lib/api';
import { getInitials } from '../lib/utils';

const schema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').max(50),
  bio: z.string().max(200, 'Bio cannot exceed 200 characters').optional(),
  avatar: z.string().url('Enter a valid URL').optional().or(z.literal('')),
});

type FormData = z.infer<typeof schema>;

export const Profile: React.FC = () => {
  const { user, updateUser } = useAuthStore();
  const [saving, setSaving] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isDirty },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: user?.name || '',
      bio: user?.bio || '',
      avatar: user?.avatar || '',
    },
  });

  const avatarVal = watch('avatar');
  const nameVal = watch('name');

  const onSubmit = async (data: FormData) => {
    setSaving(true);
    try {
      const { data: res } = await api.put('/auth/profile', data);
      updateUser(res.user);
      toast.success('Profile updated!');
    } catch {
      toast.error('Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="p-6 lg:p-8 max-w-2xl">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-8">Profile Settings</h1>

        {/* Avatar preview */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 p-6 mb-6">
          <div className="flex items-center gap-4 mb-6">
            {avatarVal ? (
              <img
                src={avatarVal}
                alt={nameVal}
                className="w-16 h-16 rounded-2xl object-cover border border-slate-200 dark:border-slate-700"
                onError={(e) => {
                  (e.target as HTMLImageElement).style.display = 'none';
                }}
              />
            ) : (
              <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-violet-500 rounded-2xl flex items-center justify-center text-white text-xl font-bold">
                {getInitials(nameVal || user?.name || 'U')}
              </div>
            )}
            <div>
              <p className="font-semibold text-slate-900 dark:text-white">{nameVal || user?.name}</p>
              <p className="text-sm text-slate-500">{user?.email}</p>
              <p className="text-xs text-slate-400 mt-0.5 capitalize">{user?.role}</p>
            </div>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <Input
              label="Display Name"
              placeholder="Your full name"
              error={errors.name?.message}
              leftIcon={<User className="w-4 h-4" />}
              {...register('name')}
            />

            <Input
              label="Email Address"
              value={user?.email || ''}
              disabled
              leftIcon={<Mail className="w-4 h-4" />}
              hint="Email cannot be changed"
            />

            <Input
              label="Avatar URL (optional)"
              placeholder="https://..."
              error={errors.avatar?.message}
              {...register('avatar')}
            />

            <Textarea
              label="Bio (optional)"
              placeholder="Tell others about yourself…"
              rows={3}
              error={errors.bio?.message}
              {...register('bio')}
            />

            <Button
              type="submit"
              size="md"
              loading={saving}
              disabled={!isDirty}
              leftIcon={<Save className="w-4 h-4" />}
            >
              Save Changes
            </Button>
          </form>
        </div>

        {/* Account info */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 p-6">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white mb-4">Account Info</h2>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-slate-500">Member since</span>
              <span className="text-slate-900 dark:text-white font-medium">
                {user?.createdAt ? new Date(user.createdAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' }) : '—'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Account type</span>
              <span className="text-slate-900 dark:text-white font-medium capitalize">{user?.role}</span>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};
