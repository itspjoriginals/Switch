import { useContext, useEffect, useState } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import { Context } from "../../main";
import { getJobById } from "../../services/jobService";
import toast from "react-hot-toast";

const JobDetails = () => {
  const { id } = useParams();
  const [job, setJob] = useState({});
  const [loading, setLoading] = useState(true);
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
      } catch (error) {
        toast.error(error.message);
        navigateTo("/notfound");
      } finally {
        setLoading(false);
      }
    };

    fetchJob();
  }, [id, isAuthorized]);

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
            Description: <span>{job.description}</span>
          </p>
          <p>
            Job Posted On: <span>{job.jobPostedOn}</span>
          </p>
          <p>
            Salary:{" "}
            {job.fixedSalary ? (
              <span>₹{job.fixedSalary}</span>
            ) : job.salaryFrom && job.salaryTo ? (
              <span>
                ₹{job.salaryFrom} - ₹{job.salaryTo}
              </span>
            ) : job.salaryMin && job.salaryMax ? (
              <span>
                ₹{job.salaryMin} - ₹{job.salaryMax}
              </span>
            ) : (
              <span>Not specified</span>
            )}
          </p>
          
          {job.source === 'adzuna' && (
            <>
              <p>
                Company: <span>{job.companyName || 'N/A'}</span>
              </p>
              <p style={{ fontSize: '14px', color: '#666', fontStyle: 'italic' }}>
                * This job is listed on Adzuna
              </p>
            </>
          )}

          {user && user.role === "Employer" ? (
            <p style={{ color: '#999', marginTop: '20px' }}>
              Employers cannot apply to jobs
            </p>
          ) : job.source === 'adzuna' ? (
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
                borderRadius: '5px',
                marginTop: '20px'
              }}
            >
              Apply on Adzuna
            </a>
          ) : (
            <Link to={`/application/${job._id}`}>Apply Now</Link>
          )}
        </div>
      </div>
    </section>
  );
};

export default JobDetails;