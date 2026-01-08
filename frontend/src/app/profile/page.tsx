'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { User, Mail, Lock, Shield, Calendar, CheckCircle } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import Navbar from '@/components/Navbar';
import Card, { CardContent, CardHeader } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Badge from '@/components/ui/Badge';
import { authService } from '@/lib/auth';

interface ProfileForm {
    name: string;
}

interface PasswordForm {
    currentPassword: string;
    newPassword: string;
    confirmPassword: string;
}

export default function ProfilePage() {
    const router = useRouter();
    const { user, loading } = useAuth();

    const [updating, setUpdating] = useState(false);
    const [changingPassword, setChangingPassword] = useState(false);
    const [profileSuccess, setProfileSuccess] = useState('');
    const [profileError, setProfileError] = useState('');
    const [passwordSuccess, setPasswordSuccess] = useState('');
    const [passwordError, setPasswordError] = useState('');

    const {
        register: registerProfile,
        handleSubmit: handleProfileSubmit,
        formState: { errors: profileErrors },
        reset: resetProfile,
    } = useForm<ProfileForm>();

    const {
        register: registerPassword,
        handleSubmit: handlePasswordSubmit,
        formState: { errors: passwordErrors },
        reset: resetPassword,
        watch,
    } = useForm<PasswordForm>();

    const newPassword = watch('newPassword');

    useEffect(() => {
        if (!loading && !user) {
            router.push('/login');
        }
    }, [user, loading, router]);

    useEffect(() => {
        if (user) {
            resetProfile({ name: user.name });
        }
    }, [user, resetProfile]);

    const onProfileSubmit = async (data: ProfileForm) => {
        setUpdating(true);
        setProfileSuccess('');
        setProfileError('');

        try {
            await authService.updateProfile(data.name);
            setProfileSuccess('Profile updated successfully!');
            // Refresh page to update user context
            setTimeout(() => {
                window.location.reload();
            }, 1000);
        } catch (err: any) {
            setProfileError(err.response?.data?.message || 'Failed to update profile');
        } finally {
            setUpdating(false);
        }
    };

    const onPasswordSubmit = async (data: PasswordForm) => {
        setChangingPassword(true);
        setPasswordSuccess('');
        setPasswordError('');

        try {
            await authService.changePassword(data.currentPassword, data.newPassword);
            setPasswordSuccess('Password changed successfully!');
            resetPassword();
        } catch (err: any) {
            setPasswordError(err.response?.data?.message || 'Failed to change password');
        } finally {
            setChangingPassword(false);
        }
    };

    if (loading || !user) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
            </div>
        );
    }

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
        });
    };

    return (
        <div className="min-h-screen bg-slate-50">
            <Navbar />

            <main className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-2xl font-bold text-slate-900">Profile Settings</h1>
                    <p className="text-slate-600 mt-1">Manage your account information</p>
                </div>

                {/* Profile Info Card */}
                <Card className="mb-6">
                    <CardHeader>
                        <h2 className="text-lg font-semibold text-slate-900 flex items-center gap-2">
                            <User className="w-5 h-5 text-blue-600" />
                            Account Information
                        </h2>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            <div className="flex items-center gap-4 p-4 bg-slate-50 rounded-lg">
                                <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center text-white text-2xl font-bold">
                                    {user.name.charAt(0).toUpperCase()}
                                </div>
                                <div>
                                    <h3 className="font-semibold text-slate-900 text-lg">{user.name}</h3>
                                    <div className="flex items-center gap-2 text-slate-600 text-sm">
                                        <Mail className="w-4 h-4" />
                                        {user.email}
                                    </div>
                                    <div className="flex items-center gap-2 mt-1">
                                        <Badge variant={user.role === 'ADMIN' ? 'info' : 'default'}>
                                            <Shield className="w-3 h-3 mr-1" />
                                            {user.role}
                                        </Badge>
                                        <span className="text-xs text-slate-500 flex items-center gap-1">
                                            <Calendar className="w-3 h-3" />
                                            Joined {formatDate(user.createdAt)}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Update Profile Card */}
                <Card className="mb-6">
                    <CardHeader>
                        <h2 className="text-lg font-semibold text-slate-900 flex items-center gap-2">
                            <User className="w-5 h-5 text-blue-600" />
                            Update Profile
                        </h2>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleProfileSubmit(onProfileSubmit)} className="space-y-4">
                            <Input
                                label="Full Name"
                                {...registerProfile('name', {
                                    required: 'Name is required',
                                    minLength: { value: 2, message: 'Name must be at least 2 characters' },
                                })}
                                error={profileErrors.name?.message}
                                placeholder="Enter your name"
                            />

                            {profileSuccess && (
                                <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-600 text-sm flex items-center gap-2">
                                    <CheckCircle className="w-4 h-4" />
                                    {profileSuccess}
                                </div>
                            )}

                            {profileError && (
                                <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-600 text-sm">
                                    {profileError}
                                </div>
                            )}

                            <div className="flex justify-end">
                                <Button type="submit" loading={updating}>
                                    Save Changes
                                </Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>

                {/* Change Password Card */}
                <Card>
                    <CardHeader>
                        <h2 className="text-lg font-semibold text-slate-900 flex items-center gap-2">
                            <Lock className="w-5 h-5 text-blue-600" />
                            Change Password
                        </h2>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handlePasswordSubmit(onPasswordSubmit)} className="space-y-4">
                            <Input
                                type="password"
                                label="Current Password"
                                {...registerPassword('currentPassword', {
                                    required: 'Current password is required',
                                })}
                                error={passwordErrors.currentPassword?.message}
                                placeholder="Enter current password"
                            />

                            <Input
                                type="password"
                                label="New Password"
                                {...registerPassword('newPassword', {
                                    required: 'New password is required',
                                    minLength: { value: 6, message: 'Password must be at least 6 characters' },
                                })}
                                error={passwordErrors.newPassword?.message}
                                placeholder="Enter new password"
                            />

                            <Input
                                type="password"
                                label="Confirm New Password"
                                {...registerPassword('confirmPassword', {
                                    required: 'Please confirm your new password',
                                    validate: (value) => value === newPassword || 'Passwords do not match',
                                })}
                                error={passwordErrors.confirmPassword?.message}
                                placeholder="Confirm new password"
                            />

                            {passwordSuccess && (
                                <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-600 text-sm flex items-center gap-2">
                                    <CheckCircle className="w-4 h-4" />
                                    {passwordSuccess}
                                </div>
                            )}

                            {passwordError && (
                                <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-600 text-sm">
                                    {passwordError}
                                </div>
                            )}

                            <div className="flex justify-end">
                                <Button type="submit" loading={changingPassword}>
                                    Change Password
                                </Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>
            </main>
        </div>
    );
}
