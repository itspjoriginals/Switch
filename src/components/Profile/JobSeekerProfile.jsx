import React, { useState, useEffect, useContext } from 'react';
import { Context } from '../../main';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { getUserProfile, saveUserProfile } from '../../services/profileService';
import { uploadResume } from '../../services/applicationService';

const JobSeekerProfile = () => {
    const { user, isAuthorized } = useContext(Context);
    const navigateTo = useNavigate();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [activeTab, setActiveTab] = useState('basic');

    // Profile State
    const [profile, setProfile] = useState({
        fullName: '',
        email: '',
        phone: '',
        location: '',
        summary: '',
        skills: [],
        experience: [],
        education: [],
        portfolio: {
            github: '',
            linkedin: '',
            behance: '',
            portfolio: '',
            other: ''
        },
        resumes: [],
        preferences: {
            jobTypes: [],
            expectedCTC: '',
            noticePeriod: '',
            preferredLocations: [],
            industries: []
        }
    });

    // Form State
    const [newSkill, setNewSkill] = useState('');
    const [newExperience, setNewExperience] = useState({
        company: '',
        position: '',
        startDate: '',
        endDate: '',
        current: false,
        description: ''
    });
    const [newEducation, setNewEducation] = useState({
        institution: '',
        degree: '',
        field: '',
        startYear: '',
        endYear: '',
        current: false
    });

    useEffect(() => {
        if (!isAuthorized || !user || user.role !== 'Job Seeker') {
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
                // Initialize with user data
                setProfile({
                    ...profile,
                    fullName: user.name || '',
                    email: user.email || '',
                    phone: user.phone || ''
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
            toast.success('Profile saved successfully!');
        } catch (error) {
            toast.error(error.message);
        } finally {
            setSaving(false);
        }
    };

    const handleAddSkill = () => {
        if (newSkill.trim()) {
            setProfile({
                ...profile,
                skills: [...profile.skills, newSkill.trim()]
            });
            setNewSkill('');
        }
    };

    const handleRemoveSkill = (index) => {
        setProfile({
            ...profile,
            skills: profile.skills.filter((_, i) => i !== index)
        });
    };

    const handleAddExperience = () => {
        if (newExperience.company && newExperience.position) {
            setProfile({
                ...profile,
                experience: [...profile.experience, { ...newExperience }]
            });
            setNewExperience({
                company: '',
                position: '',
                startDate: '',
                endDate: '',
                current: false,
                description: ''
            });
        } else {
            toast.error('Please fill company and position');
        }
    };

    const handleRemoveExperience = (index) => {
        setProfile({
            ...profile,
            experience: profile.experience.filter((_, i) => i !== index)
        });
    };

    const handleAddEducation = () => {
        if (newEducation.institution && newEducation.degree) {
            setProfile({
                ...profile,
                education: [...profile.education, { ...newEducation }]
            });
            setNewEducation({
                institution: '',
                degree: '',
                field: '',
                startYear: '',
                endYear: '',
                current: false
            });
        } else {
            toast.error('Please fill institution and degree');
        }
    };

    const handleRemoveEducation = (index) => {
        setProfile({
            ...profile,
            education: profile.education.filter((_, i) => i !== index)
        });
    };

    const handleUploadResume = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        try {
            toast.loading('Uploading resume...');
            const resumeData = await uploadResume(file, user.uid);

            const newResume = {
                name: file.name,
                url: resumeData.url,
                type: file.type,
                uploadedAt: new Date(),
                isPrimary: profile.resumes.length === 0
            };

            setProfile({
                ...profile,
                resumes: [...profile.resumes, newResume]
            });

            toast.dismiss();
            toast.success('Resume uploaded!');
        } catch (error) {
            toast.dismiss();
            toast.error(error.message);
        }
    };

    const handleSetPrimaryResume = (index) => {
        const updatedResumes = profile.resumes.map((resume, i) => ({
            ...resume,
            isPrimary: i === index
        }));
        setProfile({ ...profile, resumes: updatedResumes });
    };

    const handleRemoveResume = (index) => {
        setProfile({
            ...profile,
            resumes: profile.resumes.filter((_, i) => i !== index)
        });
    };

    if (loading) {
        return <div className="page" style={{ padding: '50px', textAlign: 'center' }}>Loading profile...</div>;
    }

    const tabStyle = (tab) => ({
        padding: '10px 20px',
        cursor: 'pointer',
        borderBottom: activeTab === tab ? '3px solid #2557a7' : '3px solid transparent',
        fontWeight: activeTab === tab ? 'bold' : 'normal',
        color: activeTab === tab ? '#2557a7' : '#666'
    });

    const inputStyle = {
        width: '100%',
        padding: '10px',
        marginBottom: '15px',
        border: '1px solid #ddd',
        borderRadius: '4px',
        fontSize: '14px'
    };

    const buttonStyle = {
        padding: '10px 20px',
        backgroundColor: '#2557a7',
        color: 'white',
        border: 'none',
        borderRadius: '4px',
        cursor: 'pointer',
        fontSize: '14px'
    };

    return (
        <div className="page" style={{ padding: '30px', maxWidth: '1000px', margin: '0 auto' }}>
            <h1>My Profile</h1>

            {/* Tabs */}
            <div style={{ display: 'flex', borderBottom: '1px solid #ddd', marginBottom: '30px' }}>
                <div style={tabStyle('basic')} onClick={() => setActiveTab('basic')}>Basic Info</div>
                <div style={tabStyle('skills')} onClick={() => setActiveTab('skills')}>Skills</div>
                <div style={tabStyle('experience')} onClick={() => setActiveTab('experience')}>Experience</div>
                <div style={tabStyle('education')} onClick={() => setActiveTab('education')}>Education</div>
                <div style={tabStyle('portfolio')} onClick={() => setActiveTab('portfolio')}>Portfolio</div>
                <div style={tabStyle('resumes')} onClick={() => setActiveTab('resumes')}>Resumes</div>
                <div style={tabStyle('preferences')} onClick={() => setActiveTab('preferences')}>Preferences</div>
            </div>

            {/* Basic Info Tab */}
            {activeTab === 'basic' && (
                <div>
                    <h3>Basic Information</h3>
                    <input
                        style={inputStyle}
                        type="text"
                        placeholder="Full Name"
                        value={profile.fullName}
                        onChange={(e) => setProfile({ ...profile, fullName: e.target.value })}
                    />
                    <input
                        style={inputStyle}
                        type="email"
                        placeholder="Email"
                        value={profile.email}
                        onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                    />
                    <input
                        style={inputStyle}
                        type="tel"
                        placeholder="Phone"
                        value={profile.phone}
                        onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                    />
                    <input
                        style={inputStyle}
                        type="text"
                        placeholder="Location (e.g., Bangalore, India)"
                        value={profile.location}
                        onChange={(e) => setProfile({ ...profile, location: e.target.value })}
                    />
                    <textarea
                        style={{ ...inputStyle, minHeight: '100px' }}
                        placeholder="Professional Summary"
                        value={profile.summary}
                        onChange={(e) => setProfile({ ...profile, summary: e.target.value })}
                    />
                </div>
            )}

            {/* Skills Tab */}
            {activeTab === 'skills' && (
                <div>
                    <h3>Skills</h3>
                    <div style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
                        <input
                            style={{ ...inputStyle, marginBottom: 0, flex: 1 }}
                            type="text"
                            placeholder="Add a skill (e.g., React, Python, Design)"
                            value={newSkill}
                            onChange={(e) => setNewSkill(e.target.value)}
                            onKeyPress={(e) => e.key === 'Enter' && handleAddSkill()}
                        />
                        <button style={buttonStyle} onClick={handleAddSkill}>Add</button>
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                        {profile.skills.map((skill, index) => (
                            <div key={index} style={{
                                padding: '8px 12px',
                                backgroundColor: '#e3f2fd',
                                borderRadius: '20px',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '8px'
                            }}>
                                <span>{skill}</span>
                                <button
                                    onClick={() => handleRemoveSkill(index)}
                                    style={{
                                        background: 'none',
                                        border: 'none',
                                        color: '#f44336',
                                        cursor: 'pointer',
                                        fontSize: '16px'
                                    }}
                                >
                                    ×
                                </button>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Experience Tab */}
            {activeTab === 'experience' && (
                <div>
                    <h3>Work Experience</h3>
                    <div style={{ backgroundColor: '#f5f5f5', padding: '20px', borderRadius: '8px', marginBottom: '20px' }}>
                        <h4>Add New Experience</h4>
                        <input
                            style={inputStyle}
                            type="text"
                            placeholder="Company Name"
                            value={newExperience.company}
                            onChange={(e) => setNewExperience({ ...newExperience, company: e.target.value })}
                        />
                        <input
                            style={inputStyle}
                            type="text"
                            placeholder="Position/Title"
                            value={newExperience.position}
                            onChange={(e) => setNewExperience({ ...newExperience, position: e.target.value })}
                        />
                        <div style={{ display: 'flex', gap: '10px' }}>
                            <input
                                style={{ ...inputStyle, flex: 1 }}
                                type="month"
                                placeholder="Start Date"
                                value={newExperience.startDate}
                                onChange={(e) => setNewExperience({ ...newExperience, startDate: e.target.value })}
                            />
                            {!newExperience.current && (
                                <input
                                    style={{ ...inputStyle, flex: 1 }}
                                    type="month"
                                    placeholder="End Date"
                                    value={newExperience.endDate}
                                    onChange={(e) => setNewExperience({ ...newExperience, endDate: e.target.value })}
                                />
                            )}
                        </div>
                        <label style={{ display: 'block', marginBottom: '15px' }}>
                            <input
                                type="checkbox"
                                checked={newExperience.current}
                                onChange={(e) => setNewExperience({ ...newExperience, current: e.target.checked })}
                            />
                            {' '}Currently working here
                        </label>
                        <textarea
                            style={{ ...inputStyle, minHeight: '80px' }}
                            placeholder="Description (responsibilities, achievements)"
                            value={newExperience.description}
                            onChange={(e) => setNewExperience({ ...newExperience, description: e.target.value })}
                        />
                        <button style={buttonStyle} onClick={handleAddExperience}>Add Experience</button>
                    </div>

                    {/* Experience List */}
                    {profile.experience.map((exp, index) => (
                        <div key={index} style={{
                            border: '1px solid #ddd',
                            padding: '15px',
                            borderRadius: '8px',
                            marginBottom: '15px'
                        }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                                <div>
                                    <h4 style={{ margin: '0 0 5px 0' }}>{exp.position}</h4>
                                    <p style={{ margin: '0 0 5px 0', color: '#666' }}>{exp.company}</p>
                                    <p style={{ margin: '0 0 10px 0', fontSize: '14px', color: '#999' }}>
                                        {exp.startDate} - {exp.current ? 'Present' : exp.endDate}
                                    </p>
                                    <p style={{ margin: 0, fontSize: '14px' }}>{exp.description}</p>
                                </div>
                                <button
                                    onClick={() => handleRemoveExperience(index)}
                                    style={{
                                        background: 'none',
                                        border: 'none',
                                        color: '#f44336',
                                        cursor: 'pointer',
                                        fontSize: '20px'
                                    }}
                                >
                                    ×
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Education Tab - Similar to Experience */}
            {activeTab === 'education' && (
                <div>
                    <h3>Education</h3>
                    {/* Add similar structure as Experience */}
                    <p style={{ color: '#666' }}>Education section - Similar implementation as Experience</p>
                </div>
            )}

            {/* Portfolio Tab */}
            {activeTab === 'portfolio' && (
                <div>
                    <h3>Portfolio & Social Links</h3>
                    <input
                        style={inputStyle}
                        type="url"
                        placeholder="GitHub URL"
                        value={profile.portfolio.github}
                        onChange={(e) => setProfile({
                            ...profile,
                            portfolio: { ...profile.portfolio, github: e.target.value }
                        })}
                    />
                    <input
                        style={inputStyle}
                        type="url"
                        placeholder="LinkedIn URL"
                        value={profile.portfolio.linkedin}
                        onChange={(e) => setProfile({
                            ...profile,
                            portfolio: { ...profile.portfolio, linkedin: e.target.value }
                        })}
                    />
                    <input
                        style={inputStyle}
                        type="url"
                        placeholder="Behance/Dribbble URL"
                        value={profile.portfolio.behance}
                        onChange={(e) => setProfile({
                            ...profile,
                            portfolio: { ...profile.portfolio, behance: e.target.value }
                        })}
                    />
                    <input
                        style={inputStyle}
                        type="url"
                        placeholder="Portfolio Website"
                        value={profile.portfolio.portfolio}
                        onChange={(e) => setProfile({
                            ...profile,
                            portfolio: { ...profile.portfolio, portfolio: e.target.value }
                        })}
                    />
                    <input
                        style={inputStyle}
                        type="url"
                        placeholder="Other Link"
                        value={profile.portfolio.other}
                        onChange={(e) => setProfile({
                            ...profile,
                            portfolio: { ...profile.portfolio, other: e.target.value }
                        })}
                    />
                </div>
            )}

            {/* Resumes Tab */}
            {activeTab === 'resumes' && (
                <div>
                    <h3>Resume Versions</h3>
                    <p style={{ color: '#666', marginBottom: '20px' }}>
                        Upload multiple resume versions for different roles
                    </p>
                    <input
                        type="file"
                        accept=".pdf"
                        onChange={handleUploadResume}
                        style={{ marginBottom: '20px' }}
                    />

                    {profile.resumes.map((resume, index) => (
                        <div key={index} style={{
                            border: '1px solid #ddd',
                            padding: '15px',
                            borderRadius: '8px',
                            marginBottom: '15px',
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center'
                        }}>
                            <div>
                                <p style={{ margin: 0, fontWeight: 'bold' }}>{resume.name}</p>
                                <p style={{ margin: '5px 0', fontSize: '12px', color: '#666' }}>
                                    Uploaded: {new Date(resume.uploadedAt).toLocaleDateString()}
                                </p>
                                {resume.isPrimary && (
                                    <span style={{
                                        padding: '4px 8px',
                                        backgroundColor: '#4caf50',
                                        color: 'white',
                                        borderRadius: '4px',
                                        fontSize: '12px'
                                    }}>
                                        Primary
                                    </span>
                                )}
                            </div>
                            <div style={{ display: 'flex', gap: '10px' }}>
                                {!resume.isPrimary && (
                                    <button
                                        onClick={() => handleSetPrimaryResume(index)}
                                        style={{ ...buttonStyle, backgroundColor: '#4caf50' }}
                                    >
                                        Set as Primary
                                    </button>
                                )}
                                <button
                                    onClick={() => handleRemoveResume(index)}
                                    style={{ ...buttonStyle, backgroundColor: '#f44336' }}
                                >
                                    Remove
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Preferences Tab */}
            {activeTab === 'preferences' && (
                <div>
                    <h3>Job Preferences</h3>
                    <p style={{ color: '#666', marginBottom: '20px' }}>
                        Help employers find you better
                    </p>
                    <label style={{ display: 'block', marginBottom: '10px', fontWeight: 'bold' }}>
                        Expected CTC (Annual)
                    </label>
                    <input
                        style={inputStyle}
                        type="text"
                        placeholder="e.g., 10-15 LPA"
                        value={profile.preferences.expectedCTC}
                        onChange={(e) => setProfile({
                            ...profile,
                            preferences: { ...profile.preferences, expectedCTC: e.target.value }
                        })}
                    />

                    <label style={{ display: 'block', marginBottom: '10px', fontWeight: 'bold' }}>
                        Notice Period
                    </label>
                    <select
                        style={inputStyle}
                        value={profile.preferences.noticePeriod}
                        onChange={(e) => setProfile({
                            ...profile,
                            preferences: { ...profile.preferences, noticePeriod: e.target.value }
                        })}
                    >
                        <option value="">Select notice period</option>
                        <option value="Immediate">Immediate</option>
                        <option value="15 days">15 days</option>
                        <option value="1 month">1 month</option>
                        <option value="2 months">2 months</option>
                        <option value="3 months">3 months</option>
                    </select>
                </div>
            )}

            {/* Save Button */}
            <div style={{ marginTop: '30px', textAlign: 'right' }}>
                <button
                    style={{
                        ...buttonStyle,
                        padding: '12px 30px',
                        fontSize: '16px',
                        opacity: saving ? 0.7 : 1
                    }}
                    onClick={handleSaveProfile}
                    disabled={saving}
                >
                    {saving ? 'Saving...' : 'Save Profile'}
                </button>
            </div>
        </div>
    );
};

export default JobSeekerProfile;