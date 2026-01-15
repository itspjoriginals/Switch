import React, { useContext } from "react";
import { Context } from "../../main";
import { Navigate } from "react-router-dom";
import JobSeekerProfile from "./JobSeekerProfile";
import EmployerProfile from "./EmployerProfile";

const ProfileRouter = () => {
    const { user, isAuthorized } = useContext(Context);

    // 🔒 Not logged in → redirect
    if (!isAuthorized) {
        return <Navigate to="/login" replace />;
    }

    // ⏳ Authorized but user not loaded yet
    if (!user) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <p className="text-gray-500">Loading profile…</p>
            </div>
        );
    }

    // 🎯 Route by role
    if (user.role === "Employer") {
        return <EmployerProfile />;
    }

    if (user.role === "Job Seeker") {
        return <JobSeekerProfile />;
    }

    // 🧯 Fallback (should never happen)
    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
            <p className="text-gray-500">Invalid user role</p>
        </div>
    );
};

export default ProfileRouter;
