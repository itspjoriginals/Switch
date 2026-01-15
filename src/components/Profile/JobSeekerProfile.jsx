import React, { useState, useEffect, useContext } from "react";
import { Context } from "../../main";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { getUserProfile, saveUserProfile } from "../../services/profileService";
import { uploadResume } from "../../services/applicationService";

// Standard SVG Icons for a clean look
const Icons = {
    User: () => <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>,
    Briefcase: () => <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>,
    Code: () => <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" /></svg>,
    FileText: () => <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>,
    Settings: () => <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>,
    Link: () => <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" /></svg>,
};

const JobSeekerProfile = () => {
    const { user, isAuthorized } = useContext(Context);
    const navigateTo = useNavigate();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [activeTab, setActiveTab] = useState("basic");

    const [profile, setProfile] = useState({
        fullName: "", email: "", phone: "", location: "", summary: "",
        skills: [], experience: [], education: [],
        portfolio: { github: "", linkedin: "", behance: "", portfolio: "", other: "" },
        resumes: [], preferences: { expectedCTC: "", noticePeriod: "" },
    });

    const [newSkill, setNewSkill] = useState("");
    const [newExperience, setNewExperience] = useState({
        company: "", position: "", startDate: "", endDate: "", current: false, description: "",
    });

    // --- NEW: Calculate Profile Completion Percentage ---
    const calculateCompletion = () => {
        const fields = [
            profile.fullName, profile.email, profile.phone, profile.location, profile.summary,
            profile.skills.length > 0, profile.experience.length > 0,
            profile.resumes.length > 0, profile.preferences.expectedCTC, profile.preferences.noticePeriod,
            Object.values(profile.portfolio).some(v => v !== "")
        ];
        const completed = fields.filter(Boolean).length;
        return Math.round((completed / fields.length) * 100);
    };

    const completionPercentage = calculateCompletion();

    useEffect(() => {
        if (!isAuthorized || !user || user.role !== "Job Seeker") {
            navigateTo("/");
            return;
        }
        loadProfile();
    }, [user, isAuthorized]);

    const handleImageUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        // Simple validation
        if (!file.type.startsWith("image/")) {
            toast.error("Please upload an image file");
            return;
        }

        try {
            toast.loading("Uploading avatar...");
            // Assuming your service exists: 
            // const res = await uploadProfileImage(file, user.uid);
            // setProfile({ ...profile, avatar: res.url });

            // FOR MOCK:
            const reader = new FileReader();
            reader.onloadend = () => {
                setProfile(prev => ({ ...prev, avatar: reader.result }));
                toast.dismiss();
                toast.success("Avatar updated!");
            };
            reader.readAsDataURL(file);
        } catch (err) {
            toast.dismiss();
            toast.error("Upload failed");
        }
    };

    const loadProfile = async () => {
        try {
            const result = await getUserProfile(user.uid);
            if (result.profile) {
                setProfile({ ...profile, ...result.profile });
            } else {
                setProfile({
                    ...profile,
                    fullName: user.name || "",
                    email: user.email || "",
                    phone: user.phone || "",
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
            toast.success("Profile saved successfully!");
        } catch (error) {
            toast.error(error.message);
        } finally {
            setSaving(false);
        }
    };

    const handleAddSkill = () => {
        if (!newSkill.trim()) return;
        setProfile({ ...profile, skills: [...profile.skills, newSkill.trim()] });
        setNewSkill("");
    };

    const handleRemoveSkill = (index) => {
        setProfile({ ...profile, skills: profile.skills.filter((_, i) => i !== index) });
    };

    const handleAddExperience = () => {
        if (!newExperience.company || !newExperience.position) {
            toast.error("Company & Position required");
            return;
        }
        setProfile({ ...profile, experience: [...profile.experience, newExperience] });
        setNewExperience({ company: "", position: "", startDate: "", endDate: "", current: false, description: "" });
    };

    const handleUploadResume = async (e) => {
        const file = e.target.files[0];
        if (!file) return;
        try {
            toast.loading("Uploading resume...");
            const res = await uploadResume(file, user.uid);
            setProfile({
                ...profile,
                resumes: [...profile.resumes, {
                    name: file.name,
                    url: res.url,
                    uploadedAt: new Date(),
                    isPrimary: profile.resumes.length === 0,
                }],
            });
            toast.dismiss();
            toast.success("Resume uploaded");
        } catch (err) {
            toast.dismiss();
            toast.error(err.message);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50">
                <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mb-4"></div>
                <p className="text-gray-500 font-medium tracking-wide">Fetching your profile details...</p>
            </div>
        );
    }

    const tabs = [
        { id: "basic", label: "Basic Info", icon: <Icons.User /> },
        { id: "skills", label: "Skills", icon: <Icons.Code /> },
        { id: "experience", label: "Experience", icon: <Icons.Briefcase /> },
        { id: "portfolio", label: "Portfolio", icon: <Icons.Link /> },
        { id: "resumes", label: "Resumes", icon: <Icons.FileText /> },
        { id: "preferences", label: "Preferences", icon: <Icons.Settings /> },
    ];

    return (
        <section className="min-h-screen bg-[#f8fafc] py-12">
            <div className="max-w-6xl mx-auto px-4 lg:px-8">

                {/* Header with Save Button */}
                <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-6">
                    <div>
                        <h1 className="text-4xl font-black text-slate-900 tracking-tight">My Profile</h1>
                        <p className="text-slate-500 mt-2 text-lg">Your professional profile is {completionPercentage}% complete</p>
                    </div>
                    <button
                        onClick={handleSaveProfile}
                        disabled={saving}
                        className="bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white px-10 py-3.5 rounded-2xl font-bold transition-all shadow-xl shadow-blue-200 flex items-center justify-center min-w-[180px]"
                    >
                        {saving ? (
                            <><span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></span> Saving...</>
                        ) : "Save Changes"}
                    </button>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                    {/* Sidebar Tabs */}
                    <div className="lg:col-span-3 space-y-2 sticky top-8">
                        {tabs.map((tab) => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className={`w-full flex items-center gap-3 px-5 py-4 rounded-2xl text-sm font-bold transition-all duration-300 ${activeTab === tab.id
                                        ? "bg-white text-blue-600 shadow-md border-l-4 border-blue-600"
                                        : "text-slate-400 hover:bg-white hover:text-slate-600 hover:shadow-sm"
                                    }`}
                            >
                                {tab.icon}
                                {tab.label}
                            </button>
                        ))}
                    </div>

                    {/* Content Area */}
                    <div className="lg:col-span-9">
                        {/* Profile Progress Bar */}
                        <div className="bg-white rounded-3xl p-6 mb-8 shadow-sm border border-slate-100">
                            <div className="flex justify-between items-center mb-3">
                                <span className="text-xs font-black uppercase tracking-widest text-slate-400">Profile Strength</span>
                                <span className="text-sm font-bold text-blue-600">{completionPercentage}%</span>
                            </div>
                            <div className="w-full bg-slate-100 h-3 rounded-full overflow-hidden">
                                <div
                                    className="h-full bg-gradient-to-r from-blue-500 to-indigo-600 transition-all duration-1000 ease-out rounded-full shadow-[0_0_10px_rgba(59,130,246,0.5)]"
                                    style={{ width: `${completionPercentage}%` }}
                                ></div>
                            </div>
                        </div>

                        <div className="bg-white rounded-3xl shadow-sm border border-slate-100 p-8 lg:p-10 min-h-[550px]">

                            {/* BASIC */}
                            {activeTab === "basic" && (
                                <Section title="Basic Information" description="Help recruiters get to know you.">
                                    <div className="flex flex-col items-center mb-10 bg-slate-50 p-8 rounded-3xl border border-dashed border-slate-200">
                                        <div className="relative group">
                                            <div className="w-32 h-32 rounded-full overflow-hidden ring-4 ring-white shadow-xl bg-white flex items-center justify-center">
                                                {profile.avatar ? (
                                                    <img src={profile.avatar} alt="Avatar" className="w-full h-full object-cover" />
                                                ) : (
                                                    <span className="text-4xl font-black text-slate-200">?</span>
                                                )}
                                            </div>
                                            <label className="absolute inset-0 flex items-center justify-center bg-black/40 text-white opacity-0 group-hover:opacity-100 rounded-full cursor-pointer transition-all">
                                                <input type="file" className="hidden" accept="image/*" onChange={handleImageUpload} />
                                                <span className="text-xs font-bold uppercase tracking-tighter">Change</span>
                                            </label>
                                        </div>
                                        <p className="mt-4 text-xs font-black uppercase text-slate-400 tracking-widest">Profile Picture</p>
                                    </div>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <Input label="Full Name" value={profile.fullName} onChange={(e) => setProfile({ ...profile, fullName: e.target.value })} />
                                        <Input label="Email Address" type="email" value={profile.email} onChange={(e) => setProfile({ ...profile, email: e.target.value })} />
                                        <Input label="Phone Number" value={profile.phone} onChange={(e) => setProfile({ ...profile, phone: e.target.value })} />
                                        <Input label="Location" value={profile.location} onChange={(e) => setProfile({ ...profile, location: e.target.value })} />
                                    </div>
                                    <div className="mt-6">
                                        <Textarea label="Professional Summary" placeholder="Write a short bio about your career goals..." value={profile.summary} onChange={(e) => setProfile({ ...profile, summary: e.target.value })} />
                                    </div>
                                </Section>
                            )}

                            {/* SKILLS */}
                            {activeTab === "skills" && (
                                <Section title="Skills & Expertises" description="What are you great at?">
                                    <div className="flex gap-3 mb-8">
                                        <input
                                            value={newSkill}
                                            onChange={(e) => setNewSkill(e.target.value)}
                                            onKeyDown={(e) => e.key === "Enter" && handleAddSkill()}
                                            placeholder="Press Enter to add skill"
                                            className="flex-1 h-14 rounded-2xl border border-slate-200 px-5 focus:ring-4 focus:ring-blue-50 focus:border-blue-500 outline-none transition-all text-slate-700 font-medium"
                                        />
                                        <button onClick={handleAddSkill} className="px-8 rounded-2xl bg-slate-900 text-white font-bold hover:bg-black hover:scale-105 active:scale-95 transition-all">Add</button>
                                    </div>
                                    <div className="flex flex-wrap gap-3">
                                        {profile.skills.length > 0 ? profile.skills.map((skill, i) => (
                                            <div key={i} className="group flex items-center gap-2 px-5 py-2.5 bg-slate-50 text-slate-700 rounded-xl text-sm font-bold border border-slate-100 hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700 transition-all">
                                                {skill}
                                                <button onClick={() => handleRemoveSkill(i)} className="text-slate-400 group-hover:text-red-500 transition-colors">
                                                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" /></svg>
                                                </button>
                                            </div>
                                        )) : <div className="py-12 w-full text-center border-2 border-dashed border-slate-100 rounded-3xl text-slate-400 font-medium">No skills added yet.</div>}
                                    </div>
                                </Section>
                            )}

                            {/* EXPERIENCE */}
                            {activeTab === "experience" && (
                                <Section title="Experience" description="Your professional history.">
                                    <div className="bg-slate-50 rounded-3xl p-8 border border-slate-100 mb-10">
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
                                            <Input label="Company" value={newExperience.company} onChange={(e) => setNewExperience({ ...newExperience, company: e.target.value })} />
                                            <Input label="Position" value={newExperience.position} onChange={(e) => setNewExperience({ ...newExperience, position: e.target.value })} />
                                        </div>
                                        <Textarea label="Description" value={newExperience.description} onChange={(e) => setNewExperience({ ...newExperience, description: e.target.value })} />
                                        <button onClick={handleAddExperience} className="w-full mt-6 py-4 rounded-2xl bg-white border-2 border-dashed border-blue-200 text-blue-600 font-bold hover:bg-blue-50 hover:border-blue-400 transition-all">
                                            + Add Experience Entry
                                        </button>
                                    </div>
                                    <div className="space-y-6">
                                        {profile.experience.map((exp, i) => (
                                            <div key={i} className="group relative p-6 border border-slate-100 rounded-3xl bg-white hover:shadow-xl hover:shadow-slate-100 transition-all flex items-start gap-5">
                                                <div className="p-4 bg-blue-50 text-blue-600 rounded-2xl"><Icons.Briefcase /></div>
                                                <div>
                                                    <h4 className="font-black text-slate-900 text-lg">{exp.position}</h4>
                                                    <p className="text-blue-600 font-bold tracking-tight">{exp.company}</p>
                                                    <p className="text-slate-500 text-sm mt-3 leading-relaxed">{exp.description}</p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </Section>
                            )}

                            {/* PORTFOLIO */}
                            {activeTab === "portfolio" && (
                                <Section title="Portfolio Links" description="Where can we see your work?">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                        {Object.keys(profile.portfolio).map((key) => (
                                            <Input
                                                key={key}
                                                label={key}
                                                placeholder={`https://${key}.com/username`}
                                                value={profile.portfolio[key]}
                                                onChange={(e) => setProfile({ ...profile, portfolio: { ...profile.portfolio, [key]: e.target.value } })}
                                            />
                                        ))}
                                    </div>
                                </Section>
                            )}

                            {/* RESUMES */}
                            {activeTab === "resumes" && (
                                <Section title="Resumes" description="Upload your latest CV in PDF format.">
                                    <div className="relative border-2 border-dashed border-slate-200 rounded-3xl p-12 text-center hover:border-blue-400 hover:bg-blue-50/30 transition-all cursor-pointer group">
                                        <input type="file" accept=".pdf" onChange={handleUploadResume} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" />
                                        <div className="inline-flex p-5 bg-blue-50 text-blue-600 rounded-full mb-4 group-hover:scale-110 transition-transform"><Icons.FileText /></div>
                                        <p className="text-slate-900 font-bold text-lg">Upload new Resume</p>
                                        <p className="text-slate-400 text-sm mt-1">PDF only, max 5MB</p>
                                    </div>
                                    <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-4">
                                        {profile.resumes.map((r, i) => (
                                            <div key={i} className="flex justify-between items-center p-5 border border-slate-100 rounded-2xl bg-white shadow-sm hover:shadow-md transition-shadow">
                                                <div className="flex items-center gap-4">
                                                    <div className="text-red-500"><Icons.FileText /></div>
                                                    <div>
                                                        <p className="font-bold text-slate-800 text-sm truncate max-w-[150px]">{r.name}</p>
                                                        {r.isPrimary && <span className="text-[10px] bg-green-100 text-green-700 px-2 py-0.5 rounded-md font-black uppercase tracking-widest">Primary</span>}
                                                    </div>
                                                </div>
                                                <a href={r.url} target="_blank" rel="noreferrer" className="bg-slate-100 text-slate-600 px-4 py-2 rounded-xl text-xs font-bold hover:bg-slate-200 transition-colors">View PDF</a>
                                            </div>
                                        ))}
                                    </div>
                                </Section>
                            )}

                            {/* PREFERENCES */}
                            {activeTab === "preferences" && (
                                <Section title="Job Preferences" description="Tell us about your next move.">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                        <Input label="Expected CTC (Annual)" value={profile.preferences.expectedCTC} onChange={(e) => setProfile({ ...profile, preferences: { ...profile.preferences, expectedCTC: e.target.value } })} />
                                        <Select
                                            label="Notice Period"
                                            value={profile.preferences.noticePeriod}
                                            onChange={(e) => setProfile({ ...profile, preferences: { ...profile.preferences, noticePeriod: e.target.value } })}
                                            options={["Immediate", "15 days", "1 month", "2 months", "3 months"]}
                                        />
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

export default JobSeekerProfile;

/* ---------- Refined UI Helpers ---------- */

const Section = ({ title, description, children }) => (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
        <div className="mb-10">
            <h3 className="text-3xl font-black text-slate-900 tracking-tight">{title}</h3>
            {description && <p className="text-slate-400 font-medium mt-1">{description}</p>}
        </div>
        <div className="space-y-6">
            {children}
        </div>
    </div>
);

const Input = ({ label, ...props }) => (
    <div className="w-full">
        <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-3 px-1">
            {label}
        </label>
        <input
            {...props}
            className="w-full h-14 rounded-2xl border border-slate-200 px-5 focus:ring-4 focus:ring-blue-50 focus:border-blue-500 outline-none transition-all text-slate-700 font-medium placeholder:text-slate-300"
        />
    </div>
);

const Textarea = ({ label, ...props }) => (
    <div className="w-full">
        <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-3 px-1">
            {label}
        </label>
        <textarea
            {...props}
            rows={4}
            className="w-full rounded-2xl border border-slate-200 px-5 py-4 focus:ring-4 focus:ring-blue-50 focus:border-blue-500 outline-none transition-all text-slate-700 font-medium placeholder:text-slate-300"
        />
    </div>
);

const Select = ({ label, options, ...props }) => (
    <div className="w-full">
        <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-3 px-1">
            {label}
        </label>
        <select
            {...props}
            className="w-full h-14 rounded-2xl border border-slate-200 px-5 focus:ring-4 focus:ring-blue-50 focus:border-blue-500 outline-none transition-all bg-white text-slate-700 font-medium"
        >
            <option value="">Select Option</option>
            {options.map((opt) => (
                <option key={opt} value={opt}>{opt}</option>
            ))}
        </select>
    </div>
);