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
            <span>Applied On:</span> {element.appliedAt?.toLocaleDateString?.() || 'N/A'}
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
  const isPDF = element.resume?.type === 'application/pdf';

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
            <span>Applied On:</span> {element.appliedAt?.toLocaleDateString?.() || 'N/A'}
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