import React from "react";
import "./App.css";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster } from "react-hot-toast";

// Layout
import Navbar from "./components/Layout/Navbar";
import Footer from "./components/Layout/Footer";

// Auth
import Login from "./components/Auth/Login";
import Register from "./components/Auth/Register";

// Home
import Home from "./components/Home/Home";

// Jobs
import Jobs from "./components/Job/Jobs";
import JobDetails from "./components/Job/JobDetails";
import PostJob from "./components/Job/PostJob";
import MyJobs from "./components/Job/MyJobs";

// Applications
import Application from "./components/Application/Application";
import MyApplications from "./components/Application/MyApplications";

// Profile
import ProfileRouter from "./components/Profile/ProfileRouter";

// Not Found
import NotFound from "./components/NotFound/NotFound";

const App = () => {
  return (
    <BrowserRouter>
      <Navbar />
      <Routes>
        {/* Auth Routes */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Home */}
        <Route path="/" element={<Home />} />

        {/* Job Routes */}
        <Route path="/job/all-jobs" element={<Jobs />} />
        <Route path="/job/:id" element={<JobDetails />} />
        <Route path="/job/post" element={<PostJob />} />
        <Route path="/job/me" element={<MyJobs />} />

        {/* Application Routes */}
        <Route path="/application/:id" element={<Application />} />
        <Route path="/applications/me" element={<MyApplications />} />

        {/* Profile Route - Routes to appropriate profile based on role */}
        <Route path="/profile" element={<ProfileRouter />} />

        {/* 404 */}
        <Route path="*" element={<NotFound />} />
      </Routes>
      <Footer />
      <Toaster position="top-right" />
    </BrowserRouter>
  );
};

export default App;