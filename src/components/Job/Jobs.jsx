import { useContext, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Context } from "../../main";
import { getAllJobs, subscribeToJobs } from "../../services/jobService";
import toast from "react-hot-toast";

const Jobs = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAdzunaJobs, setShowAdzunaJobs] = useState(true);
  const { isAuthorized } = useContext(Context);
  const navigateTo = useNavigate();

  useEffect(() => {
    if (!isAuthorized) {
      navigateTo("/");
      return;
    }

    // Initial fetch of jobs
    const fetchJobs = async () => {
      try {
        setLoading(true);
        const result = await getAllJobs(showAdzunaJobs);
        setJobs(result.jobs);
      } catch (error) {
        toast.error(error.message);
      } finally {
        setLoading(false);
      }
    };

    fetchJobs();

    // Subscribe to real-time updates for user-posted jobs
    const unsubscribe = subscribeToJobs((updatedJobs) => {
      // Fetch Adzuna jobs again and merge with updated user jobs
      if (showAdzunaJobs) {
        getAllJobs(true).then(result => {
          setJobs(result.jobs);
        });
      } else {
        setJobs(updatedJobs);
      }
    });

    return () => unsubscribe();
  }, [isAuthorized, showAdzunaJobs]);

  if (!isAuthorized) {
    navigateTo("/");
    return null;
  }

  return (
    <section className="jobs page">
      <div className="container">
        <h1>ALL AVAILABLE JOBS</h1>
        
        <div style={{ marginBottom: '20px', textAlign: 'center' }}>
          <label style={{ fontSize: '16px', marginRight: '10px' }}>
            <input
              type="checkbox"
              checked={showAdzunaJobs}
              onChange={(e) => setShowAdzunaJobs(e.target.checked)}
              style={{ marginRight: '5px' }}
            />
            Include jobs from Adzuna
          </label>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '50px' }}>
            <h3>Loading jobs...</h3>
          </div>
        ) : (
          <div className="banner">
            {jobs && jobs.length > 0 ? (
              jobs.map((element) => {
                return (
                  <div className="card" key={element._id}>
                    <p>{element.title}</p>
                    <p>{element.category}</p>
                    <p>{element.country}</p>
                    {element.source === 'adzuna' && (
                      <span style={{ 
                        fontSize: '12px', 
                        color: '#666', 
                        fontStyle: 'italic' 
                      }}>
                        via Adzuna
                      </span>
                    )}
                    <Link to={`/job/${element._id}`}>Job Details</Link>
                  </div>
                );
              })
            ) : (
              <div style={{ textAlign: 'center', padding: '50px' }}>
                <h3>No jobs available at the moment</h3>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
};

export default Jobs;