import {
    doc,
    getDoc,
    setDoc,
    updateDoc,
    serverTimestamp
} from 'firebase/firestore';
import { db } from '../firebase';

// Get user profile
export const getUserProfile = async (userId) => {
    try {
        const profileRef = doc(db, 'profiles', userId);
        const profileDoc = await getDoc(profileRef);

        if (profileDoc.exists()) {
            return {
                success: true,
                profile: profileDoc.data()
            };
        }

        return {
            success: true,
            profile: null
        };
    } catch (error) {
        console.error('Get profile error:', error);
        throw new Error('Failed to fetch profile.');
    }
};

// Create or update profile
export const saveUserProfile = async (userId, profileData) => {
    try {
        const profileRef = doc(db, 'profiles', userId);
        const profileDoc = await getDoc(profileRef);

        const data = {
            ...profileData,
            userId,
            updatedAt: serverTimestamp()
        };

        if (profileDoc.exists()) {
            await updateDoc(profileRef, data);
        } else {
            await setDoc(profileRef, {
                ...data,
                createdAt: serverTimestamp()
            });
        }

        return {
            success: true,
            message: 'Profile saved successfully!'
        };
    } catch (error) {
        console.error('Save profile error:', error);
        throw new Error('Failed to save profile.');
    }
};

// Job Seeker Profile Structure
export const createJobSeekerProfile = (data) => ({
    // Basic Info
    fullName: data.fullName || '',
    email: data.email || '',
    phone: data.phone || '',
    location: data.location || '',

    // Professional Summary
    summary: data.summary || '',

    // Skills
    skills: data.skills || [], // Array of strings

    // Experience
    experience: data.experience || [], // Array of objects
    /* Experience Object Structure:
      {
        company: '',
        position: '',
        startDate: '',
        endDate: '',
        current: false,
        description: ''
      }
    */

    // Education
    education: data.education || [], // Array of objects
    /* Education Object Structure:
      {
        institution: '',
        degree: '',
        field: '',
        startYear: '',
        endYear: '',
        current: false
      }
    */

    // Portfolio Links
    portfolio: {
        github: data.portfolio?.github || '',
        linkedin: data.portfolio?.linkedin || '',
        behance: data.portfolio?.behance || '',
        portfolio: data.portfolio?.portfolio || '',
        other: data.portfolio?.other || ''
    },

    // Resume Versions
    resumes: data.resumes || [], // Array of resume objects
    /* Resume Object Structure:
      {
        name: 'Software Engineer Resume',
        url: 'base64 or URL',
        type: 'application/pdf',
        uploadedAt: Date,
        isPrimary: true
      }
    */

    // Job Preferences
    preferences: {
        jobTypes: data.preferences?.jobTypes || [], // ['Full-time', 'Remote', etc.]
        expectedCTC: data.preferences?.expectedCTC || '',
        noticePeriod: data.preferences?.noticePeriod || '',
        preferredLocations: data.preferences?.preferredLocations || [],
        industries: data.preferences?.industries || []
    },

    // Wishlist
    wishlist: data.wishlist || [], // Array of job IDs

    // Saved Searches
    savedSearches: data.savedSearches || []
    /* Saved Search Structure:
      {
        name: 'Frontend Jobs in Bangalore',
        filters: {
          keyword: 'react',
          location: 'bangalore',
          ...
        },
        emailAlerts: true
      }
    */
});

// Employer Profile Structure
export const createEmployerProfile = (data) => ({
    // Company Basic Info
    companyName: data.companyName || '',
    companyWebsite: data.companyWebsite || '',
    companyEmail: data.companyEmail || '',
    companyPhone: data.companyPhone || '',

    // Company Details
    about: data.about || '',
    culture: data.culture || '',
    founded: data.founded || '',
    size: data.size || '', // '1-10', '11-50', '51-200', etc.
    industry: data.industry || '',

    // Locations
    locations: data.locations || [], // Array of location strings

    // Perks & Benefits
    perks: data.perks || [], // Array of perk strings

    // Social Links
    social: {
        linkedin: data.social?.linkedin || '',
        twitter: data.social?.twitter || '',
        facebook: data.social?.facebook || '',
        instagram: data.social?.instagram || ''
    },

    // Company Logo
    logo: data.logo || '',

    // Company Cover Image
    coverImage: data.coverImage || '',

    // Job Templates
    jobTemplates: data.jobTemplates || []
    /* Job Template Structure:
      {
        name: 'Software Engineer Template',
        category: 'Software Development',
        description: '...',
        requirements: '...'
      }
    */
});

// Add job to wishlist
export const addToWishlist = async (userId, jobId) => {
    try {
        const profileRef = doc(db, 'profiles', userId);
        const profileDoc = await getDoc(profileRef);

        if (!profileDoc.exists()) {
            throw new Error('Profile not found');
        }

        const wishlist = profileDoc.data().wishlist || [];

        if (wishlist.includes(jobId)) {
            throw new Error('Job already in wishlist');
        }

        await updateDoc(profileRef, {
            wishlist: [...wishlist, jobId],
            updatedAt: serverTimestamp()
        });

        return {
            success: true,
            message: 'Added to wishlist!'
        };
    } catch (error) {
        console.error('Add to wishlist error:', error);
        throw new Error(error.message || 'Failed to add to wishlist.');
    }
};

// Remove from wishlist
export const removeFromWishlist = async (userId, jobId) => {
    try {
        const profileRef = doc(db, 'profiles', userId);
        const profileDoc = await getDoc(profileRef);

        if (!profileDoc.exists()) {
            throw new Error('Profile not found');
        }

        const wishlist = profileDoc.data().wishlist || [];
        const updatedWishlist = wishlist.filter(id => id !== jobId);

        await updateDoc(profileRef, {
            wishlist: updatedWishlist,
            updatedAt: serverTimestamp()
        });

        return {
            success: true,
            message: 'Removed from wishlist!'
        };
    } catch (error) {
        console.error('Remove from wishlist error:', error);
        throw new Error('Failed to remove from wishlist.');
    }
};

// Save search with alerts
export const saveSearch = async (userId, searchData) => {
    try {
        const profileRef = doc(db, 'profiles', userId);
        const profileDoc = await getDoc(profileRef);

        if (!profileDoc.exists()) {
            throw new Error('Profile not found');
        }

        const savedSearches = profileDoc.data().savedSearches || [];

        await updateDoc(profileRef, {
            savedSearches: [...savedSearches, {
                ...searchData,
                id: Date.now().toString(),
                createdAt: new Date()
            }],
            updatedAt: serverTimestamp()
        });

        return {
            success: true,
            message: 'Search saved successfully!'
        };
    } catch (error) {
        console.error('Save search error:', error);
        throw new Error('Failed to save search.');
    }
};

export default {
    getUserProfile,
    saveUserProfile,
    createJobSeekerProfile,
    createEmployerProfile,
    addToWishlist,
    removeFromWishlist,
    saveSearch
};