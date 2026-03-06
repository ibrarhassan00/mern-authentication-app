import { useState, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Camera, Lock, User, Mail, Eye, EyeOff, Check, Loader2 } from 'lucide-react';
import axios from 'axios';

const UpdateProfile = () => {
    const { user } = useSelector((state) => state.auth);

    // ── Profile Image State ──────────────────────────────
    const [imagePreview, setImagePreview] = useState(user?.profileImage?.url || null);
    const [imageFile, setImageFile] = useState(null);
    const [imageLoading, setImageLoading] = useState(false);
    const [imageSuccess, setImageSuccess] = useState(false);
    const fileInputRef = useRef();

    // ── Name State ───────────────────────────────────────
    const [name, setName] = useState(user?.name || '');
    const [nameLoading, setNameLoading] = useState(false);
    const [nameSuccess, setNameSuccess] = useState(false);

    // ── Password State ───────────────────────────────────
    const [passwords, setPasswords] = useState({
        currentPassword: '', newPassword: '', confirmPassword: '',
    });
    const [showPasswords, setShowPasswords] = useState({
        current: false, new: false, confirm: false,
    });
    const [passwordLoading, setPasswordLoading] = useState(false);
    const [passwordSuccess, setPasswordSuccess] = useState(false);
    const [passwordError, setPasswordError] = useState('');

    // ── Image Handlers ───────────────────────────────────
    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (!file) return;
        setImageFile(file);
        setImagePreview(URL.createObjectURL(file));
        setImageSuccess(false);
    };

    const handleImageUpload = async () => {
        if (!imageFile) return;
        setImageLoading(true);
        try {
            const formData = new FormData();
            formData.append('image', imageFile);
            await axios.put(`${import.meta.env.VITE_API_URL}/auth/upload-image`, formData, {
                withCredentials: true,
                headers: { 'Content-Type': 'multipart/form-data' },
            });
            setImageSuccess(true);
            setImageFile(null);
        } catch (err) {
            console.error(err);
        } finally {
            setImageLoading(false);
        }
    };

    // ── Name Handler ─────────────────────────────────────
    const handleNameUpdate = async (e) => {
        e.preventDefault();
        setNameLoading(true);
        setNameSuccess(false);
        try {
            await axios.put(`${import.meta.env.VITE_API_URL}/auth/update-profile`, { name }, { withCredentials: true });
            setNameSuccess(true);
        } catch (err) {
            console.error(err);
        } finally {
            setNameLoading(false);
        }
    };

    // ── Password Handler ─────────────────────────────────
    const handlePasswordUpdate = async (e) => {
        e.preventDefault();
        setPasswordError('');
        if (passwords.newPassword !== passwords.confirmPassword) {
            setPasswordError('New passwords do not match');
            return;
        }
        if (passwords.newPassword.length < 6) {
            setPasswordError('Password must be at least 6 characters');
            return;
        }
        setPasswordLoading(true);
        setPasswordSuccess(false);
        try {
            await axios.put(`${import.meta.env.VITE_API_URL}/auth/update-password`,
                { currentPassword: passwords.currentPassword, newPassword: passwords.newPassword },
                { withCredentials: true }
            );
            setPasswordSuccess(true);
            setPasswords({ currentPassword: '', newPassword: '', confirmPassword: '' });
        } catch (err) {
            setPasswordError(err?.response?.data?.message || 'Something went wrong');
        } finally {
            setPasswordLoading(false);
        }
    };

    const toggleShow = (field) =>
        setShowPasswords((prev) => ({ ...prev, [field]: !prev[field] }));

    return (
        <div className="min-h-screen bg-gray-50 py-8 px-4 lg:pl-72">
            <div className="max-w-2xl mx-auto space-y-6">

                {/* Page Title */}
                <div>
                    <h1 className="text-xl font-semibold text-gray-800">Update Profile</h1>
                    <p className="text-sm text-gray-400 mt-0.5">Manage your account settings</p>
                </div>

                {/* ── Section 1: Profile Image ── */}
                <div className="bg-white rounded-xl border border-gray-100 p-6">
                    <h2 className="text-sm font-semibold text-gray-700 mb-4 flex items-center gap-2">
                        <Camera size={16} className="text-blue-500" /> Profile Photo
                    </h2>
                    <div className="flex items-center gap-5">
                        <div className="relative">
                            {imagePreview ? (
                                <img src={imagePreview} alt="Profile"
                                    className="w-20 h-20 rounded-full object-cover ring-2 ring-blue-100" />
                            ) : (
                                <div className="w-20 h-20 rounded-full bg-blue-50 text-blue-500 flex items-center justify-center text-2xl font-semibold ring-2 ring-blue-100">
                                    {user?.name?.charAt(0).toUpperCase()}
                                </div>
                            )}
                            <button onClick={() => fileInputRef.current.click()}
                                className="absolute bottom-0 right-0 bg-blue-600 text-white rounded-full p-1.5 shadow hover:bg-blue-700 transition">
                                <Camera size={12} />
                            </button>
                        </div>
                        <div className="flex-1">
                            <input ref={fileInputRef} type="file" accept="image/*"
                                className="hidden" onChange={handleImageChange} />
                            <p className="text-sm text-gray-500 mb-3">JPG, PNG or GIF — max 5MB</p>
                            <div className="flex gap-2">
                                <button onClick={() => fileInputRef.current.click()}
                                    className="text-sm px-4 py-2 border border-gray-200 rounded-lg text-gray-600 hover:bg-gray-50 transition">
                                    Choose Photo
                                </button>
                                {imageFile && (
                                    <button onClick={handleImageUpload} disabled={imageLoading}
                                        className="text-sm px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition flex items-center gap-2 disabled:opacity-60">
                                        {imageLoading ? <><Loader2 size={14} className="animate-spin" /> Uploading...</>
                                            : imageSuccess ? <><Check size={14} /> Uploaded!</>
                                            : 'Upload'}
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                {/* ── Section 2: Name & Email ── */}
                <div className="bg-white rounded-xl border border-gray-100 p-6">
                    <h2 className="text-sm font-semibold text-gray-700 mb-4 flex items-center gap-2">
                        <User size={16} className="text-blue-500" /> Personal Info
                    </h2>
                    <form onSubmit={handleNameUpdate} className="space-y-4">
                        <div>
                            <label className="block text-xs font-medium text-gray-500 mb-1.5">Full Name</label>
                            <input type="text" value={name}
                                onChange={(e) => { setName(e.target.value); setNameSuccess(false); }}
                                placeholder="Your name"
                                className="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-400 transition" />
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-gray-500 mb-1.5">
                                Email <span className="text-gray-300 font-normal">(cannot be changed)</span>
                            </label>
                            <input type="email" value={user?.email || ''} readOnly
                                className="w-full px-3 py-2.5 text-sm border border-gray-100 rounded-lg bg-gray-50 text-gray-400 cursor-not-allowed" />
                        </div>
                        <div className="flex justify-end">
                            <button type="submit" disabled={nameLoading || name === user?.name}
                                className="text-sm px-5 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition flex items-center gap-2 disabled:opacity-50">
                                {nameLoading ? <><Loader2 size={14} className="animate-spin" /> Saving...</>
                                    : nameSuccess ? <><Check size={14} /> Saved!</>
                                    : 'Save Changes'}
                            </button>
                        </div>
                    </form>
                </div>

                {/* ── Section 3: Password ── */}
                <div className="bg-white rounded-xl border border-gray-100 p-6">
                    <h2 className="text-sm font-semibold text-gray-700 mb-4 flex items-center gap-2">
                        <Lock size={16} className="text-blue-500" /> Change Password
                    </h2>
                    <form onSubmit={handlePasswordUpdate} className="space-y-4">
                        {[
                            { label: 'Current Password', field: 'currentPassword', show: 'current' },
                            { label: 'New Password', field: 'newPassword', show: 'new' },
                            { label: 'Confirm New Password', field: 'confirmPassword', show: 'confirm' },
                        ].map(({ label, field, show }) => (
                            <div key={field}>
                                <label className="block text-xs font-medium text-gray-500 mb-1.5">{label}</label>
                                <div className="relative">
                                    <input
                                        type={showPasswords[show] ? 'text' : 'password'}
                                        value={passwords[field]}
                                        onChange={(e) => {
                                            setPasswords((prev) => ({ ...prev, [field]: e.target.value }));
                                            setPasswordError(''); setPasswordSuccess(false);
                                        }}
                                        placeholder="••••••••"
                                        className="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-400 transition pr-10" />
                                    <button type="button" onClick={() => toggleShow(show)}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                                        {showPasswords[show] ? <EyeOff size={15} /> : <Eye size={15} />}
                                    </button>
                                </div>
                            </div>
                        ))}
                        {passwordError && (
                            <p className="text-xs text-red-500 bg-red-50 px-3 py-2 rounded-lg">{passwordError}</p>
                        )}
                        <div className="flex justify-end">
                            <button type="submit"
                                disabled={passwordLoading || !passwords.currentPassword || !passwords.newPassword || !passwords.confirmPassword}
                                className="text-sm px-5 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition flex items-center gap-2 disabled:opacity-50">
                                {passwordLoading ? <><Loader2 size={14} className="animate-spin" /> Updating...</>
                                    : passwordSuccess ? <><Check size={14} /> Updated!</>
                                    : 'Update Password'}
                            </button>
                        </div>
                    </form>
                </div>

            </div>
        </div>
    );
};
                              
export default UpdateProfile;