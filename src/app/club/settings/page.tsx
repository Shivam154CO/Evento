'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Check, Building, Smartphone, Settings, Trash2, Sparkles, Zap, Rocket, Star, User, Mail, Phone, Globe, Facebook, Instagram, Twitter, Shield, Bell, Eye, Lock } from 'lucide-react';
import { getCurrentClubId, getClubById, updateClub } from '../../../../lib/api';

export default function ClubSettingsPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [club, setClub] = useState<any>(null);
  const [clubId, setClubId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState('general');
  const [form, setForm] = useState({
    club_name: '',
    department: '',
    email: '',
    phone: '',
    faculty_incharge: '',
    description: '',
    logo_url: '',
    website: '',
    facebook: '',
    instagram: '',
    twitter: ''
  });

  useEffect(() => {
    const load = async () => {
      try {
        const id = await getCurrentClubId();
        if (id && id !== '{}' && id !== '') {
          setClubId(id);
          const c = await getClubById(id) as any;
          setClub(c);
          setForm({
            club_name: c?.club_name || '',
            department: c?.department || '',
            email: c?.email || '',
            phone: c?.phone || '',
            faculty_incharge: c?.faculty_incharge || '',
            description: c?.description || '',
            logo_url: c?.logo_url || '',
            website: c?.website || '',
            facebook: c?.facebook || '',
            instagram: c?.instagram || '',
            twitter: c?.twitter || ''
          });
        }
      } catch (error) {
        console.error('Error loading club settings:', error);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!club || !clubId) return;
    setSaving(true);
    try {
      const updated = await updateClub(clubId, form);
      setClub(updated);
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (error) {
      console.error('Error saving club settings:', error);
    } finally {
      setSaving(false);
    }
  };

  const handleReset = () => {
    if (!club) return;
    setForm({
      club_name: club?.club_name || '',
      department: club?.department || '',
      email: club?.email || '',
      phone: club?.phone || '',
      faculty_incharge: club?.faculty_incharge || '',
      description: club?.description || '',
      logo_url: club?.logo_url || '',
      website: club?.website || '',
      facebook: club?.facebook || '',
      instagram: club?.instagram || '',
      twitter: club?.twitter || ''
    });
  };

  const tabs = [
    { id: 'general', label: 'General', icon: Building },
    { id: 'social', label: 'Social Media', icon: Smartphone },
    { id: 'advanced', label: 'Advanced', icon: Settings },
  ];

  if (!clubId) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 px-4">
        <div className="max-w-7xl mx-auto py-16 text-center">
          <div className="bg-white rounded-3xl p-12 shadow-xl border border-slate-200">
            <Settings className="h-16 w-16 text-slate-300 mx-auto mb-6" />
            <h2 className="text-2xl font-bold text-slate-900 mb-3">No Club Selected</h2>
            <p className="text-slate-600 mb-8 max-w-md mx-auto">
              Please select or create a club to configure settings.
            </p>
            <button
              onClick={() => router.push('/club/dashboard')}
              className="inline-flex items-center gap-3 rounded-xl bg-gradient-to-r from-sky-500 to-sky-600 px-8 py-4 text-sm font-semibold text-white hover:from-sky-600 hover:to-sky-700 shadow-lg hover:shadow-xl transition-all duration-300"
            >
              <Rocket className="h-5 w-5" />
              Go to Dashboard
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
        {/* Hero Section - Fixed Positioning Removed */}
        <div className="rounded-3xl overflow-hidden bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-600 p-8 text-white shadow-2xl relative">
          <div className="absolute inset-0 bg-black/10"></div>
          {/* Animated Background Elements */}
          <div className="absolute inset-0 overflow-hidden">
            <div className="absolute -top-4 -right-4 w-32 h-32 bg-white/10 rounded-full animate-pulse"></div>
            <div className="absolute top-1/2 -left-8 w-24 h-24 bg-white/5 rounded-full animate-bounce"></div>
            <div className="absolute -bottom-4 right-1/4 w-20 h-20 bg-white/10 rounded-full animate-pulse delay-1000"></div>
            <Sparkles className="absolute top-4 right-4 w-6 h-6 text-yellow-300 animate-spin" />
            <Star className="absolute bottom-4 left-4 w-5 h-5 text-yellow-200 animate-ping" />
          </div>
          <div className="relative">
            <div className="flex items-center gap-2 mb-2">
              <Settings className="w-6 h-6 animate-bounce" />
              <p className="text-lg opacity-90 font-medium">Club Configuration Center</p>
            </div>
            <h1 className="text-5xl font-bold tracking-tight mt-1 bg-gradient-to-r from-white to-yellow-200 bg-clip-text text-transparent">
              Club Settings
            </h1>
            <p className="mt-4 max-w-2xl text-base opacity-90 leading-relaxed">
              Customize your club's profile, manage contact information, and fine-tune preferences to create the perfect experience for your members and the campus community.
            </p>
            <div className="mt-8 flex gap-4">
              <button
                onClick={() => setActiveTab('general')}
                className="group inline-flex items-center gap-3 rounded-xl bg-white/20 backdrop-blur-sm px-8 py-4 text-sm font-semibold hover:bg-white/30 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105"
              >
                <Zap className="h-5 w-5 group-hover:animate-pulse" />
                Configure Settings
                <Sparkles className="h-4 w-4 group-hover:animate-spin" />
              </button>
              <button
                onClick={() => router.back()}
                className="inline-flex items-center gap-3 rounded-xl bg-white/10 backdrop-blur-sm px-6 py-4 text-sm font-medium hover:bg-white/20 transition-all duration-300"
              >
                <Eye className="h-5 w-5" />
                View Profile
              </button>
            </div>
          </div>
        </div>

        {/* Success Message */}
        {saved && (
          <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 flex items-center gap-2 shadow-lg animate-fade-in">
            <Check className="h-5 w-5 text-emerald-600" />
            <p className="text-sm font-medium text-emerald-800">Settings saved successfully!</p>
          </div>
        )}

        {/* Main Settings Card */}
        <div className="rounded-3xl border border-slate-200 bg-white shadow-xl overflow-hidden">
          {/* Enhanced Tab Navigation */}
          <div className="border-b border-slate-200 bg-gradient-to-r from-slate-50 to-slate-100">
            <nav className="flex">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`group flex items-center gap-3 px-8 py-5 text-sm font-semibold transition-all duration-300 ${activeTab === tab.id
                      ? 'border-b-2 border-sky-600 text-sky-700 bg-gradient-to-r from-sky-50 to-blue-50 shadow-sm'
                      : 'text-slate-600 hover:text-slate-800 hover:bg-slate-100'
                    }`}
                >
                  <tab.icon className={`h-5 w-5 transition-all duration-300 ${activeTab === tab.id ? 'text-sky-600' : 'text-slate-500 group-hover:text-slate-700'
                    }`} />
                  {tab.label}
                </button>
              ))}
            </nav>
          </div>

          <div className="p-8">
            {loading ? (
              <div className="flex items-center justify-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-2 border-sky-500 border-t-transparent"></div>
                <span className="ml-3 text-slate-600">Loading settings...</span>
              </div>
            ) : (
              <form onSubmit={handleSave} className="space-y-8 max-w-3xl">
                {/* General Tab */}
                {activeTab === 'general' && (
                  <div className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">
                          Club Name <span className="text-red-500">*</span>
                        </label>
                        <div className="relative">
                          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                            <Building className="h-4 w-4 text-slate-400" />
                          </div>
                          <input
                            required
                            type="text"
                            value={form.club_name}
                            onChange={(e) => setForm((f) => ({ ...f, club_name: e.target.value }))}
                            className="w-full rounded-xl border border-slate-200 bg-white pl-11 pr-4 py-3.5 text-sm text-slate-900 placeholder:text-slate-400 shadow-sm hover:border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition-all"
                            placeholder="e.g., Tech Club"
                          />
                        </div>
                        <p className="text-xs text-slate-500 mt-1.5">The official name of your club</p>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">
                          Department
                        </label>
                        <div className="relative">
                          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                            <User className="h-4 w-4 text-slate-400" />
                          </div>
                          <input
                            type="text"
                            value={form.department}
                            onChange={(e) => setForm((f) => ({ ...f, department: e.target.value }))}
                            className="w-full rounded-xl border border-slate-200 bg-white pl-11 pr-4 py-3.5 text-sm text-slate-900 placeholder:text-slate-400 shadow-sm hover:border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition-all"
                            placeholder="e.g., Computer Engineering"
                          />
                        </div>
                        <p className="text-xs text-slate-500 mt-1.5">Department or faculty affiliation</p>
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">
                        Description
                      </label>
                      <textarea
                        value={form.description}
                        onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                        rows={4}
                        className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3.5 text-sm text-slate-900 placeholder:text-slate-400 shadow-sm hover:border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition-all resize-none"
                        placeholder="Tell students about your club's mission, activities, and what makes it special..."
                      />
                      <p className="text-xs text-slate-500 mt-1.5">Brief description of your club (max 500 characters)</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">
                          Email Address <span className="text-red-500">*</span>
                        </label>
                        <div className="relative">
                          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                            <Mail className="h-4 w-4 text-slate-400" />
                          </div>
                          <input
                            required
                            type="email"
                            value={form.email}
                            onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                            className="w-full rounded-xl border border-slate-200 bg-white pl-11 pr-4 py-3.5 text-sm text-slate-900 placeholder:text-slate-400 shadow-sm hover:border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition-all"
                            placeholder="club@university.edu"
                          />
                        </div>
                        <p className="text-xs text-slate-500 mt-1.5">Contact email for your club</p>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">
                          Phone Number
                        </label>
                        <div className="relative">
                          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                            <Phone className="h-4 w-4 text-slate-400" />
                          </div>
                          <input
                            type="tel"
                            value={form.phone}
                            onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                            className="w-full rounded-xl border border-slate-200 bg-white pl-11 pr-4 py-3.5 text-sm text-slate-900 placeholder:text-slate-400 shadow-sm hover:border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition-all"
                            placeholder="+1 (555) 000-0000"
                          />
                        </div>
                        <p className="text-xs text-slate-500 mt-1.5">Contact phone number</p>
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">
                        Faculty In-charge
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                          <User className="h-4 w-4 text-slate-400" />
                        </div>
                        <input
                          type="text"
                          value={form.faculty_incharge}
                          onChange={(e) => setForm((f) => ({ ...f, faculty_incharge: e.target.value }))}
                          className="w-full rounded-xl border border-slate-200 bg-white pl-11 pr-4 py-3.5 text-sm text-slate-900 placeholder:text-slate-400 shadow-sm hover:border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition-all"
                          placeholder="e.g., Dr. John Smith"
                        />
                      </div>
                      <p className="text-xs text-slate-500 mt-1.5">Name of faculty coordinator</p>
                    </div>
                  </div>
                )}

                {/* Social Media Tab */}
                {activeTab === 'social' && (
                  <div className="space-y-6">
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">
                        Club Logo URL
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                          <Globe className="h-4 w-4 text-slate-400" />
                        </div>
                        <input
                          type="url"
                          value={form.logo_url}
                          onChange={(e) => setForm((f) => ({ ...f, logo_url: e.target.value }))}
                          className="w-full rounded-xl border border-slate-200 bg-white pl-11 pr-4 py-3.5 text-sm text-slate-900 placeholder:text-slate-400 shadow-sm hover:border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition-all"
                          placeholder="https://example.com/logo.png"
                        />
                      </div>
                      <p className="text-xs text-slate-500 mt-1.5">URL to your club's logo image</p>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">
                        Website
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                          <Globe className="h-4 w-4 text-slate-400" />
                        </div>
                        <input
                          type="url"
                          value={form.website}
                          onChange={(e) => setForm((f) => ({ ...f, website: e.target.value }))}
                          className="w-full rounded-xl border border-slate-200 bg-white pl-11 pr-4 py-3.5 text-sm text-slate-900 placeholder:text-slate-400 shadow-sm hover:border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition-all"
                          placeholder="https://club-website.com"
                        />
                      </div>
                      <p className="text-xs text-slate-500 mt-1.5">Official website URL</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">
                          Facebook
                        </label>
                        <div className="relative">
                          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                            <Facebook className="h-4 w-4 text-slate-400" />
                          </div>
                          <input
                            type="url"
                            value={form.facebook}
                            onChange={(e) => setForm((f) => ({ ...f, facebook: e.target.value }))}
                            className="w-full rounded-xl border border-slate-200 bg-white pl-11 pr-4 py-3.5 text-sm text-slate-900 placeholder:text-slate-400 shadow-sm hover:border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition-all"
                            placeholder="https://facebook.com/club"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">
                          Instagram
                        </label>
                        <div className="relative">
                          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                            <Instagram className="h-4 w-4 text-slate-400" />
                          </div>
                          <input
                            type="url"
                            value={form.instagram}
                            onChange={(e) => setForm((f) => ({ ...f, instagram: e.target.value }))}
                            className="w-full rounded-xl border border-slate-200 bg-white pl-11 pr-4 py-3.5 text-sm text-slate-900 placeholder:text-slate-400 shadow-sm hover:border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition-all"
                            placeholder="https://instagram.com/club"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">
                          Twitter
                        </label>
                        <div className="relative">
                          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                            <Twitter className="h-4 w-4 text-slate-400" />
                          </div>
                          <input
                            type="url"
                            value={form.twitter}
                            onChange={(e) => setForm((f) => ({ ...f, twitter: e.target.value }))}
                            className="w-full rounded-xl border border-slate-200 bg-white pl-11 pr-4 py-3.5 text-sm text-slate-900 placeholder:text-slate-400 shadow-sm hover:border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition-all"
                            placeholder="https://twitter.com/club"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Advanced Tab */}
                {activeTab === 'advanced' && (
                  <div className="space-y-6">
                    <div className="rounded-xl bg-amber-50 border border-amber-200 p-5">
                      <h3 className="text-sm font-medium text-amber-800 mb-2 flex items-center gap-2">
                        <Shield className="h-4 w-4" />
                        Advanced Settings
                      </h3>
                      <p className="text-sm text-amber-700">
                        These settings are for experienced users. Changes here may affect how your club appears to students and administrators.
                      </p>
                    </div>

                    <div className="space-y-4">
                      <div className="flex items-center justify-between p-5 border border-slate-200 rounded-xl hover:border-slate-300 transition-colors">
                        <div>
                          <h4 className="text-sm font-medium text-slate-900">Public Profile</h4>
                          <p className="text-sm text-slate-500 mt-1">Make your club profile visible to all students</p>
                        </div>
                        <div className="flex items-center">
                          <input
                            type="checkbox"
                            checked={true}
                            disabled
                            className="h-5 w-5 rounded border-slate-300 text-sky-600 focus:ring-sky-500 cursor-not-allowed"
                          />
                          <span className="ml-2 text-sm text-slate-400">Always enabled</span>
                        </div>
                      </div>

                      <div className="flex items-center justify-between p-5 border border-slate-200 rounded-xl hover:border-slate-300 transition-colors">
                        <div>
                          <h4 className="text-sm font-medium text-slate-900">Email Notifications</h4>
                          <p className="text-sm text-slate-500 mt-1">Receive notifications about new registrations</p>
                        </div>
                        <input
                          type="checkbox"
                          defaultChecked
                          className="h-5 w-5 rounded border-slate-300 text-sky-600 focus:ring-sky-500"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* Form Actions */}
                <div className="flex gap-4 pt-6 border-t border-slate-200">
                  <button
                    type="submit"
                    disabled={saving}
                    className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-sky-500 to-sky-600 text-white px-6 py-3 text-sm font-semibold hover:from-sky-600 hover:to-sky-700 shadow-md hover:shadow-lg transition-all duration-300 transform hover:scale-105 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
                  >
                    {saving ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                        Saving...
                      </>
                    ) : (
                      <>
                        <Check className="h-4 w-4" />
                        Save Changes
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={handleReset}
                    className="rounded-xl bg-slate-100 text-slate-700 px-6 py-3 text-sm font-medium hover:bg-slate-200 shadow-sm hover:shadow transition-all duration-300"
                  >
                    Reset
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>

        {/* Danger Zone */}
        <div className="rounded-3xl border border-red-200 bg-gradient-to-r from-red-50 to-pink-50 p-6 shadow-xl">
          <div className="flex items-center gap-3 mb-6">
            <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-red-100">
              <Shield className="h-6 w-6 text-red-600" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-red-900">Danger Zone</h2>
              <p className="text-sm text-red-700">Irreversible actions for your club profile</p>
            </div>
          </div>
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-red-200 shadow-lg">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-lg font-semibold text-slate-900 mb-2">Delete Club Profile</h3>
                <p className="text-sm text-slate-600">
                  Permanently delete your club profile and all associated data. This action cannot be undone.
                </p>
              </div>
              <button
                type="button"
                className="group inline-flex items-center gap-3 rounded-xl bg-red-50 border border-red-200 text-red-700 px-6 py-3 text-sm font-semibold hover:bg-red-100 hover:border-red-300 shadow-md hover:shadow-lg transition-all duration-300 transform hover:scale-105"
              >
                <Trash2 className="h-5 w-5 group-hover:animate-pulse" />
                Delete Profile
                <Lock className="h-4 w-4 group-hover:rotate-12 transition-transform duration-300" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}