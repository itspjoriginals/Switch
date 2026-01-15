import React, { useContext, useEffect, useState } from "react";
import { Context } from "../../main";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import ResumeModal from "./ResumeModal";
import {
  subscribeToJobSeekerApplications,
  subscribeToEmployerApplications,
  deleteApplication,
} from "../../services/applicationService";

const MyApplications = () => {
  const { user, isAuthorized } = useContext(Context);
  const [applications, setApplications] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [resumeData, setResumeData] = useState({ url: "", type: "" });
  const [loading, setLoading] = useState(false);
  const navigateTo = useNavigate();

  useEffect(() => {
    if (!isAuthorized || !user) {
      navigateTo("/");
      return;
    }

    const unsubscribe =
      user.role === "Employer"
        ? subscribeToEmployerApplications(user.uid, setApplications)
        : subscribeToJobSeekerApplications(user.uid, setApplications);

    return () => unsubscribe();
  }, [isAuthorized, user]);

  if (!isAuthorized) {
    navigateTo("/");
    return null;
  }

  const handleDeleteApplication = async (id) => {
    if (!window.confirm("Are you sure you want to delete this application?"))
      return;

    setLoading(true);
    try {
      await deleteApplication(id, user.uid);
      toast.success("Application deleted successfully!");
      setApplications((prev) =>
        prev.filter((application) => application._id !== id)
      );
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

  const closeModal = () => setModalOpen(false);

  return (
    <section className="bg-gray-50 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 py-16">
        <h1 className="text-3xl font-bold text-gray-900 text-center mb-10">
          {user?.role === "Employer"
            ? "Applications From Job Seekers"
            : "My Applications"}
        </h1>

        {applications.length === 0 ? (
          <p className="text-center text-gray-500 text-lg">
            No applications found
          </p>
        ) : (
          <div className="space-y-6">
            {applications.map((element) =>
              user.role === "Employer" ? (
                <EmployerCard
                  key={element._id}
                  element={element}
                  openModal={openModal}
                />
              ) : (
                <JobSeekerCard
                  key={element._id}
                  element={element}
                  deleteApplication={handleDeleteApplication}
                  openModal={openModal}
                  loading={loading}
                />
              )
            )}
          </div>
        )}
      </div>

      {modalOpen && (
        <ResumeModal
          imageUrl={resumeData.url}
          fileType={resumeData.type}
          onClose={closeModal}
        />
      )}
    </section>
  );
};

export default MyApplications;

/* ================= JOB SEEKER CARD ================= */

const JobSeekerCard = ({ element, deleteApplication, openModal, loading }) => {
  const isPDF = element.resume?.type === "application/pdf";

  return (
    <div className="bg-white rounded-2xl shadow-sm p-6 hover:shadow-md transition">
      <div className="grid md:grid-cols-3 gap-6">
        {/* Details */}
        <div className="md:col-span-2 space-y-2 text-sm text-gray-700">
          <p>
            <span className="font-medium">Job Title:</span>{" "}
            {element.jobTitle}
          </p>
          <p>
            <span className="font-medium">Email:</span> {element.email}
          </p>
          <p>
            <span className="font-medium">Phone:</span> {element.phone}
          </p>
          <p>
            <span className="font-medium">Address:</span> {element.address}
          </p>
          <p>
            <span className="font-medium">Cover Letter:</span>{" "}
            {element.coverLetter}
          </p>

          <p>
            <span className="font-medium">Status:</span>
            <span
              className={`ml-2 font-semibold capitalize ${element.status === "pending"
                  ? "text-yellow-500"
                  : element.status === "accepted"
                    ? "text-green-600"
                    : "text-red-500"
                }`}
            >
              {element.status}
            </span>
          </p>

          <p className="text-gray-500 text-xs">
            Applied on{" "}
            {element.appliedAt?.toDate?.()?.toLocaleDateString() || "N/A"}
          </p>
        </div>

        {/* Resume */}
        <div>
          <ResumePreview
            isPDF={isPDF}
            resume={element.resume}
            openModal={openModal}
          />
        </div>
      </div>

      <div className="mt-6 text-right">
        <button
          onClick={() => deleteApplication(element._id)}
          disabled={loading}
          className="rounded-lg bg-red-600 px-4 py-2 text-white text-sm font-semibold hover:bg-red-700 transition disabled:opacity-50"
        >
          {loading ? "Deleting..." : "Delete Application"}
        </button>
      </div>
    </div>
  );
};

/* ================= EMPLOYER CARD ================= */

const EmployerCard = ({ element, openModal }) => {
  const [status, setStatus] = React.useState(element.status);
  const [note, setNote] = React.useState("");
  const [showNoteForm, setShowNoteForm] = React.useState(false);
  const [updating, setUpdating] = React.useState(false);
  const isPDF = element.resume?.type === "application/pdf";

  const handleStatusChange = async (newStatus) => {
    setUpdating(true);
    try {
      const { updateApplicationStatus } = await import(
        "../../services/applicationService"
      );
      const { auth } = await import("../../firebase");

      await updateApplicationStatus(
        element._id,
        newStatus,
        auth.currentUser.uid
      );
      setStatus(newStatus);
      toast.success(`Status updated to ${newStatus}`);
    } catch (error) {
      toast.error(error.message);
    } finally {
      setUpdating(false);
    }
  };

  const handleSendNote = async () => {
    if (!note.trim()) {
      toast.error("Please enter a note");
      return;
    }

    setUpdating(true);
    try {
      const { addApplicationNote } = await import(
        "../../services/applicationService"
      );
      const { auth } = await import("../../firebase");

      await addApplicationNote(element._id, note, auth.currentUser.uid);
      toast.success("Note sent to candidate");
      setNote("");
      setShowNoteForm(false);
    } catch (error) {
      toast.error(error.message);
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm p-6 hover:shadow-md transition">
      <div className="grid md:grid-cols-3 gap-6">
        {/* Details */}
        <div className="md:col-span-2 space-y-2 text-sm text-gray-700">
          <p>
            <span className="font-medium">Job Title:</span>{" "}
            {element.jobTitle}
          </p>
          <p>
            <span className="font-medium">Applicant:</span> {element.name}
          </p>
          <p>
            <span className="font-medium">Email:</span> {element.email}
          </p>
          <p>
            <span className="font-medium">Phone:</span> {element.phone}
          </p>
          <p>
            <span className="font-medium">Cover Letter:</span>{" "}
            {element.coverLetter}
          </p>

          {/* Status */}
          <div className="flex items-center gap-3 pt-2">
            <span className="font-medium">Status:</span>
            <select
              value={status}
              onChange={(e) => handleStatusChange(e.target.value)}
              disabled={updating}
              className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm"
            >
              <option value="pending">Pending</option>
              <option value="viewed">Viewed</option>
              <option value="shortlisted">Shortlisted</option>
              <option value="rejected">Rejected</option>
              <option value="hired">Hired</option>
            </select>
          </div>

          {/* Notes */}
          <div className="pt-3">
            {!showNoteForm ? (
              <button
                onClick={() => setShowNoteForm(true)}
                className="text-sm text-blue-600 hover:underline"
              >
                Send note to candidate
              </button>
            ) : (
              <div className="space-y-2">
                <textarea
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  rows={3}
                  placeholder="Write a message or next steps..."
                  className="w-full rounded-lg border border-gray-300 p-2 text-sm"
                />
                <div className="flex gap-2">
                  <button
                    onClick={handleSendNote}
                    disabled={updating}
                    className="rounded-lg bg-green-600 px-4 py-2 text-white text-sm hover:bg-green-700"
                  >
                    {updating ? "Sending..." : "Send"}
                  </button>
                  <button
                    onClick={() => {
                      setShowNoteForm(false);
                      setNote("");
                    }}
                    className="rounded-lg bg-gray-300 px-4 py-2 text-sm"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>

          <p className="text-gray-500 text-xs pt-2">
            Applied on{" "}
            {element.appliedAt?.toDate?.()?.toLocaleDateString() || "N/A"}
          </p>
        </div>

        {/* Resume */}
        <div>
          <ResumePreview
            isPDF={isPDF}
            resume={element.resume}
            openModal={openModal}
          />
        </div>
      </div>
    </div>
  );
};

/* ================= RESUME PREVIEW ================= */

const ResumePreview = ({ isPDF, resume, openModal }) => {
  return isPDF ? (
    <div
      onClick={() => openModal(resume.url, resume.type)}
      className="cursor-pointer border-2 border-dashed rounded-xl p-6 text-center bg-gray-50 hover:bg-gray-100 transition"
    >
      <div className="text-4xl mb-2">📄</div>
      <p className="font-semibold text-sm">PDF Resume</p>
      <p className="text-xs text-gray-500">Click to view</p>
    </div>
  ) : (
    <img
      src={resume.url}
      alt="resume"
      onClick={() => openModal(resume.url, resume.type)}
      className="cursor-pointer rounded-xl border hover:shadow-md transition"
    />
  );
};
