import React, { useState, useEffect, useContext } from "react";
import { Context } from "../../main";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { getUserProfile, saveUserProfile } from "../../services/profileService";

const Icons = {
    Building: () => <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" /></svg>,
    Info: () => <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>,
    MapPin: () => <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>,
    Globe: () => <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9h18" /></svg>,
};

const EmployerProfile = () => {
    const { user, isAuthorized } = useContext(Context);
    const navigateTo = useNavigate();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [activeTab, setActiveTab] = useState("company");

    const [profile, setProfile] = useState({
        companyName: "", companyWebsite: "", companyEmail: "", companyPhone: "",
        about: "", culture: "", founded: "", size: "", industry: "",
        locations: [], perks: [],
        social: { linkedin: "", twitter: "", facebook: "", instagram: "" },
        logo: "", coverImage: "",
    });

    const [newLocation, setNewLocation] = useState("");
    const [newPerk, setNewPerk] = useState("");

    const calculateCompletion = () => {
        const fields = [
            profile.companyName, profile.companyWebsite, profile.companyEmail,
            profile.about, profile.industry, profile.size, profile.founded,
            profile.locations.length > 0, profile.perks.length > 0, profile.logo,
            Object.values(profile.social).some(v => v !== "")
        ];
        const completed = fields.filter(Boolean).length;
        return Math.round((completed / fields.length) * 100);
    };

    const completionPercentage = calculateCompletion();

    useEffect(() => {
        if (!isAuthorized || !user || user.role !== "Employer") {
            navigateTo("/");
            return;
        }
        loadProfile();
    }, [user, isAuthorized]);

    const loadProfile = async () => {
        try {
            const result = await getUserProfile(user.uid);
            if (result.profile) {
                setProfile({ ...profile, ...result.profile });
            } else {
                setProfile({
                    ...profile,
                    companyEmail: user.email || "",
                    companyPhone: user.phone || "",
                });
            }
        } catch (error) {
            toast.error(error.message);
        } finally {
            setLoading(false);
        }
    };

    const handleLogoUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onloadend = () => {
            setProfile(prev => ({ ...prev, logo: reader.result }));
            toast.success("Logo preview updated!");
        };
        reader.readAsDataURL(file);
    };

    const handleSaveProfile = async () => {
        setSaving(true);
        try {
            await saveUserProfile(user.uid, profile);
            toast.success("Company profile updated!");
        } catch (error) {
            toast.error(error.message);
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50">
                <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mb-4"></div>
                <p className="text-gray-500 font-medium tracking-wide">Loading company details...</p>
            </div>
        );
    }

    const tabs = [
        { id: "company", label: "Company Info", icon: <Icons.Building /> },
        { id: "details", label: "Details", icon: <Icons.Info /> },
        { id: "locations", label: "Office & Perks", icon: <Icons.MapPin /> },
        { id: "social", label: "Social", icon: <Icons.Globe /> },
    ];

    return (
        <section className="min-h-screen bg-[#f8fafc] py-6 md:py-12">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">

                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-6">
                    <div className="text-center md:text-left">
                        <h1 className="text-3xl md:text-4xl font-black text-slate-900 tracking-tight">Company Profile</h1>
                        <p className="text-slate-500 mt-2 text-base md:text-lg">Manage how your brand appears to top talent.</p>
                    </div>
                    <button
                        onClick={handleSaveProfile}
                        disabled={saving}
                        className="w-full md:w-auto bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white px-10 py-3.5 rounded-2xl font-bold transition-all shadow-xl shadow-blue-200"
                    >
                        {saving ? "Saving..." : "Save Profile"}
                    </button>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

                    {/* Navigation: Horizontal scroll on mobile, Vertical on desktop */}
                    <div className="lg:col-span-3 flex lg:flex-col overflow-x-auto lg:overflow-x-visible gap-2 pb-2 lg:pb-0 no-scrollbar sticky top-4 z-10">
                        {tabs.map((tab) => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className={`flex-shrink-0 flex items-center gap-3 px-5 py-3 md:py-4 rounded-2xl text-sm font-bold transition-all duration-300 ${activeTab === tab.id
                                    ? "bg-white text-blue-600 shadow-md border-l-0 lg:border-l-4 border-blue-600"
                                    : "text-slate-400 hover:bg-white hover:text-slate-600"
                                    }`}
                            >
                                {tab.icon}
                                <span className="whitespace-nowrap">{tab.label}</span>
                            </button>
                        ))}
                    </div>

                    {/* Content Area */}
                    <div className="lg:col-span-9 w-full">
                        {/* Progress Bar Card */}
                        <div className="bg-white rounded-3xl p-6 mb-6 shadow-sm border border-slate-100">
                            <div className="flex justify-between items-center mb-3">
                                <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Profile Completion</span>
                                <span className="text-sm font-bold text-blue-600">{completionPercentage}%</span>
                            </div>
                            <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                                <div
                                    className="h-full bg-gradient-to-r from-blue-500 to-indigo-600 transition-all duration-1000"
                                    style={{ width: `${completionPercentage}%` }}
                                ></div>
                            </div>
                        </div>

                        <div className="bg-white rounded-3xl shadow-sm border border-slate-100 p-6 md:p-10 min-h-[400px]">

                            {activeTab === "company" && (
                                <Section title="Basic Information">
                                    {/* Responsive Logo Upload Container */}
                                    <div className="flex flex-col sm:flex-row items-center gap-6 mb-10 p-6 bg-slate-50 rounded-3xl border border-slate-100">
                                        <div className="relative w-24 h-24 bg-white rounded-2xl shadow-inner flex items-center justify-center border border-slate-200 overflow-hidden group flex-shrink-0">
                                            {profile.logo ? (
                                                <img src={profile.logo} alt="Logo" className="w-full h-full object-contain p-2" />
                                            ) : (
                                                <Icons.Building className="text-slate-300 w-8 h-8" />
                                            )}
                                            <label className="absolute inset-0 bg-blue-600/90 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 cursor-pointer transition-all">
                                                <input type="file" className="hidden" accept="image/*" onChange={handleLogoUpload} />
                                                <span className="text-[10px] font-black uppercase">Upload</span>
                                            </label>
                                        </div>
                                        <div className="text-center sm:text-left">
                                            <h4 className="font-black text-slate-900">Company Logo</h4>
                                            <p className="text-slate-400 text-sm">PNG or JPG. Recommended size 400x400.</p>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                        <Input label="Company Name" value={profile.companyName} onChange={(e) => setProfile({ ...profile, companyName: e.target.value })} />
                                        <Input label="Website URL" value={profile.companyWebsite} onChange={(e) => setProfile({ ...profile, companyWebsite: e.target.value })} />
                                        <Input label="Official Email" value={profile.companyEmail} onChange={(e) => setProfile({ ...profile, companyEmail: e.target.value })} />
                                        <Input label="Contact Phone" value={profile.companyPhone} onChange={(e) => setProfile({ ...profile, companyPhone: e.target.value })} />
                                    </div>
                                </Section>
                            )}

                            {activeTab === "details" && (
                                <Section title="Company Details">
                                    <Textarea label="About Company" value={profile.about} onChange={(e) => setProfile({ ...profile, about: e.target.value })} />
                                    <Textarea label="Company Culture" value={profile.culture} onChange={(e) => setProfile({ ...profile, culture: e.target.value })} />
                                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                                        <Input label="Founded Year" value={profile.founded} onChange={(e) => setProfile({ ...profile, founded: e.target.value })} />
                                        <Select
                                            label="Company Size"
                                            value={profile.size}
                                            onChange={(e) => setProfile({ ...profile, size: e.target.value })}
                                            options={["1-10", "11-50", "51-200", "201-500", "501-1000", "1000+"]}
                                        />
                                        <Input label="Industry" value={profile.industry} onChange={(e) => setProfile({ ...profile, industry: e.target.value })} />
                                    </div>
                                </Section>
                            )}

                            {activeTab === "locations" && (
                                <Section title="Office & Perks">
                                    <TagInput
                                        label="Office Locations"
                                        items={profile.locations}
                                        value={newLocation}
                                        setValue={setNewLocation}
                                        onAdd={() => {
                                            if (!newLocation.trim()) return;
                                            setProfile({ ...profile, locations: [...profile.locations, newLocation.trim()] });
                                            setNewLocation("");
                                        }}
                                        onRemove={(idx) => setProfile({ ...profile, locations: profile.locations.filter((_, i) => i !== idx) })}
                                    />
                                    <div className="mt-8">
                                        <TagInput
                                            label="Perks & Benefits"
                                            items={profile.perks}
                                            value={newPerk}
                                            setValue={setNewPerk}
                                            onAdd={() => {
                                                if (!newPerk.trim()) return;
                                                setProfile({ ...profile, perks: [...profile.perks, newPerk.trim()] });
                                                setNewPerk("");
                                            }}
                                            onRemove={(idx) => setProfile({ ...profile, perks: profile.perks.filter((_, i) => i !== idx) })}
                                        />
                                    </div>
                                </Section>
                            )}

                            {activeTab === "social" && (
                                <Section title="Social Presence">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                        {Object.keys(profile.social).map((key) => (
                                            <Input
                                                key={key}
                                                label={key.charAt(0).toUpperCase() + key.slice(1)}
                                                value={profile.social[key]}
                                                onChange={(e) => setProfile({ ...profile, social: { ...profile.social, [key]: e.target.value } })}
                                            />
                                        ))}
                                    </div>
                                </Section>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default EmployerProfile;

/* ---------- Refined UI Helpers (Improved Responsiveness) ---------- */

const Section = ({ title, description, children }) => (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
        <div className="mb-8 text-center sm:text-left">
            <h3 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tight">{title}</h3>
            {description && <p className="text-slate-400 font-medium mt-1 text-sm">{description}</p>}
        </div>
        <div className="space-y-6">{children}</div>
    </div>
);

const Input = ({ label, ...props }) => (
    <div className="w-full">
        <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 px-1">{label}</label>
        <input {...props} className="w-full h-12 md:h-14 rounded-2xl border border-slate-200 px-5 focus:ring-4 focus:ring-blue-50 focus:border-blue-500 outline-none transition-all text-slate-700 font-medium text-sm" />
    </div>
);

const Textarea = ({ label, ...props }) => (
    <div className="w-full">
        <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 px-1">{label}</label>
        <textarea {...props} rows={4} className="w-full rounded-2xl border border-slate-200 px-5 py-4 focus:ring-4 focus:ring-blue-50 focus:border-blue-500 outline-none transition-all text-slate-700 font-medium text-sm" />
    </div>
);

const Select = ({ label, options, ...props }) => (
    <div className="w-full">
        <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 px-1">{label}</label>
        <select {...props} className="w-full h-12 md:h-14 rounded-2xl border border-slate-200 px-5 focus:ring-4 focus:ring-blue-50 focus:border-blue-500 outline-none transition-all bg-white text-slate-700 font-medium text-sm">
            <option value="">Select</option>
            {options.map((opt) => <option key={opt} value={opt}>{opt}</option>)}
        </select>
    </div>
);

const TagInput = ({ label, items, value, setValue, onAdd, onRemove }) => (
    <div className="w-full">
        <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 px-1">{label}</label>
        <div className="flex flex-col sm:flex-row gap-2 mb-4">
            <input
                value={value}
                onChange={(e) => setValue(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && onAdd()}
                className="flex-1 h-12 md:h-14 rounded-2xl border border-slate-200 px-5 focus:ring-4 focus:ring-blue-50 focus:border-blue-500 outline-none transition-all text-sm"
                placeholder="Type and press Enter"
            />
            <button onClick={onAdd} className="h-12 md:h-14 px-8 rounded-2xl bg-slate-900 text-white font-bold hover:bg-black transition-all text-sm">Add</button>
        </div>
        <div className="flex flex-wrap gap-2">
            {items.map((item, idx) => (
                <div key={idx} className="flex items-center gap-2 px-3 py-1.5 bg-blue-50 text-blue-700 rounded-xl text-xs font-bold border border-blue-100">
                    {item}
                    <button onClick={() => onRemove(idx)} className="text-blue-300 hover:text-red-500">×</button>
                </div>
            ))}
        </div>
    </div>
);