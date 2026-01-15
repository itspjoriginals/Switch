import React, { useContext, useEffect, useState } from "react";
import { Context } from "../../main";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import ResumeModal from "./ResumeModal";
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
  const navigateTo = useNavigate();

  useEffect(() => {
    if (!isAuthorized || !user) {
      navigateTo("/");
      return;
    }

    // Subscribe to real-time updates based on user role
    const unsubscribe = user.role === "Employer"
      ? subscribeToEmployerApplications(user.uid, setApplications)
      : subscribeToJobSeekerApplications(user.uid, setApplications);

    return () => unsubscribe();
  }, [isAuthorized, user]);

  if (!isAuthorized) {
    navigateTo("/");
    return null;
  }

  const handleDeleteApplication = async (id) => {
    if (!window.confirm("Are you sure you want to delete this application?")) {
      return;
    }

    setLoading(true);
    try {
      await deleteApplication(id, user.uid);
      toast.success("Application deleted successfully!");
      setApplications((prevApplications) =>
        prevApplications.filter((application) => application._id !== id)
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

  const closeModal = () => {
    setModalOpen(false);
  };

  return (
    <section className="my_applications page">
      {user && user.role === "Job Seeker" ? (
        <div className="container">
          <center>
            <h1>My Applications</h1>
          </center>
          {applications.length <= 0 ? (
            <>
              <center>
                <h4>No Applications Found</h4>
              </center>
            </>
          ) : (
            applications.map((element) => {
              return (
                <JobSeekerCard
                  element={element}
                  key={element._id}
                  deleteApplication={handleDeleteApplication}
                  openModal={openModal}
                  loading={loading}
                />
              );
            })
          )}
        </div>
      ) : (
        <div className="container">
          <center>
            <h1>Applications From Job Seekers</h1>
          </center>
          {applications.length <= 0 ? (
            <>
              <center>
                <h4>No Applications Found</h4>
              </center>
            </>
          ) : (
            applications.map((element) => {
              return (
                <EmployerCard
                  element={element}
                  key={element._id}
                  openModal={openModal}
                />
              );
            })
          )}
        </div>
      )}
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

const JobSeekerCard = ({ element, deleteApplication, openModal, loading }) => {
  const isPDF = element.resume?.type === 'application/pdf';

  return (
    <>
      <div className="job_seeker_card">
        <div className="detail">
          <p>
            <span>Job Title:</span> {element.jobTitle}
          </p>
          <p>
            <span>Name:</span> {element.name}
          </p>
          <p>
            <span>Email:</span> {element.email}
          </p>
          <p>
            <span>Phone:</span> {element.phone}
          </p>
          <p>
            <span>Address:</span> {element.address}
          </p>
          <p>
            <span>Cover Letter:</span> {element.coverLetter}
          </p>
          <p>
            <span>Status:</span>
            <span style={{
              color: element.status === 'pending' ? '#ff9800' :
                element.status === 'accepted' ? '#4caf50' : '#f44336',
              fontWeight: 'bold',
              textTransform: 'capitalize',
              marginLeft: '5px'
            }}>
              {element.status}
            </span>
          </p>
          <p>
            <span>Applied On:</span> {
              element.appliedAt instanceof Date
                ? element.appliedAt.toLocaleDateString('en-US', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric'
                })
                : element.appliedAt?.toDate?.().toLocaleDateString('en-US', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric'
                }) || 'N/A'
            }
          </p>
        </div>
        <div className="resume">
          {isPDF ? (
            <div
              onClick={() => openModal(element.resume.url, element.resume.type)}
              style={{
                cursor: 'pointer',
                padding: '20px',
                border: '2px dashed #ccc',
                borderRadius: '8px',
                textAlign: 'center',
                backgroundColor: '#f5f5f5'
              }}
            >
              <div style={{ fontSize: '48px', marginBottom: '10px' }}>📄</div>
              <p style={{ margin: 0, fontWeight: 'bold' }}>PDF Resume</p>
              <p style={{ margin: '5px 0 0 0', fontSize: '12px', color: '#666' }}>
                Click to view
              </p>
            </div>
          ) : (
            <img
              src={element.resume.url}
              alt="resume"
              onClick={() => openModal(element.resume.url, element.resume.type)}
              style={{ cursor: 'pointer' }}
            />
          )}
        </div>
        <div className="btn_area">
          <button
            onClick={() => deleteApplication(element._id)}
            disabled={loading}
            style={{
              opacity: loading ? 0.7 : 1,
              cursor: loading ? 'not-allowed' : 'pointer'
            }}
          >
            {loading ? "Deleting..." : "Delete Application"}
          </button>
        </div>
      </div>
    </>
  );
};

const EmployerCard = ({ element, openModal }) => {
  const [status, setStatus] = React.useState(element.status);
  const [note, setNote] = React.useState('');
  const [showNoteForm, setShowNoteForm] = React.useState(false);
  const [updating, setUpdating] = React.useState(false);
  const isPDF = element.resume?.type === 'application/pdf';

  const handleStatusChange = async (newStatus) => {
    setUpdating(true);
    try {
      const { updateApplicationStatus } = await import('../../services/applicationService');
      const { auth } = await import('../../firebase');

      await updateApplicationStatus(element._id, newStatus, auth.currentUser.uid);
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
      toast.error('Please enter a note');
      return;
    }

    setUpdating(true);
    try {
      const { addApplicationNote } = await import('../../services/applicationService');
      const { auth } = await import('../../firebase');

      await addApplicationNote(element._id, note, auth.currentUser.uid);
      toast.success('Note sent to candidate');
      setNote('');
      setShowNoteForm(false);
    } catch (error) {
      toast.error(error.message);
    } finally {
      setUpdating(false);
    }
  };

  return (
    <>
      <div className="job_seeker_card">
        <div className="detail">
          <p>
            <span>Job Title:</span> {element.jobTitle}
          </p>
          <p>
            <span>Applicant Name:</span> {element.name}
          </p>
          <p>
            <span>Email:</span> {element.email}
          </p>
          <p>
            <span>Phone:</span> {element.phone}
          </p>
          <p>
            <span>Address:</span> {element.address}
          </p>
          <p>
            <span>Cover Letter:</span> {element.coverLetter}
          </p>

          {/* Status Dropdown for Recruiter */}
          <div style={{ marginTop: '15px' }}>
            <span style={{ fontWeight: 'bold', marginRight: '10px' }}>Status:</span>
            <select
              value={status}
              onChange={(e) => handleStatusChange(e.target.value)}
              disabled={updating}
              style={{
                padding: '8px 12px',
                borderRadius: '4px',
                border: '1px solid #ddd',
                fontSize: '14px',
                backgroundColor:
                  status === 'pending' ? '#fff3e0' :
                    status === 'viewed' ? '#e3f2fd' :
                      status === 'shortlisted' ? '#e8f5e9' :
                        status === 'rejected' ? '#ffebee' :
                          status === 'hired' ? '#c8e6c9' : '#fff',
                cursor: updating ? 'not-allowed' : 'pointer'
              }}
            >
              <option value="pending">Pending</option>
              <option value="viewed">Viewed</option>
              <option value="shortlisted">Shortlisted</option>
              <option value="rejected">Rejected</option>
              <option value="hired">Hired</option>
            </select>
          </div>

          {/* Send Note Button */}
          <div style={{ marginTop: '15px' }}>
            {!showNoteForm ? (
              <button
                onClick={() => setShowNoteForm(true)}
                style={{
                  padding: '8px 16px',
                  backgroundColor: '#2196f3',
                  color: 'white',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  fontSize: '14px'
                }}
              >
                Send Note to Candidate
              </button>
            ) : (
              <div style={{ marginTop: '10px' }}>
                <textarea
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Enter note/message for candidate (e.g., assignment link, interview details)..."
                  rows={3}
                  style={{
                    width: '100%',
                    padding: '8px',
                    borderRadius: '4px',
                    border: '1px solid #ddd',
                    fontSize: '14px',
                    marginBottom: '8px'
                  }}
                />
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button
                    onClick={handleSendNote}
                    disabled={updating}
                    style={{
                      padding: '8px 16px',
                      backgroundColor: '#4caf50',
                      color: 'white',
                      border: 'none',
                      borderRadius: '4px',
                      cursor: updating ? 'not-allowed' : 'pointer',
                      fontSize: '14px'
                    }}
                  >
                    {updating ? 'Sending...' : 'Send'}
                  </button>
                  <button
                    onClick={() => {
                      setShowNoteForm(false);
                      setNote('');
                    }}
                    style={{
                      padding: '8px 16px',
                      backgroundColor: '#9e9e9e',
                      color: 'white',
                      border: 'none',
                      borderRadius: '4px',
                      cursor: 'pointer',
                      fontSize: '14px'
                    }}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>

          <p style={{ marginTop: '10px' }}>
            <span>Applied On:</span> {
              element.appliedAt instanceof Date
                ? element.appliedAt.toLocaleDateString('en-US', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric'
                })
                : element.appliedAt?.toDate?.().toLocaleDateString('en-US', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric'
                }) || 'N/A'
            }
          </p>
        </div>
        <div className="resume">
          {isPDF ? (
            <div
              onClick={() => openModal(element.resume.url, element.resume.type)}
              style={{
                cursor: 'pointer',
                padding: '20px',
                border: '2px dashed #ccc',
                borderRadius: '8px',
                textAlign: 'center',
                backgroundColor: '#f5f5f5'
              }}
            >
              <div style={{ fontSize: '48px', marginBottom: '10px' }}>📄</div>
              <p style={{ margin: 0, fontWeight: 'bold' }}>PDF Resume</p>
              <p style={{ margin: '5px 0 0 0', fontSize: '12px', color: '#666' }}>
                Click to view
              </p>
            </div>
          ) : (
            <img
              src={element.resume.url}
              alt="resume"
              onClick={() => openModal(element.resume.url, element.resume.type)}
              style={{ cursor: 'pointer' }}
            />
          )}
        </div>
      </div>
    </>
  );
};