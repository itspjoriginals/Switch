import React, { useState, useContext } from "react";
import { Context } from "../../main";
import { useNavigate } from "react-router-dom";
import {
  FaBuilding, FaSuitcase, FaUsers, FaUserPlus,
  FaMapMarkerAlt, FaSearch, FaDollarSign, FaPlusCircle, FaBriefcase
} from "react-icons/fa";

const HeroSection = () => {
  const { user, isAuthorized } = useContext(Context);
  const navigateTo = useNavigate();

  // Search States
  const [searchData, setSearchData] = useState({
    location: "",
    keyword: "",
  });

  const handleSearch = () => {
    // Navigate to jobs page with query params
    const query = new URLSearchParams();
    if (searchData.location) query.append("location", searchData.location);
    if (searchData.keyword) query.append("search", searchData.keyword);

    navigateTo(`/job/all-jobs?${query.toString()}`);
  };

  const popularSearches = [
    "Delhi", "Banglore", "Mumbai", "Kolkata", "Hyderabad",
  ];

  const handleTagClick = (tag) => {
    navigateTo(`/job/all-jobs?location=${tag}`);
  };

  // --- EMPLOYER VIEW ---
  if (isAuthorized && user?.role === "Employer") {
    return (
      <section className="bg-[#FDFDFD] pt-20 pb-16">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <div className="space-y-4 mb-12">
            <h1 className="text-4xl md:text-6xl font-black text-slate-900 tracking-tight italic">
              Welcome back, <span className="text-blue-600">Employer.</span>
            </h1>
            <p className="text-slate-400 text-lg md:text-xl font-medium max-w-2xl mx-auto">
              Manage your company's growth. Post new opportunities or track your current talent pipeline.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto mb-16">
            <button
              onClick={() => navigateTo("/job/post")}
              className="group p-10 bg-black rounded-[2.5rem] text-left hover:scale-[1.02] transition-all shadow-2xl"
            >
              <FaPlusCircle className="text-blue-500 text-4xl mb-6" />
              <h3 className="text-white text-2xl font-black italic mb-2">Post a New Job</h3>
              <p className="text-slate-400 font-medium text-sm">Create a listing and start reaching thousands of qualified candidates today.</p>
            </button>

            <button
              onClick={() => navigateTo("/job/me")}
              className="group p-10 bg-white border border-slate-100 rounded-[2.5rem] text-left hover:scale-[1.02] transition-all shadow-xl"
            >
              <FaBriefcase className="text-blue-600 text-4xl mb-6" />
              <h3 className="text-slate-900 text-2xl font-black italic mb-2">Manage Postings</h3>
              <p className="text-slate-400 font-medium text-sm">Check application status, edit your current job listings, or close expired roles.</p>
            </button>
          </div>
          <StatsGrid />
        </div>
      </section>
    );
  }

  // --- JOB SEEKER / GUEST VIEW ---
  return (
    <section className="bg-[#FDFDFD] pt-20 pb-16 font-sans">
      <div className="max-w-7xl mx-auto px-4">
        <div className="text-center space-y-4 mb-12">
          <h1 className="text-4xl md:text-6xl font-black text-slate-900 tracking-tight">
            Find jobs and plan your <span className="italic">next future</span> with us!
          </h1>
          <p className="text-slate-400 text-lg md:text-xl font-medium max-w-3xl mx-auto">
            Start job search at India’s No.1 Jobs site. Browse latest jobs and find your dream career.
          </p>
        </div>

        {/* Search Bar */}
        <div className="max-w-4xl mx-auto mb-8">
          <div className="bg-white p-3 rounded-[2rem] shadow-[0_20px_50px_rgba(0,0,0,0.04)] border border-slate-100 flex flex-col md:flex-row items-center gap-2">
            <div className="flex-1 flex items-center px-6 gap-3 w-full border-b md:border-b-0 md:border-r border-slate-100 py-3 md:py-0">
              <FaMapMarkerAlt className="text-slate-300" />
              <input
                type="text"
                placeholder="Location"
                className="w-full bg-transparent outline-none font-bold text-slate-700"
                value={searchData.location}
                onChange={(e) => setSearchData({ ...searchData, location: e.target.value })}
              />
            </div>
            <div className="flex-[1.5] flex items-center px-6 gap-3 w-full py-3 md:py-0">
              <FaSearch className="text-slate-300 text-sm" />
              <input
                type="text"
                placeholder="Job title, keywords..."
                className="w-full bg-transparent outline-none font-bold text-slate-700"
                value={searchData.keyword}
                onChange={(e) => setSearchData({ ...searchData, keyword: e.target.value })}
              />
            </div>
            <button
              onClick={handleSearch}
              className="w-full md:w-auto px-10 py-5 bg-[#3B82F6] text-white font-black rounded-2xl hover:bg-blue-600 transition-all shadow-[0_10px_20px_rgba(59,130,246,0.3)] uppercase tracking-widest text-sm"
            >
              Search Jobs
            </button>
          </div>
        </div>

        {/* Tags */}
        <div className="flex flex-wrap justify-center gap-3 mb-24">
          {popularSearches.map((tag, index) => (
            <button
              key={index}
              onClick={() => handleTagClick(tag)}
              className="px-6 py-2.5 bg-white border border-slate-100 rounded-full text-sm font-bold text-slate-400 hover:border-blue-400 hover:text-blue-600 transition-all shadow-sm"
            >
              Jobs in {tag}
            </button>
          ))}
        </div>
        <StatsGrid />
      </div>
    </section>
  );
};

const StatsGrid = () => {
  const stats = [
    { id: 1, title: "1,23,441", subTitle: "Live Jobs", icon: <FaSuitcase /> },
    { id: 2, title: "91,220", subTitle: "Companies", icon: <FaBuilding /> },
    { id: 3, title: "2,34,200", subTitle: "Job Seekers", icon: <FaUsers /> },
    { id: 4, title: "1,03,761", subTitle: "Employers", icon: <FaUserPlus /> },
  ];
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
      {stats.map((s) => (
        <div key={s.id} className="flex items-center gap-4 p-8 rounded-[2rem] bg-white border border-slate-50 shadow-sm">
          <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center text-xl">{s.icon}</div>
          <div className="text-left">
            <p className="text-xl font-black text-slate-900">{s.title}</p>
            <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">{s.subTitle}</p>
          </div>
        </div>
      ))}
    </div>
  );
};

export default HeroSection;