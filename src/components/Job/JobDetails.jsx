import React, { useContext, useEffect, useState } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import { Context } from "../../main";
import { getJobById } from "../../services/jobService";
import toast from "react-hot-toast";

const JobDetails = () => {
  const { id } = useParams();
  const [job, setJob] = useState({});
  const [loading, setLoading] = useState(true);
  const [alreadyApplied, setAlreadyApplied] = useState(false);
  const [applicationDate, setApplicationDate] = useState(null);
  const navigateTo = useNavigate();
  const { isAuthorized, user } = useContext(Context);

  useEffect(() => {
    if (!isAuthorized) {
      navigateTo("/login");
      return;
    }

    const fetchJob = async () => {
      try {
        setLoading(true);
        const result = await getJobById(id);
        setJob(result.job);

        // Check if already applied (only for job seekers)
        if (user && user.role === "Job Seeker") {
          const existingApplication = await checkExistingApplication(id, user.uid);
          if (existingApplication) {
            setAlreadyApplied(true);
            setApplicationDate(existingApplication.appliedAt);
          }
        }
      } catch (error) {
        console.error('Job fetch error:', error);
        toast.error(error.message);
        navigateTo("/notfound");
      } finally {
        setLoading(false);
      }
    };

    fetchJob();
  }, [id, isAuthorized, user]);

  // Check if user already applied
  const checkExistingApplication = async (jobId, userId) => {
    try {
      const { collection, query, where, getDocs } = await import('firebase/firestore');
      const { db } = await import('../../firebase');

      const applicationsQuery = query(
        collection(db, 'applications'),
        where('jobId', '==', jobId),
        where('applicantId', '==', userId)
      );

      const snapshot = await getDocs(applicationsQuery);

      if (!snapshot.empty) {
        const appData = snapshot.docs[0].data();
        return {
          id: snapshot.docs[0].id,
          appliedAt: appData.appliedAt?.toDate?.() || appData.appliedAt
        };
      }

      return null;
    } catch (error) {
      console.error('Check application error:', error);
      return null;
    }
  };

  if (!isAuthorized) {
    navigateTo("/login");
    return null;
  }

  if (loading) {
    return (
      <section className="jobDetail page">
        <div className="container">
          <h3>Loading job details...</h3>
        </div>
      </section>
    );
  }

  const formatSalary = (job) => {
    if (job.fixedSalary) {
      return `₹${Number(job.fixedSalary).toLocaleString()}`;
    } else if (job.salaryFrom && job.salaryTo) {
      return `₹${Number(job.salaryFrom).toLocaleString()} - ₹${Number(job.salaryTo).toLocaleString()}`;
    } else if (job.salaryMin && job.salaryMax) {
      return `₹${Number(job.salaryMin).toLocaleString()} - ₹${Number(job.salaryMax).toLocaleString()}`;
    }
    return "Not specified";
  };

  const canApply = user && user.role === "Job Seeker" && job.source === "user" && !alreadyApplied;
  const isAdzunaJob = job.source === "adzuna";

  return (
    <section className="jobDetail page">
      <div className="container">
        <h3>Job Details</h3>
        <div className="banner">
          <p>
            Title: <span>{job.title}</span>
          </p>
          <p>
            Category: <span>{job.category}</span>
          </p>
          <p>
            Country: <span>{job.country}</span>
          </p>
          <p>
            City: <span>{job.city}</span>
          </p>
          <p>
            Location: <span>{job.location}</span>
          </p>
          <p>
            Description: <span dangerouslySetInnerHTML={{ __html: job.description }}></span>
          </p>
          <p>
            Job Posted On: <span>{job.jobPostedOn}</span>
          </p>
          <p>
            Salary: <span>{formatSalary(job)}</span>
          </p>

          {isAdzunaJob && (
            <>
              <p>
                Company: <span>{job.companyName || 'N/A'}</span>
              </p>
              <p style={{ fontSize: '14px', color: '#666', fontStyle: 'italic' }}>
                * This job is listed on Adzuna
              </p>
            </>
          )}

          {/* Action Buttons */}
          <div style={{ marginTop: '20px' }}>
            {user && user.role === "Employer" ? (
              <p style={{ color: '#999' }}>
                Employers cannot apply to jobs
              </p>
            ) : alreadyApplied ? (
              <div style={{
                padding: '15px',
                backgroundColor: '#e3f2fd',
                borderLeft: '4px solid #2196f3',
                borderRadius: '4px'
              }}>
                <p style={{ margin: '0 0 10px 0', fontWeight: 'bold', color: '#1976d2' }}>
                  ✓ Already Applied
                </p>
                <p style={{ margin: '0 0 10px 0', fontSize: '14px' }}>
                  You applied on {applicationDate?.toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                  })}
                </p>
                <Link
                  to="/applications/me"
                  style={{
                    display: 'inline-block',
                    padding: '8px 16px',
                    backgroundColor: '#2196f3',
                    color: 'white',
                    textDecoration: 'none',
                    borderRadius: '4px',
                    fontSize: '14px'
                  }}
                >
                  View Your Applications
                </Link>
              </div>
            ) : isAdzunaJob ? (
              <a
                href={job.applyUrl}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  display: 'inline-block',
                  padding: '10px 20px',
                  backgroundColor: '#2557a7',
                  color: 'white',
                  textDecoration: 'none',
                  borderRadius: '5px'
                }}
              >
                Apply on Adzuna
              </a>
            ) : canApply ? (
              <Link to={`/application/${job._id}`}>Apply Now</Link>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
};

export default JobDetails;