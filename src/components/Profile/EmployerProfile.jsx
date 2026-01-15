import React, { useState, useEffect, useContext } from 'react';
import { Context } from '../../main';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { getUserProfile, saveUserProfile } from '../../services/profileService';

const EmployerProfile = () => {
    const { user, isAuthorized } = useContext(Context);
    const navigateTo = useNavigate();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [activeTab, setActiveTab] = useState('company');

    const [profile, setProfile] = useState({
        companyName: '',
        companyWebsite: '',
        companyEmail: '',
        companyPhone: '',
        about: '',
        culture: '',
        founded: '',
        size: '',
        industry: '',
        locations: [],
        perks: [],
        social: {
            linkedin: '',
            twitter: '',
            facebook: '',
            instagram: ''
        },
        logo: '',
        coverImage: ''
    });

    const [newLocation, setNewLocation] = useState('');
    const [newPerk, setNewPerk] = useState('');

    useEffect(() => {
        if (!isAuthorized || !user || user.role !== 'Employer') {
            navigateTo('/');
            return;
        }

        loadProfile();
    }, [user, isAuthorized]);

    const loadProfile = async () => {
        try {
            setLoading(true);
            const result = await getUserProfile(user.uid);
            if (result.profile) {
                setProfile({
                    ...profile,
                    ...result.profile
                });
            } else {
                setProfile({
                    ...profile,
                    companyEmail: user.email || '',
                    companyPhone: user.phone || ''
                });
            }
        } catch (error) {
            toast.error(error.message);
        } finally {
            setLoading(false);
        }
    };

    const handleSaveProfile = async () => {
        setSaving(true);
        try {
            await saveUserProfile(user.uid, profile);
            toast.success('Company profile saved successfully!');
        } catch (error) {
            toast.error(error.message);
        } finally {
            setSaving(false);
        }
    };

    const handleAddLocation = () => {
        if (newLocation.trim()) {
            setProfile({
                ...profile,
                locations: [...profile.locations, newLocation.trim()]
            });
            setNewLocation('');
        }
    };

    const handleRemoveLocation = (index) => {
        setProfile({
            ...profile,
            locations: profile.locations.filter((_, i) => i !== index)
        });
    };

    const handleAddPerk = () => {
        if (newPerk.trim()) {
            setProfile({
                ...profile,
                perks: [...profile.perks, newPerk.trim()]
            });
            setNewPerk('');
        }
    };

    const handleRemovePerk = (index) => {
        setProfile({
            ...profile,
            perks: profile.perks.filter((_, i) => i !== index)
        });
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-xl text-gray-600">Loading company profile...</div>
            </div>
        );
    }

    const tabs = [
        { id: 'company', label: 'Company Info' },
        { id: 'details', label: 'Details' },
        { id: 'locations', label: 'Locations & Perks' },
        { id: 'social', label: 'Social Media' }
    ];

    return (
        <div className="min-h-screen bg-gray-50 py-8">
            <div className="max-w-5xl mx-auto px-4">
                <h1 className="text-3xl font-bold text-gray-900 mb-8">Company Profile</h1>

                {/* Tabs */}
                <div className="bg-white rounded-lg shadow-sm mb-6">
                    <div className="border-b border-gray-200">
                        <nav className="flex space-x-8 px-6" aria-label="Tabs">
                            {tabs.map((tab) => (
                                <button
                                    key={tab.id}
                                    onClick={() => setActiveTab(tab.id)}
                                    className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${activeTab === tab.id
                                            ? 'border-blue-600 text-blue-600'
                                            : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                                        }`}
                                >
                                    {tab.label}
                                </button>
                            ))}
                        </nav>
                    </div>

                    <div className="p-6">
                        {/* Company Info Tab */}
                        {activeTab === 'company' && (
                            <div className="space-y-6">
                                <h3 className="text-lg font-semibold text-gray-900 mb-4">Basic Information</h3>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Company Name *
                                    </label>
                                    <input
                                        type="text"
                                        value={profile.companyName}
                                        onChange={(e) => setProfile({ ...profile, companyName: e.target.value })}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                        placeholder="Enter company name"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Company Website
                                    </label>
                                    <input
                                        type="url"
                                        value={profile.companyWebsite}
                                        onChange={(e) => setProfile({ ...profile, companyWebsite: e.target.value })}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                        placeholder="https://example.com"
                                    />
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Company Email
                                        </label>
                                        <input
                                            type="email"
                                            value={profile.companyEmail}
                                            onChange={(e) => setProfile({ ...profile, companyEmail: e.target.value })}
                                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                            placeholder="contact@company.com"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Company Phone
                                        </label>
                                        <input
                                            type="tel"
                                            value={profile.companyPhone}
                                            onChange={(e) => setProfile({ ...profile, companyPhone: e.target.value })}
                                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                            placeholder="+1234567890"
                                        />
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Details Tab */}
                        {activeTab === 'details' && (
                            <div className="space-y-6">
                                <h3 className="text-lg font-semibold text-gray-900 mb-4">Company Details</h3>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        About Company
                                    </label>
                                    <textarea
                                        value={profile.about}
                                        onChange={(e) => setProfile({ ...profile, about: e.target.value })}
                                        rows={4}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                        placeholder="Tell us about your company..."
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Company Culture
                                    </label>
                                    <textarea
                                        value={profile.culture}
                                        onChange={(e) => setProfile({ ...profile, culture: e.target.value })}
                                        rows={4}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                        placeholder="Describe your company culture..."
                                    />
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Founded Year
                                        </label>
                                        <input
                                            type="text"
                                            value={profile.founded}
                                            onChange={(e) => setProfile({ ...profile, founded: e.target.value })}
                                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                            placeholder="2020"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Company Size
                                        </label>
                                        <select
                                            value={profile.size}
                                            onChange={(e) => setProfile({ ...profile, size: e.target.value })}
                                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                        >
                                            <option value="">Select size</option>
                                            <option value="1-10">1-10 employees</option>
                                            <option value="11-50">11-50 employees</option>
                                            <option value="51-200">51-200 employees</option>
                                            <option value="201-500">201-500 employees</option>
                                            <option value="501-1000">501-1000 employees</option>
                                            <option value="1000+">1000+ employees</option>
                                        </select>
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Industry
                                        </label>
                                        <input
                                            type="text"
                                            value={profile.industry}
                                            onChange={(e) => setProfile({ ...profile, industry: e.target.value })}
                                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                            placeholder="e.g., Technology"
                                        />
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Locations & Perks Tab */}
                        {activeTab === 'locations' && (
                            <div className="space-y-8">
                                {/* Locations */}
                                <div>
                                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Office Locations</h3>
                                    <div className="flex gap-3 mb-4">
                                        <input
                                            type="text"
                                            value={newLocation}
                                            onChange={(e) => setNewLocation(e.target.value)}
                                            onKeyPress={(e) => e.key === 'Enter' && handleAddLocation()}
                                            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                            placeholder="Add office location (e.g., Bangalore, India)"
                                        />
                                        <button
                                            onClick={handleAddLocation}
                                            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                                        >
                                            Add
                                        </button>
                                    </div>
                                    <div className="flex flex-wrap gap-2">
                                        {profile.locations.map((location, index) => (
                                            <div
                                                key={index}
                                                className="inline-flex items-center gap-2 px-4 py-2 bg-blue-50 text-blue-700 rounded-full"
                                            >
                                                <span>{location}</span>
                                                <button
                                                    onClick={() => handleRemoveLocation(index)}
                                                    className="text-blue-700 hover:text-blue-900 focus:outline-none"
                                                >
                                                    ×
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {/* Perks */}
                                <div>
                                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Perks & Benefits</h3>
                                    <div className="flex gap-3 mb-4">
                                        <input
                                            type="text"
                                            value={newPerk}
                                            onChange={(e) => setNewPerk(e.target.value)}
                                            onKeyPress={(e) => e.key === 'Enter' && handleAddPerk()}
                                            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                            placeholder="Add perk (e.g., Health Insurance, Remote Work)"
                                        />
                                        <button
                                            onClick={handleAddPerk}
                                            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                                        >
                                            Add
                                        </button>
                                    </div>
                                    <div className="flex flex-wrap gap-2">
                                        {profile.perks.map((perk, index) => (
                                            <div
                                                key={index}
                                                className="inline-flex items-center gap-2 px-4 py-2 bg-green-50 text-green-700 rounded-full"
                                            >
                                                <span>{perk}</span>
                                                <button
                                                    onClick={() => handleRemovePerk(index)}
                                                    className="text-green-700 hover:text-green-900 focus:outline-none"
                                                >
                                                    ×
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Social Media Tab */}
                        {activeTab === 'social' && (
                            <div className="space-y-6">
                                <h3 className="text-lg font-semibold text-gray-900 mb-4">Social Media Links</h3>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        LinkedIn
                                    </label>
                                    <input
                                        type="url"
                                        value={profile.social.linkedin}
                                        onChange={(e) => setProfile({
                                            ...profile,
                                            social: { ...profile.social, linkedin: e.target.value }
                                        })}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                        placeholder="https://linkedin.com/company/..."
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Twitter
                                    </label>
                                    <input
                                        type="url"
                                        value={profile.social.twitter}
                                        onChange={(e) => setProfile({
                                            ...profile,
                                            social: { ...profile.social, twitter: e.target.value }
                                        })}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                        placeholder="https://twitter.com/..."
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Facebook
                                    </label>
                                    <input
                                        type="url"
                                        value={profile.social.facebook}
                                        onChange={(e) => setProfile({
                                            ...profile,
                                            social: { ...profile.social, facebook: e.target.value }
                                        })}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                        placeholder="https://facebook.com/..."
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Instagram
                                    </label>
                                    <input
                                        type="url"
                                        value={profile.social.instagram}
                                        onChange={(e) => setProfile({
                                            ...profile,
                                            social: { ...profile.social, instagram: e.target.value }
                                        })}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                        placeholder="https://instagram.com/..."
                                    />
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* Save Button */}
                <div className="flex justify-end">
                    <button
                        onClick={handleSaveProfile}
                        disabled={saving}
                        className="px-8 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
                    >
                        {saving ? 'Saving...' : 'Save Company Profile'}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default EmployerProfile;