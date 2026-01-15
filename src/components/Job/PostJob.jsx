import React, { useContext, useState } from "react";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import { Context } from "../../main";
import { postJob } from "../../services/jobService";
import JOB_CATEGORIES from "../../constants/jobCategories";
import RichTextEditor from "../Common/RichTextEditor";

const PostJob = () => {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [country, setCountry] = useState("");
  const [city, setCity] = useState("");
  const [location, setLocation] = useState("");
  const [salaryFrom, setSalaryFrom] = useState("");
  const [salaryTo, setSalaryTo] = useState("");
  const [fixedSalary, setFixedSalary] = useState("");
  const [salaryType, setSalaryType] = useState("default");
  const [loading, setLoading] = useState(false);

  const { isAuthorized, user } = useContext(Context);
  const navigateTo = useNavigate();

  const handleJobPost = async (e) => {
    e.preventDefault();

    if (!title || !description || !category || !country || !city || !location) {
      toast.error("Please fill in all required fields");
      return;
    }

    if (salaryType === "default") {
      toast.error("Please select salary type");
      return;
    }

    if (salaryType === "Fixed Salary" && !fixedSalary) {
      toast.error("Please enter fixed salary");
      return;
    }

    if (salaryType === "Ranged Salary" && (!salaryFrom || !salaryTo)) {
      toast.error("Please enter salary range");
      return;
    }

    setLoading(true);

    try {
      const jobData = {
        title,
        description,
        category,
        country,
        city,
        location,
        ...(salaryType === "Fixed Salary"
          ? { fixedSalary: Number(fixedSalary) }
          : {
            salaryFrom: Number(salaryFrom),
            salaryTo: Number(salaryTo),
          }),
      };

      const result = await postJob(
        jobData,
        user.uid,
        user.email,
        user.name
      );

      toast.success(result.message);

      setTitle("");
      setDescription("");
      setCategory("");
      setCountry("");
      setCity("");
      setLocation("");
      setSalaryFrom("");
      setSalaryTo("");
      setFixedSalary("");
      setSalaryType("default");

      navigateTo("/job/me");
    } catch (error) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  if (!isAuthorized || (user && user.role !== "Employer")) {
    navigateTo("/");
    return null;
  }

  return (
    <section className="bg-gray-50 min-h-screen">
      <div className="max-w-4xl mx-auto px-4 py-16">
        <div className="bg-white rounded-2xl shadow-sm p-8">
          <h3 className="text-3xl font-bold text-gray-900 mb-8">
            Post a New Job
          </h3>

          <form onSubmit={handleJobPost} className="space-y-6">
            {/* Title & Category */}
            <div className="grid md:grid-cols-2 gap-4">
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Job Title"
                className="input"
                required
              />
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="input"
                required
              >
                <option value="">Select Category</option>
                {JOB_CATEGORIES.map((cat, index) => (
                  <option key={index} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            {/* Country & City */}
            <div className="grid md:grid-cols-2 gap-4">
              <input
                type="text"
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                placeholder="Country"
                className="input"
                required
              />
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="City"
                className="input"
                required
              />
            </div>

            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Complete Location"
              className="input"
              required
            />

            {/* Salary */}
            <div className="space-y-3">
              <select
                value={salaryType}
                onChange={(e) => setSalaryType(e.target.value)}
                className="input"
              >
                <option value="default">Select Salary Type</option>
                <option value="Fixed Salary">Fixed Salary</option>
                <option value="Ranged Salary">Ranged Salary</option>
              </select>

              {salaryType === "Fixed Salary" && (
                <input
                  type="number"
                  placeholder="Fixed Salary"
                  value={fixedSalary}
                  onChange={(e) => setFixedSalary(e.target.value)}
                  className="input"
                />
              )}

              {salaryType === "Ranged Salary" && (
                <div className="grid grid-cols-2 gap-4">
                  <input
                    type="number"
                    placeholder="Salary From"
                    value={salaryFrom}
                    onChange={(e) => setSalaryFrom(e.target.value)}
                    className="input"
                  />
                  <input
                    type="number"
                    placeholder="Salary To"
                    value={salaryTo}
                    onChange={(e) => setSalaryTo(e.target.value)}
                    className="input"
                  />
                </div>
              )}
            </div>

            {/* Description */}
            <div>
              <label className="block mb-2 font-medium text-gray-700">
                Job Description
              </label>
              <RichTextEditor
                value={description}
                onChange={setDescription}
                placeholder="Describe responsibilities, requirements, benefits, etc."
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-blue-600 py-3 text-white font-semibold hover:bg-blue-700 transition disabled:opacity-50"
            >
              {loading ? "Posting Job..." : "Create Job"}
            </button>
          </form>
        </div>
      </div>

      {/* shared input style */}
      <style>{`
        .input {
          width: 100%;
          border: 1px solid #d1d5db;
          border-radius: 0.75rem;
          padding: 0.65rem 0.75rem;
          font-size: 0.95rem;
        }
        .input:focus {
          outline: none;
          border-color: #2563eb;
          box-shadow: 0 0 0 2px rgba(37,99,235,0.15);
        }
      `}</style>
    </section>
  );
};

export default PostJob;
