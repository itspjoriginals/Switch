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
    // Wait for authorization to be determined before redirecting
    if (isAuthorized === false) {
      navigateTo("/login");
      return;
    }

    const fetchJobData = async () => {
      try {
        setLoading(true);
        const result = await getJobById(id);

        if (!result || !result.job) {
          throw new Error("Job details are empty");
        }

        setJob(result.job);

        // Only check applications if user is a Seeker and we have a valid Firestore ID
        if (user && user.role === "Job Seeker" && !id.startsWith('adzuna_')) {
          const existingApplication = await checkExistingApplication(id, user.uid);
          if (existingApplication) {
            setAlreadyApplied(true);
            setApplicationDate(existingApplication.appliedAt);
          }
        }
      } catch (error) {
        console.error("Fetch error:", error);
        toast.error("Could not find this job. It may have expired.");
        navigateTo("/job/all-jobs"); 
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchJobData();
    }
  }, [id, isAuthorized, user]);

  const checkExistingApplication = async (jobId, userId) => {
    try {
      const { collection, query, where, getDocs } = await import(
        "firebase/firestore"
      );
      const { db } = await import("../../firebase");

      const applicationsQuery = query(
        collection(db, "applications"),
        where("jobId", "==", jobId),
        where("applicantId", "==", userId)
      );

      const snapshot = await getDocs(applicationsQuery);

      if (!snapshot.empty) {
        const appData = snapshot.docs[0].data();
        return {
          id: snapshot.docs[0].id,
          appliedAt: appData.appliedAt?.toDate?.() || appData.appliedAt,
        };
      }

      return null;
    } catch {
      return null;
    }
  };

  if (!isAuthorized) {
    navigateTo("/login");
    return null;
  }

  if (loading) {
    return (
      <section className="min-h-[60vh] flex items-center justify-center">
        <p className="text-gray-500 text-lg">Loading job details...</p>
      </section>
    );
  }

  const formatSalary = (job) => {
    if (job.fixedSalary) {
      return `₹${Number(job.fixedSalary).toLocaleString()}`;
    } else if (job.salaryFrom && job.salaryTo) {
      return `₹${Number(job.salaryFrom).toLocaleString()} - ₹${Number(
        job.salaryTo
      ).toLocaleString()}`;
    } else if (job.salaryMin && job.salaryMax) {
      return `₹${Number(job.salaryMin).toLocaleString()} - ₹${Number(
        job.salaryMax
      ).toLocaleString()}`;
    }
    return "Not specified";
  };

  const canApply =
    user &&
    user.role === "Job Seeker" &&
    job.source === "user" &&
    !alreadyApplied;
  const isAdzunaJob = job.source === "adzuna";

  return (
    <section className="bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 py-16">
        <div className="bg-white rounded-2xl shadow-sm p-8 space-y-6">
          <h3 className="text-3xl font-bold text-gray-900">Job Details</h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <p>
              <span className="font-medium text-gray-700">Title:</span>{" "}
              <span className="text-gray-600">{job.title}</span>
            </p>
            <p>
              <span className="font-medium text-gray-700">Category:</span>{" "}
              <span className="text-gray-600">{job.category}</span>
            </p>
            <p>
              <span className="font-medium text-gray-700">Country:</span>{" "}
              <span className="text-gray-600">{job.country}</span>
            </p>
            <p>
              <span className="font-medium text-gray-700">City:</span>{" "}
              <span className="text-gray-600">{job.city}</span>
            </p>
            <p className="sm:col-span-2">
              <span className="font-medium text-gray-700">Location:</span>{" "}
              <span className="text-gray-600">{job.location}</span>
            </p>
            <p>
              <span className="font-medium text-gray-700">Salary:</span>{" "}
              <span className="text-gray-600">{formatSalary(job)}</span>
            </p>
            <p>
              <span className="font-medium text-gray-700">
                Job Posted On:
              </span>{" "}
              <span className="text-gray-600">{job.jobPostedOn}</span>
            </p>
          </div>

          <div>
            <p className="font-medium text-gray-700 mb-2">Description</p>
            <div
              className="prose prose-sm max-w-none text-gray-600"
              dangerouslySetInnerHTML={{ __html: job.description }}
            />
          </div>

          {isAdzunaJob && (
            <div className="text-sm text-gray-500 italic">
              <p>
                Company:{" "}
                <span className="font-medium">
                  {job.companyName || "N/A"}
                </span>
              </p>
              <p>* This job is listed on Adzuna</p>
            </div>
          )}

          {/* Actions */}
          <div className="pt-6 border-t">
            {user && user.role === "Employer" ? (
              <p className="text-gray-400 text-sm">
                Employers cannot apply to jobs.
              </p>
            ) : alreadyApplied ? (
              <div className="rounded-xl bg-blue-50 border-l-4 border-blue-500 p-5 space-y-2">
                <p className="font-semibold text-blue-700">
                  ✓ Already Applied
                </p>
                <p className="text-sm text-gray-600">
                  You applied on{" "}
                  {applicationDate?.toLocaleDateString("en-US", {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })}
                </p>
                <Link
                  to="/applications/me"
                  className="inline-block mt-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 transition"
                >
                  View Your Applications
                </Link>
              </div>
            ) : isAdzunaJob ? (
              <a
                href={job.applyUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center rounded-xl bg-blue-700 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-800 transition"
              >
                Apply on Adzuna
              </a>
            ) : canApply ? (
              <Link
                to={`/application/${job._id}`}
                className="inline-flex items-center justify-center rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-700 transition"
              >
                Apply Now
              </Link>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
};

export default JobDetails;
