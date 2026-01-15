import React, { useContext } from 'react';
import { Context } from '../../main';
import { useNavigate } from 'react-router-dom';
import JobSeekerProfile from './JobSeekerProfile';
import EmployerProfile from './EmployerProfile';

const ProfileRouter = () => {
    const { user, isAuthorized } = useContext(Context);
    const navigateTo = useNavigate();

    if (!isAuthorized) {
        navigateTo('/login');
        return null;
    }

    // Route to appropriate profile based on role
    if (user.role === 'Employer') {
        return <EmployerProfile />;
    } else if (user.role === 'Job Seeker') {
        return <JobSeekerProfile />;
    }

    return (
        <div className="min-h-screen flex items-center justify-center">
            <div className="text-xl text-gray-600">Loading profile...</div>
        </div>
    );
};

export default ProfileRouter;