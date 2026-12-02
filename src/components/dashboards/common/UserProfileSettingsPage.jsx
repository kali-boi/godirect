import React, { useState, useEffect } from 'react';
import { useAuth } from '../../../contexts/AuthContext';
import { supabase } from '../../../lib/supabaseClient';
import { User, Mail, Phone, ShieldCheck, CheckCircle2, Save, Building2, AlertCircle } from 'lucide-react';

export default function UserProfileSettingsPage({ portalType = 'user' }) {
  const { user, profile } = useAuth();

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('user');
  const [kycStatus, setKycStatus] = useState('pending');
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [saveError, setSaveError] = useState('');

  useEffect(() => {
    if (user || profile) {
      setFullName(user?.user_metadata?.full_name || profile?.full_name || '');
      setEmail(user?.email || profile?.email || '');
      setPhone(user?.user_metadata?.phone || profile?.phone || '');
      setRole(profile?.role || user?.user_metadata?.role || portalType);
      setKycStatus(profile?.kyc_status || 'pending');
    }
  }, [user, profile, portalType]);

  const initials = fullName
    ? fullName
        .split(' ')
        .map((n) => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2)
    : email
    ? email.slice(0, 2).toUpperCase()
    : 'GD';

  const roleLabel =
    role === 'admin' ? 'Admin' : role === 'landlord' ? 'Host / Landlord' : 'Member';

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSaveSuccess(false);
    setSaveError('');

    try {
      if (user?.id) {
        const { error: dbError } = await supabase
          .from('profiles')
          .update({
            full_name: fullName,
            phone: phone,
            updated_at: new Date().toISOString()
          })
          .eq('id', user.id);

        if (dbError) {
          console.warn('DB profile update note:', dbError.message);
        }

        await supabase.auth.updateUser({
          data: {
            full_name: fullName,
            phone: phone
          }
        });
      }

      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 4000);
    } catch (err) {
      setSaveError(err.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-3xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#122525] tracking-tight">Profile settings</h1>
          <p className="text-sm text-neutral-600 mt-0.5">
            Update your name and contact details used for bookings and inspections.
          </p>
        </div>

        <span className="inline-flex items-center px-3 py-1 rounded-md bg-neutral-100 text-[#122525] text-xs font-semibold self-start sm:self-auto">
          {roleLabel}
        </span>
      </div>

      {saveSuccess && (
        <div className="p-3.5 rounded-xl bg-[#018F8B]/10 border border-[#018F8B]/25 text-[#122525] flex items-center gap-2.5 text-sm font-medium">
          <CheckCircle2 className="w-4 h-4 text-[#018F8B] shrink-0" />
          <span>Profile changes saved.</span>
        </div>
      )}

      {saveError && (
        <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-800 flex items-center gap-2.5 text-sm font-medium">
          <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
          <span>{saveError}</span>
        </div>
      )}

      {/* Profile Card */}
      <div className="bg-white rounded-xl border border-neutral-200 p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row items-center gap-4 pb-6 border-b border-neutral-100">
          {user?.avatar_url ? (
            <img
              src={user.avatar_url}
              alt={fullName}
              className="w-16 h-16 rounded-full object-cover border border-neutral-200 shrink-0"
            />
          ) : (
            <div className="w-16 h-16 rounded-full bg-[#122525] text-white flex items-center justify-center font-bold text-xl shrink-0">
              {initials}
            </div>
          )}

          <div className="text-center sm:text-left space-y-1 min-w-0">
            <h2 className="text-lg font-bold text-[#122525] truncate">
              {fullName || 'GoDirect Member'}
            </h2>
            <p className="text-xs text-neutral-500 truncate">{email || 'No email registered'}</p>
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 pt-0.5">
              <span
                className={`inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-md ${
                  kycStatus === 'verified'
                    ? 'bg-[#018F8B]/10 text-[#018F8B]'
                    : 'bg-neutral-100 text-neutral-600'
                }`}
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>{kycStatus === 'verified' ? 'ID verified' : 'Verification pending'}</span>
              </span>
            </div>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSave} className="pt-6 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-neutral-700 block">Full name</label>
              <div className="relative">
                <User className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Your full name"
                  className="w-full h-10 bg-neutral-50 border border-neutral-200 rounded-lg pl-9 pr-3 text-sm text-[#122525] focus:bg-white focus:border-[#018F8B] outline-none transition-colors"
                  required
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-neutral-700 block">Email address</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  value={email}
                  readOnly
                  disabled
                  className="w-full h-10 bg-neutral-100 border border-neutral-200 text-neutral-500 rounded-lg pl-9 pr-3 text-sm cursor-not-allowed"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-neutral-700 block">
                Phone / WhatsApp number
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+234 80..."
                  className="w-full h-10 bg-neutral-50 border border-neutral-200 rounded-lg pl-9 pr-3 text-sm text-[#122525] focus:bg-white focus:border-[#018F8B] outline-none transition-colors"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-neutral-700 block">Account type</label>
              <div className="relative">
                <Building2 className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={roleLabel}
                  readOnly
                  disabled
                  className="w-full h-10 bg-neutral-100 border border-neutral-200 text-neutral-500 rounded-lg pl-9 pr-3 text-sm cursor-not-allowed"
                />
              </div>
            </div>
          </div>

          <div className="pt-2 flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 px-5 h-10 rounded-lg bg-[#122525] hover:bg-[#1c3737] text-white text-sm font-medium transition-colors disabled:opacity-60"
            >
              <Save className="w-4 h-4" />
              <span>{saving ? 'Saving...' : 'Save changes'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
