import React, { useContext, useEffect, useState } from "react";
import { Context } from "../../main";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import ResumeModal from "./ResumeModal";
import { FaTrash, FaEye, FaEnvelopeOpenText, FaUserCircle, FaInfoCircle } from "react-icons/fa";
import {
  subscribeToJobSeekerApplications,
  subscribeToEmployerApplications,
  deleteApplication
} from "../../services/applicationService";

const MyApplications = () => {
  const { user, isAuthorized } = useContext(Context);
  const [applications, setApplications] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [resumeData, setResumeData] = useState({ url: "", type: "" });
  const [loading, setLoading] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState({ isOpen: false, id: null });

  const navigateTo = useNavigate();

  useEffect(() => {
    if (!isAuthorized || !user) {
      navigateTo("/");
      return;
    }
    const unsubscribe = user.role === "Employer"
      ? subscribeToEmployerApplications(user.uid, setApplications)
      : subscribeToJobSeekerApplications(user.uid, setApplications);

    return () => unsubscribe();
  }, [isAuthorized, user, navigateTo]);

  if (!isAuthorized) return null;

  const handleConfirmDelete = async () => {
    const id = confirmDelete.id;
    setLoading(true);
    try {
      await deleteApplication(id, user.uid);
      toast.success("Application withdrawn successfully");
      setConfirmDelete({ isOpen: false, id: null });
    } catch (error) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  const openModal = (url, type) => {
    setResumeData({ url, type });
    setModalOpen(true);
  };

  return (
    <section className="bg-[#FDFDFD] min-h-screen pb-20 font-sans">
      <div className="max-w-6xl mx-auto px-4 pt-10 md:pt-20">

        <div className="mb-16 space-y-3">
          <h1 className="text-4xl md:text-6xl font-black text-slate-900 tracking-tight italic">
            {user?.role === "Employer" ? "Talent. Pipeline" : "My. Applications"}
          </h1>
          <p className="text-slate-400 font-medium text-lg italic">
            {user?.role === "Employer"
              ? "Review and manage candidates for your active postings."
              : "Track your progress and employer responses."}
          </p>
        </div>

        {applications.length === 0 ? (
          <div className="text-center py-32 bg-slate-50 rounded-[3rem] border-2 border-dashed border-slate-200">
            <p className="text-slate-400 font-black uppercase tracking-widest italic">No Applications Found</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-8">
            {applications.map((element) =>
              user.role === "Employer" ? (
                <EmployerCard key={element._id} element={element} openModal={openModal} />
              ) : (
                <JobSeekerCard
                  key={element._id}
                  element={element}
                  onDelete={() => setConfirmDelete({ isOpen: true, id: element._id })}
                  openModal={openModal}
                />
              )
            )}
          </div>
        )}
      </div>

      {/* CUSTOM CONFIRMATION MODAL */}
      {confirmDelete.isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="bg-white rounded-[2.5rem] p-8 max-w-sm w-full shadow-2xl scale-in-center">
            <div className="w-16 h-16 bg-red-50 text-red-500 rounded-full flex items-center justify-center mb-6 mx-auto">
              <FaTrash size={24} />
            </div>
            <h3 className="text-xl font-black text-center mb-2 italic uppercase">Withdraw?</h3>
            <p className="text-slate-500 text-center text-sm mb-8 font-medium">This action cannot be undone. Your application will be permanently removed.</p>
            <div className="flex gap-3">
              <button onClick={handleConfirmDelete} disabled={loading} className="flex-1 h-14 bg-red-600 text-white rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-red-700 transition-all">
                {loading ? "..." : "Withdraw"}
              </button>
              <button onClick={() => setConfirmDelete({ isOpen: false, id: null })} className="flex-1 h-14 bg-slate-100 text-slate-500 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-slate-200 transition-all">
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {modalOpen && (
        <ResumeModal imageUrl={resumeData.url} fileType={resumeData.type} onClose={() => setModalOpen(false)} />
      )}
    </section>
  );
};

/* ================= JOB SEEKER CARD ================= */

const JobSeekerCard = ({ element, onDelete, openModal }) => {
  const isPDF = element.resume?.type === "application/pdf";

  // Helper to render the array of notes from the database
  const renderNotes = (notesArray) => {
    if (!notesArray || !Array.isArray(notesArray) || notesArray.length === 0) return null;

    return (
      <div className="space-y-4 pt-2">
        <div className="flex items-center gap-2 mb-2">
          <div className="w-2 h-2 bg-blue-600 rounded-full animate-pulse" />
          <span className="text-[10px] font-black uppercase tracking-[0.2em] text-blue-600">
            Employer Correspondence ({notesArray.length})
          </span>
        </div>

        <div className="space-y-4">
          {notesArray.map((note, index) => (
            <div
              key={index}
              className="bg-slate-900 rounded-[1.8rem] p-6 text-white shadow-xl relative overflow-hidden group/note transition-transform hover:scale-[1.01]"
            >
              {/* Decorative Background Icon */}
              <div className="absolute top-0 right-0 p-4 opacity-5 group-hover/note:opacity-10 transition-opacity">
                <FaEnvelopeOpenText size={50} />
              </div>

              {/* Message Content */}
              <p className="font-bold text-base leading-relaxed italic text-slate-100 relative z-10">
                "{note.text}"
              </p>

              {/* Message Footer / Timestamp */}
              <div className="mt-4 flex justify-between items-center relative z-10 border-t border-white/10 pt-4">
                <div className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 bg-blue-500 rounded-full" />
                  <span className="text-[9px] font-black uppercase tracking-widest text-slate-400">
                    Official Message
                  </span>
                </div>
                <span className="text-[9px] font-bold text-blue-400 bg-blue-400/10 px-3 py-1 rounded-full border border-blue-400/20">
                  {note.sentAt ? new Date(note.sentAt).toLocaleString([], {
                    month: 'short',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                  }) : "Just now"}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="bg-white rounded-[2.5rem] p-6 md:p-10 shadow-[0_40px_100px_rgba(0,0,0,0.03)] border border-slate-50 transition-all hover:shadow-xl group">
      <div className="flex flex-col lg:flex-row gap-10">

        {/* Left Side: Information & Messages */}
        <div className="flex-1 space-y-8">
          <div className="flex justify-between items-start">
            <div className="space-y-1">
              <span className="text-[10px] font-black uppercase tracking-[0.2em] text-blue-600 bg-blue-50 px-4 py-1.5 rounded-full inline-block">
                {element.jobTitle}
              </span>
              <h3 className="text-3xl font-black text-slate-900 italic tracking-tight uppercase">
                Application. <span className="text-blue-600">Status</span>
              </h3>
            </div>
            <StatusPill status={element.status} />
          </div>

          {/* Render the Note Array Thread */}
          {renderNotes(element.notes)}

          {/* Contact & Details Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-6 border-t border-slate-50">
            <DetailItem label="Registered Email" value={element.email} />
            <DetailItem label="Contact Number" value={element.phone} />
          </div>

          {/* Cover Letter Box */}
          <div className="bg-slate-50 p-7 rounded-[2.2rem] border border-slate-100/50">
            <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest block mb-3 ml-1">
              My Cover Letter Preview
            </label>
            <p className="text-slate-600 font-medium text-sm leading-relaxed line-clamp-4 italic">
              "{element.coverLetter}"
            </p>
          </div>
        </div>

        {/* Right Side: Resume & Withdraw Action */}
        <div className="lg:w-64 flex flex-col gap-5">
          <div className="space-y-3">
            <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest text-center block">
              Submitted Document
            </label>
            <ResumePreview isPDF={isPDF} resume={element.resume} openModal={openModal} />
          </div>

          <button
            onClick={onDelete}
            className="w-full h-14 flex items-center justify-center gap-2 text-slate-300 font-black text-[10px] uppercase tracking-widest hover:text-red-600 hover:bg-red-50 rounded-2xl transition-all border border-transparent hover:border-red-100"
          >
            <FaTrash size={10} /> Withdraw Application
          </button>
        </div>
      </div>
    </div>
  );
};

/* ================= EMPLOYER CARD ================= */

const EmployerCard = ({ element, openModal }) => {
  const [status, setStatus] = useState(element.status);
  const [note, setNote] = useState("");
  const [showNoteForm, setShowNoteForm] = useState(false);
  const [updating, setUpdating] = useState(false);
  const isPDF = element.resume?.type === "application/pdf";

  const handleStatusChange = async (newStatus) => {
    setUpdating(true);
    try {
      const { updateApplicationStatus } = await import("../../services/applicationService");
      const { auth } = await import("../../firebase");
      await updateApplicationStatus(element._id, newStatus, auth.currentUser.uid);
      setStatus(newStatus);
      toast.success(`Status updated: ${newStatus.toUpperCase()}`);
    } catch (error) {
      toast.error(error.message);
    } finally {
      setUpdating(false);
    }
  };

  const handleSendNote = async () => {
    if (!note.trim()) return;
    setUpdating(true);
    try {
      const { addApplicationNote } = await import("../../services/applicationService");
      const { auth } = await import("../../firebase");
      await addApplicationNote(element._id, note, auth.currentUser.uid);
      toast.success("Note delivered to candidate");
      setNote("");
      setShowNoteForm(false);
    } catch (error) {
      toast.error(error.message);
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div className="bg-white rounded-[2.5rem] p-6 md:p-10 shadow-[0_40px_100px_rgba(0,0,0,0.03)] border border-slate-50 transition-all hover:shadow-xl">
      <div className="flex flex-col lg:flex-row gap-10">
        <div className="flex-1 space-y-8">
          <div className="flex items-center gap-5">
            <div className="w-16 h-16 bg-slate-900 rounded-3xl flex items-center justify-center text-white text-2xl shadow-lg">
              <FaUserCircle />
            </div>
            <div>
              <h3 className="text-2xl font-black text-slate-900 italic tracking-tight uppercase">{element.name}</h3>
              <p className="text-blue-600 font-bold text-xs uppercase tracking-widest">Applying: {element.jobTitle}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-4 border-t border-slate-50">
            <DetailItem label="Email Address" value={element.email} />
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest block ml-1">Quick Action</label>
              <select
                value={status}
                onChange={(e) => handleStatusChange(e.target.value)}
                disabled={updating}
                className="w-full h-14 rounded-2xl bg-slate-50 px-5 font-bold text-slate-700 outline-none border-2 border-transparent focus:border-blue-600 appearance-none cursor-pointer"
              >
                <option value="pending">Pending</option>
                <option value="viewed">Viewed</option>
                <option value="shortlisted">Shortlist</option>
                <option value="rejected">Reject</option>
                <option value="hired">Hire</option>
              </select>
            </div>
          </div>

          <div className="space-y-4">
            {!showNoteForm ? (
              <button onClick={() => setShowNoteForm(true)} className="flex items-center gap-2 bg-black text-white px-8 py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-slate-800 transition-all shadow-lg">
                <FaEnvelopeOpenText /> Send Message to Candidate
              </button>
            ) : (
              <div className="space-y-3 bg-slate-50 p-6 rounded-[2rem] border border-slate-100 animate-in fade-in zoom-in duration-200">
                <textarea
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Type your message here..."
                  className="w-full bg-white rounded-2xl p-5 font-bold text-sm text-slate-700 outline-none border-2 border-transparent focus:border-blue-600"
                  rows={4}
                />
                <div className="flex gap-2">
                  <button onClick={handleSendNote} disabled={updating} className="px-8 py-3 bg-blue-600 text-white rounded-xl font-black text-[10px] uppercase tracking-widest">Send Now</button>
                  <button onClick={() => setShowNoteForm(false)} className="px-8 py-3 bg-slate-200 text-slate-500 rounded-xl font-black text-[10px] uppercase tracking-widest">Discard</button>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="lg:w-64 flex flex-col gap-4">
          <ResumePreview isPDF={isPDF} resume={element.resume} openModal={openModal} />
          <p className="text-[10px] text-center font-black text-slate-300 uppercase tracking-widest">Candidate Resume</p>
        </div>
      </div>
    </div>
  );
};

/* --- HELPER COMPONENTS --- */

const DetailItem = ({ label, value }) => (
  <div className="space-y-1">
    <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest block ml-1">{label}</label>
    <p className="font-bold text-slate-900 text-base">{value || "N/A"}</p>
  </div>
);

const StatusPill = ({ status }) => {
  const styles = {
    pending: "bg-amber-50 text-amber-500 border-amber-100",
    accepted: "bg-emerald-50 text-emerald-500 border-emerald-100",
    hired: "bg-blue-50 text-blue-600 border-blue-100",
    rejected: "bg-rose-50 text-rose-500 border-rose-100",
    shortlisted: "bg-indigo-50 text-indigo-500 border-indigo-100",
  };
  return (
    <span className={`px-5 py-2 rounded-full text-[10px] font-black uppercase tracking-[0.2em] border shadow-sm ${styles[status] || styles.pending}`}>
      {status}
    </span>
  );
};

const ResumePreview = ({ isPDF, resume, openModal }) => {
  return (
    <div
      onClick={() => openModal(resume.url, resume.type)}
      className="group relative cursor-pointer aspect-[3/4] bg-slate-50 rounded-[2rem] overflow-hidden border-2 border-dashed border-slate-200 hover:border-blue-500 transition-all flex flex-col items-center justify-center p-6"
    >
      <div className="absolute inset-0 bg-slate-900/40 opacity-0 group-hover:opacity-100 transition-all flex items-center justify-center z-10 backdrop-blur-[2px]">
        <FaEye className="text-white scale-150" />
      </div>
      {isPDF ? (
        <>
          <span className="text-5xl mb-4 group-hover:scale-110 transition-transform duration-300">📄</span>
          <p className="font-black text-[10px] uppercase tracking-widest text-slate-400">Preview PDF</p>
        </>
      ) : (
        <img src={resume.url} alt="resume" className="w-full h-full object-cover rounded-xl" />
      )}
    </div>
  );
};

export default MyApplications;