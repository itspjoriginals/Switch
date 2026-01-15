import React, { useContext, useEffect, useState, useMemo } from "react";
import toast from "react-hot-toast";
import { FaCheck, FaRegClock, FaSearch, FaFilter, FaEdit, FaTrash, FaChevronLeft } from "react-icons/fa";
import { RxCross2 } from "react-icons/rx";
import { Context } from "../../main";
import { useNavigate } from "react-router-dom";
import { subscribeToMyJobs, updateJob, deleteJob } from "../../services/jobService";
import JOB_CATEGORIES from "../../constants/jobCategories";

const MyJobs = () => {
  const [myJobs, setMyJobs] = useState([]);
  const [editingMode, setEditingMode] = useState(null);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterCategory, setFilterCategory] = useState("All");

  const { isAuthorized, user } = useContext(Context);
  const navigateTo = useNavigate();

  useEffect(() => {
    if (!isAuthorized || !user || user.role !== "Employer") {
      navigateTo("/");
      return;
    }
    const unsubscribe = subscribeToMyJobs(user.uid, (jobs) => setMyJobs(jobs));
    return () => unsubscribe();
  }, [isAuthorized, user, navigateTo]);

  // Filtering Logic
  const filteredJobs = useMemo(() => {
    return myJobs.filter(job => {
      const matchesSearch = job.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        job._id.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = filterCategory === "All" || job.category === filterCategory;
      return matchesSearch && matchesCategory;
    });
  }, [myJobs, searchQuery, filterCategory]);

  const handleUpdateJob = async (jobId) => {
    const updatedJob = myJobs.find((job) => job._id === jobId);
    setLoading(true);
    try {
      await updateJob(jobId, updatedJob, user.uid);
      toast.success("Job updated successfully!");
      setEditingMode(null);
    } catch (error) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteJob = async (jobId) => {
    if (!window.confirm("Are you sure you want to delete this job?")) return;
    setLoading(true);
    try {
      await deleteJob(jobId, user.uid);
      toast.success("Job deleted successfully!");
    } catch (error) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (jobId, field, value) => {
    setMyJobs((prev) => prev.map((job) => job._id === jobId ? { ...job, [field]: value } : job));
  };

  // 1. LIST VIEW COMPONENT
  const JobCard = ({ job }) => (
    <div className="bg-white rounded-[2rem] p-6 shadow-[0_20px_50px_rgba(0,0,0,0.03)] border border-slate-50 flex flex-col md:flex-row justify-between items-center gap-6 transition-all hover:shadow-xl hover:scale-[1.01]">
      <div className="flex-1 w-full">
        <div className="flex items-center gap-3 mb-2">
          <span className="text-[10px] font-black uppercase tracking-widest text-blue-600 bg-blue-50 px-3 py-1 rounded-full">ID: {job._id.slice(-6)}</span>
          <span className={`text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full ${job.expired ? 'bg-red-50 text-red-500' : 'bg-green-50 text-green-500'}`}>
            {job.expired ? 'Expired' : 'Active'}
          </span>
        </div>
        <h3 className="text-xl font-black text-slate-900 mb-1">{job.title}</h3>
        <div className="flex flex-wrap gap-4 text-slate-400 text-sm font-medium">
          <span className="flex items-center gap-1"><FaRegClock /> Posted on: {new Date(job.jobPostedOn).toLocaleDateString()}</span>
          <span className="bg-slate-100 text-slate-600 px-2 py-0.5 rounded text-xs">{job.category}</span>
        </div>
      </div>
      <div className="flex gap-3 w-full md:w-auto">
        <button
          onClick={() => setEditingMode(job._id)}
          className="flex-1 md:flex-none flex items-center justify-center gap-2 bg-slate-900 text-white px-6 py-3 rounded-xl font-bold hover:bg-slate-800 transition-all"
        >
          <FaEdit size={14} /> Edit
        </button>
        <button
          onClick={() => handleDeleteJob(job._id)}
          className="flex-1 md:flex-none flex items-center justify-center bg-red-50 text-red-500 p-4 rounded-xl hover:bg-red-500 hover:text-white transition-all"
        >
          <FaTrash />
        </button>
      </div>
    </div>
  );

  return (
    <section className="bg-[#FDFDFD] min-h-screen pb-20">
      <div className="max-w-6xl mx-auto px-4 pt-10 md:pt-20">

        {/* Header Section */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 mb-12">
          <div className="space-y-2">
            <h1 className="text-4xl md:text-5xl font-black text-slate-900 tracking-tight italic">My Jobs.</h1>
            <p className="text-slate-400 font-medium">You have {myJobs.length} active postings.</p>
          </div>
        </div>

        {/* Search & Filter Bar */}
        <div className="bg-white p-4 rounded-[2rem] shadow-[0_20px_50px_rgba(0,0,0,0.02)] border border-slate-50 flex flex-col md:flex-row gap-4 mb-10">
          <div className="flex-1 relative">
            <FaSearch className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-300" />
            <input
              type="text"
              placeholder="Search by job title or ID..."
              className="w-full h-14 pl-12 pr-6 rounded-2xl bg-slate-50 font-bold outline-none focus:ring-4 focus:ring-blue-50 border-2 border-transparent focus:border-blue-600 transition-all"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <div className="relative">
            <FaFilter className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-300" />
            <select
              className="h-14 pl-12 pr-10 rounded-2xl bg-slate-50 font-bold outline-none border-2 border-transparent focus:border-blue-600 appearance-none cursor-pointer"
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
            >
              <option value="All">All Categories</option>
              {JOB_CATEGORIES.map(cat => <option key={cat} value={cat}>{cat}</option>)}
            </select>
          </div>
        </div>

        {/* Content Area */}
        {editingMode ? (
          // 2. EDIT VIEW (Detailed Responsive Form)
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <button
              onClick={() => setEditingMode(null)}
              className="flex items-center gap-2 text-slate-400 font-bold mb-6 hover:text-blue-600 transition-colors"
            >
              <FaChevronLeft /> Back to List
            </button>
            <div className="bg-white rounded-[2.5rem] p-6 md:p-12 shadow-xl border border-slate-50">
              <h2 className="text-2xl font-black mb-10">Edit Job Posting</h2>

              {myJobs.filter(j => j._id === editingMode).map(job => (
                <div key={job._id} className="space-y-8">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <Input label="Job Title" value={job.title} onChange={e => handleInputChange(job._id, "title", e.target.value)} />
                    <div className="space-y-3">
                      <label className="text-[11px] font-black uppercase text-slate-400 tracking-widest ml-2">Category</label>
                      <select
                        value={job.category}
                        onChange={e => handleInputChange(job._id, "category", e.target.value)}
                        className="w-full h-16 rounded-2xl bg-slate-50 px-6 font-bold outline-none border-2 border-transparent focus:border-blue-600 transition-all"
                      >
                        {JOB_CATEGORIES.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <Input label="Country" value={job.country} onChange={e => handleInputChange(job._id, "country", e.target.value)} />
                    <Input label="City" value={job.city} onChange={e => handleInputChange(job._id, "city", e.target.value)} />
                    <div className="space-y-3">
                      <label className="text-[11px] font-black uppercase text-slate-400 tracking-widest ml-2">Status</label>
                      <select
                        value={job.expired}
                        onChange={e => handleInputChange(job._id, "expired", e.target.value === "true")}
                        className="w-full h-16 rounded-2xl bg-slate-50 px-6 font-bold outline-none border-2 border-transparent focus:border-blue-600 transition-all"
                      >
                        <option value={false}>Active</option>
                        <option value={true}>Expired</option>
                      </select>
                    </div>
                  </div>

                  <Textarea label="Job Description" value={job.description} onChange={e => handleInputChange(job._id, "description", e.target.value)} />

                  <div className="flex flex-col md:flex-row gap-4 pt-6 border-t">
                    <button
                      onClick={() => handleUpdateJob(job._id)}
                      className="flex-1 bg-black text-white h-16 rounded-2xl font-black hover:bg-slate-800 transition-all flex items-center justify-center gap-3"
                    >
                      {loading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <><FaCheck /> Save Changes</>}
                    </button>
                    <button
                      onClick={() => setEditingMode(null)}
                      className="flex-1 bg-slate-100 text-slate-600 h-16 rounded-2xl font-black hover:bg-slate-200 transition-all"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          // 3. MAIN LIST VIEW
          <div className="space-y-4">
            {filteredJobs.length > 0 ? (
              filteredJobs.map(job => <JobCard key={job._id} job={job} />)
            ) : (
              <div className="text-center py-20 bg-slate-50 rounded-[3rem] border-2 border-dashed border-slate-200">
                <p className="text-slate-400 font-bold">No jobs found matching your criteria.</p>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
};

// Reusable Inputs matching Profile UI
const Input = ({ label, ...props }) => (
  <div className="space-y-3">
    <label className="text-[11px] font-black uppercase text-slate-400 tracking-widest ml-2">{label}</label>
    <input
      {...props}
      className="w-full h-16 rounded-2xl bg-slate-50 px-6 font-bold text-slate-700 outline-none border-2 border-transparent focus:border-blue-600 focus:bg-white transition-all"
    />
  </div>
);

const Textarea = ({ label, ...props }) => (
  <div className="space-y-3">
    <label className="text-[11px] font-black uppercase text-slate-400 tracking-widest ml-2">{label}</label>
    <textarea
      {...props}
      rows={6}
      className="w-full rounded-[2rem] bg-slate-50 p-8 font-bold text-slate-700 outline-none border-2 border-transparent focus:border-blue-600 focus:bg-white transition-all"
    />
  </div>
);

export default MyJobs;