import { useContext, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Context } from "../../main";
import { getAllJobs, subscribeToJobs } from "../../services/jobService";
import toast from "react-hot-toast";

/* ---------------- Shimmer Card ---------------- */
const JobCardShimmer = () => {
  return (
    <div className="rounded-2xl bg-white p-6 shadow-sm animate-pulse">
      <div className="space-y-3">
        <div className="h-5 w-3/4 rounded bg-gray-200" />
        <div className="h-4 w-1/2 rounded bg-gray-200" />
        <div className="h-4 w-1/3 rounded bg-gray-200" />
      </div>
      <div className="mt-6 h-9 w-full rounded-xl bg-gray-200" />
    </div>
  );
};

/* ---------------- Jobs Page ---------------- */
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

    const unsubscribe = subscribeToJobs((updatedJobs) => {
      if (showAdzunaJobs) {
        getAllJobs(true).then((result) => {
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
    <section className="bg-gray-50 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 py-16">
        {/* Header */}
        <div className="mb-10 text-center">
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900">
            All Available Jobs
          </h1>
          <p className="mt-3 text-gray-600">
            Browse through the latest job opportunities curated for you.
          </p>
        </div>

        {/* Filter */}
        <div className="flex justify-center mb-10">
          <label className="flex items-center gap-3 rounded-xl bg-white px-5 py-3 shadow-sm text-sm text-gray-700 cursor-pointer">
            <input
              type="checkbox"
              checked={showAdzunaJobs}
              onChange={(e) => setShowAdzunaJobs(e.target.checked)}
              className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
            />
            Include jobs from Adzuna
          </label>
        </div>

        {/* Content */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {loading ? (
            Array.from({ length: 6 }).map((_, index) => (
              <JobCardShimmer key={index} />
            ))
          ) : jobs && jobs.length > 0 ? (
            jobs.map((element) => (
              <div
                key={element._id}
                className="flex flex-col justify-between rounded-2xl bg-white p-6 shadow-sm hover:shadow-md transition-all duration-300"
              >
                <div className="space-y-2">
                  <p className="text-lg font-semibold text-gray-900">
                    {element.title}
                  </p>
                  <p className="text-sm text-gray-600">
                    {element.category}
                  </p>
                  <p className="text-sm text-gray-500">
                    {element.country}
                  </p>

                  {element.source === "adzuna" && (
                    <span className="inline-block mt-1 text-xs text-gray-400 italic">
                      via Adzuna
                    </span>
                  )}
                </div>

                <Link
                  to={`/job/${element._id}`}
                  className="mt-6 inline-flex items-center justify-center rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 transition"
                >
                  View Job Details
                </Link>
              </div>
            ))
          ) : (
            <div className="col-span-full flex items-center justify-center py-24">
              <p className="text-gray-500 text-lg">
                No jobs available at the moment
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default Jobs;
