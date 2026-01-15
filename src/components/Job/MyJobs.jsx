import React, { useContext, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { FaCheck } from "react-icons/fa6";
import { RxCross2 } from "react-icons/rx";
import { Context } from "../../main";
import { useNavigate } from "react-router-dom";
import {
  subscribeToMyJobs,
  updateJob,
  deleteJob,
} from "../../services/jobService";
import JOB_CATEGORIES from "../../constants/jobCategories";

const MyJobs = () => {
  const [myJobs, setMyJobs] = useState([]);
  const [editingMode, setEditingMode] = useState(null);
  const [loading, setLoading] = useState(false);
  const { isAuthorized, user } = useContext(Context);
  const navigateTo = useNavigate();

  useEffect(() => {
    if (!isAuthorized || !user || user.role !== "Employer") {
      navigateTo("/");
      return;
    }

    const unsubscribe = subscribeToMyJobs(user.uid, (jobs) => {
      setMyJobs(jobs);
    });

    return () => unsubscribe();
  }, [isAuthorized, user]);

  if (!isAuthorized || (user && user.role !== "Employer")) {
    navigateTo("/");
    return null;
  }

  const handleEnableEdit = (jobId) => setEditingMode(jobId);
  const handleDisableEdit = () => setEditingMode(null);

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
      setMyJobs((prev) => prev.filter((job) => job._id !== jobId));
    } catch (error) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (jobId, field, value) => {
    setMyJobs((prev) =>
      prev.map((job) =>
        job._id === jobId ? { ...job, [field]: value } : job
      )
    );
  };

  return (
    <section className="bg-gray-50 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 py-16">
        <div className="mb-10 text-center">
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900">
            Your Posted Jobs
          </h1>
          <p className="mt-3 text-gray-600">
            Manage, edit, or remove jobs you’ve posted.
          </p>
        </div>

        {myJobs.length > 0 ? (
          <div className="space-y-6">
            {myJobs.map((element) => (
              <div
                key={element._id}
                className="bg-white rounded-2xl shadow-sm p-6 hover:shadow-md transition"
              >
                {/* Short Fields */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
                  {[
                    ["Title", "title"],
                    ["Country", "country"],
                    ["City", "city"],
                  ].map(([label, field]) => (
                    <div key={field}>
                      <label className="block mb-1 font-medium text-gray-700">
                        {label}
                      </label>
                      <input
                        type="text"
                        disabled={editingMode !== element._id}
                        value={element[field] || ""}
                        onChange={(e) =>
                          handleInputChange(
                            element._id,
                            field,
                            e.target.value
                          )
                        }
                        className="w-full rounded-lg border border-gray-300 px-3 py-2 disabled:bg-gray-100"
                      />
                    </div>
                  ))}

                  <div>
                    <label className="block mb-1 font-medium text-gray-700">
                      Category
                    </label>
                    <select
                      value={element.category || ""}
                      disabled={editingMode !== element._id}
                      onChange={(e) =>
                        handleInputChange(
                          element._id,
                          "category",
                          e.target.value
                        )
                      }
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 disabled:bg-gray-100"
                    >
                      {JOB_CATEGORIES.map((cat, index) => (
                        <option key={index} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block mb-1 font-medium text-gray-700">
                      Salary
                    </label>
                    {element.fixedSalary ? (
                      <input
                        type="number"
                        disabled={editingMode !== element._id}
                        value={element.fixedSalary || ""}
                        onChange={(e) =>
                          handleInputChange(
                            element._id,
                            "fixedSalary",
                            e.target.value
                          )
                        }
                        className="w-full rounded-lg border border-gray-300 px-3 py-2 disabled:bg-gray-100"
                      />
                    ) : (
                      <div className="flex gap-2">
                        <input
                          type="number"
                          disabled={editingMode !== element._id}
                          value={element.salaryFrom || ""}
                          onChange={(e) =>
                            handleInputChange(
                              element._id,
                              "salaryFrom",
                              e.target.value
                            )
                          }
                          className="w-full rounded-lg border border-gray-300 px-3 py-2 disabled:bg-gray-100"
                        />
                        <input
                          type="number"
                          disabled={editingMode !== element._id}
                          value={element.salaryTo || ""}
                          onChange={(e) =>
                            handleInputChange(
                              element._id,
                              "salaryTo",
                              e.target.value
                            )
                          }
                          className="w-full rounded-lg border border-gray-300 px-3 py-2 disabled:bg-gray-100"
                        />
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="block mb-1 font-medium text-gray-700">
                      Expired
                    </label>
                    <select
                      value={element.expired || false}
                      disabled={editingMode !== element._id}
                      onChange={(e) =>
                        handleInputChange(
                          element._id,
                          "expired",
                          e.target.value === "true"
                        )
                      }
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 disabled:bg-gray-100"
                    >
                      <option value={true}>TRUE</option>
                      <option value={false}>FALSE</option>
                    </select>
                  </div>
                </div>

                {/* Long Fields */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
                  {[
                    ["Description", "description"],
                    ["Location", "location"],
                  ].map(([label, field]) => (
                    <div key={field}>
                      <label className="block mb-1 font-medium text-gray-700">
                        {label}
                      </label>
                      <textarea
                        rows={4}
                        disabled={editingMode !== element._id}
                        value={element[field] || ""}
                        onChange={(e) =>
                          handleInputChange(
                            element._id,
                            field,
                            e.target.value
                          )
                        }
                        className="w-full rounded-lg border border-gray-300 px-3 py-2 disabled:bg-gray-100"
                      />
                    </div>
                  ))}
                </div>

                {/* Actions */}
                <div className="flex flex-wrap items-center justify-between gap-4 mt-6 border-t pt-4">
                  <div className="flex gap-2">
                    {editingMode === element._id ? (
                      <>
                        <button
                          onClick={() => handleUpdateJob(element._id)}
                          disabled={loading}
                          className="inline-flex items-center justify-center rounded-lg bg-green-600 px-4 py-2 text-white hover:bg-green-700 transition disabled:opacity-50"
                        >
                          <FaCheck />
                        </button>
                        <button
                          onClick={handleDisableEdit}
                          disabled={loading}
                          className="inline-flex items-center justify-center rounded-lg bg-gray-300 px-4 py-2 text-gray-800 hover:bg-gray-400 transition disabled:opacity-50"
                        >
                          <RxCross2 />
                        </button>
                      </>
                    ) : (
                      <button
                        onClick={() => handleEnableEdit(element._id)}
                        disabled={loading}
                        className="rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 transition disabled:opacity-50"
                      >
                        Edit
                      </button>
                    )}
                  </div>

                  <button
                    onClick={() => handleDeleteJob(element._id)}
                    disabled={loading}
                    className="rounded-lg bg-red-600 px-4 py-2 text-white hover:bg-red-700 transition disabled:opacity-50"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-24">
            <p className="text-gray-500 text-lg">
              You haven’t posted any jobs yet.
            </p>
          </div>
        )}
      </div>
    </section>
  );
};

export default MyJobs;
