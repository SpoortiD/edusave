import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, Lock, LogOut, CheckCircle2, Shield } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { formatDateIST } from '../utils/dateIST';

const EDUCATION_LEVELS = [
  '',
  '1st PUC',
  '2nd PUC',
  'Diploma',
  'Graduation - 1st year',
  'Graduation - 2nd year',
  'Graduation - 3rd year',
  'Graduation - 4th year',
  'Dual Degree',
  'Postgraduate - 1st year',
  'Postgraduate - 2nd year',
  'Other courses',
];

export default function SettingsPage() {
  const { user, updateUserState, logout } = useAuth();
  const navigate = useNavigate();

  const [profile, setProfile] = useState({
    name: user?.name || '',
    educationLevel: user?.educationLevel || '',
    course: user?.course || '',
    academicYear: user?.academicYear || '',
    institution: user?.institution || '',
    state: user?.state || '',
  });
  const [profileMsg, setProfileMsg] = useState('');
  const [profileErr, setProfileErr] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);

  const [passwords, setPasswords] = useState({
    currentPassword: '',
    newPassword: '',
    confirmNewPassword: '',
  });
  const [pwMsg, setPwMsg] = useState('');
  const [pwErr, setPwErr] = useState('');
  const [savingPw, setSavingPw] = useState(false);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setProfileMsg('');
    setProfileErr('');
    setSavingProfile(true);
    try {
      const res = await api.put('/auth/profile', profile);
      updateUserState(res.data.user);
      setProfileMsg('Profile updated successfully.');
    } catch (err) {
      setProfileErr(err.response?.data?.message || 'Could not update profile.');
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setPwMsg('');
    setPwErr('');

    if (passwords.newPassword !== passwords.confirmNewPassword) {
      setPwErr('New passwords do not match.');
      return;
    }

    setSavingPw(true);
    try {
      const res = await api.put('/auth/change-password', passwords);
      setPwMsg(res.data.message || 'Password updated.');
      setPasswords({ currentPassword: '', newPassword: '', confirmNewPassword: '' });
    } catch (err) {
      setPwErr(err.response?.data?.message || 'Could not change password.');
    } finally {
      setSavingPw(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <DashboardLayout>
      <div className="space-y-6 max-w-4xl">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Settings</h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage your student profile, academic details, password, and account session.
          </p>
        </div>

        {/* Account Overview */}
        <div className="edusave-card p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-50 text-teal-600">
              <Shield className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">{user?.name}</h2>
              <p className="text-sm text-slate-500">{user?.email}</p>
              <p className="text-xs text-slate-400 mt-0.5">
                Member since {user?.createdAt ? formatDateIST(user.createdAt) : 'Today'} • Currency: INR (₹) • Timezone: Asia/Kolkata
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-2 text-sm font-semibold text-red-600 hover:bg-red-100 transition"
          >
            <LogOut className="h-4 w-4" />
            Log out
          </button>
        </div>

        {/* Edit Profile */}
        <form onSubmit={handleProfileSave} className="edusave-card p-6 space-y-5">
          <div className="flex items-center gap-2.5 border-b border-slate-100 pb-3">
            <User className="h-5 w-5 text-teal-600" />
            <h2 className="text-lg font-bold text-slate-900">Student Profile</h2>
          </div>

          {profileMsg && (
            <div className="flex items-center gap-2 rounded-xl border border-teal-200 bg-teal-50 px-4 py-2.5 text-sm text-teal-800">
              <CheckCircle2 className="h-4 w-4" />
              {profileMsg}
            </div>
          )}
          {profileErr && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700">
              {profileErr}
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Student Name
              </label>
              <input
                type="text"
                required
                value={profile.name}
                onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                className="edusave-input"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Email Address (Read-only)
              </label>
              <input
                type="email"
                disabled
                value={user?.email || ''}
                className="edusave-input bg-slate-100 text-slate-500 cursor-not-allowed"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Education Level (for Scholarship matching)
              </label>
              <select
                value={profile.educationLevel}
                onChange={(e) => setProfile({ ...profile, educationLevel: e.target.value })}
                className="edusave-input"
              >
                {EDUCATION_LEVELS.map((lvl) => (
                  <option key={lvl || 'none'} value={lvl}>
                    {lvl || 'Select education level'}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Course / Stream
              </label>
              <input
                type="text"
                value={profile.course}
                onChange={(e) => setProfile({ ...profile, course: e.target.value })}
                placeholder="e.g., B.E. Computer Science, B.Sc., PUC"
                className="edusave-input"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Institution / College
              </label>
              <input
                type="text"
                value={profile.institution}
                onChange={(e) => setProfile({ ...profile, institution: e.target.value })}
                placeholder="e.g., JCER Belagavi"
                className="edusave-input"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">State</label>
              <input
                type="text"
                value={profile.state}
                onChange={(e) => setProfile({ ...profile, state: e.target.value })}
                placeholder="e.g., Karnataka"
                className="edusave-input"
              />
            </div>
          </div>

          <div className="flex justify-end">
            <button type="submit" disabled={savingProfile} className="edusave-btn-primary">
              {savingProfile ? 'Saving...' : 'Save Profile'}
            </button>
          </div>
        </form>

        {/* Change Password */}
        <form onSubmit={handlePasswordChange} className="edusave-card p-6 space-y-5">
          <div className="flex items-center gap-2.5 border-b border-slate-100 pb-3">
            <Lock className="h-5 w-5 text-teal-600" />
            <h2 className="text-lg font-bold text-slate-900">Change Password</h2>
          </div>

          {pwMsg && (
            <div className="flex items-center gap-2 rounded-xl border border-teal-200 bg-teal-50 px-4 py-2.5 text-sm text-teal-800">
              <CheckCircle2 className="h-4 w-4" />
              {pwMsg}
            </div>
          )}
          {pwErr && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700">
              {pwErr}
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Current Password
              </label>
              <input
                type="password"
                required
                value={passwords.currentPassword}
                onChange={(e) => setPasswords({ ...passwords, currentPassword: e.target.value })}
                className="edusave-input"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                New Password
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={passwords.newPassword}
                onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })}
                className="edusave-input"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Confirm New Password
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={passwords.confirmNewPassword}
                onChange={(e) =>
                  setPasswords({ ...passwords, confirmNewPassword: e.target.value })
                }
                className="edusave-input"
              />
            </div>
          </div>

          <div className="flex justify-end">
            <button type="submit" disabled={savingPw} className="edusave-btn-primary">
              {savingPw ? 'Updating...' : 'Update Password'}
            </button>
          </div>
        </form>
      </div>
    </DashboardLayout>
  );
}
