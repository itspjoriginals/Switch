import React from "react";
import { FaUserPlus } from "react-icons/fa";
import { MdFindInPage } from "react-icons/md";
import { IoMdSend } from "react-icons/io";

const HowItWorks = () => {
  return (
    <section className="bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-16 lg:py-20">
        {/* Heading */}
        <div className="text-center mb-12">
          <h3 className="text-3xl md:text-4xl font-bold text-gray-900">
            How Career Connect Works
          </h3>
          <p className="mt-3 text-gray-600 max-w-2xl mx-auto">
            A simple, transparent process to connect job seekers and employers
            efficiently.
          </p>
        </div>

        {/* Steps */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Step 1 */}
          <div className="group bg-white rounded-2xl p-8 shadow-sm hover:shadow-md transition-all duration-300 text-center">
            <div className="mx-auto mb-5 flex items-center justify-center w-14 h-14 rounded-xl bg-blue-100 text-blue-600 text-2xl group-hover:scale-105 transition-transform">
              <FaUserPlus />
            </div>
            <p className="text-lg font-semibold text-gray-900 mb-2">
              Create Account
            </p>
            <p className="text-sm text-gray-600 leading-relaxed">
              Lorem, ipsum dolor sit amet consectetur adipisicing elit.
              Consequuntur, culpa.
            </p>
          </div>

          {/* Step 2 */}
          <div className="group bg-white rounded-2xl p-8 shadow-sm hover:shadow-md transition-all duration-300 text-center">
            <div className="mx-auto mb-5 flex items-center justify-center w-14 h-14 rounded-xl bg-blue-100 text-blue-600 text-2xl group-hover:scale-105 transition-transform">
              <MdFindInPage />
            </div>
            <p className="text-lg font-semibold text-gray-900 mb-2">
              Find a Job / Post a Job
            </p>
            <p className="text-sm text-gray-600 leading-relaxed">
              Lorem, ipsum dolor sit amet consectetur adipisicing elit.
              Consequuntur, culpa.
            </p>
          </div>

          {/* Step 3 */}
          <div className="group bg-white rounded-2xl p-8 shadow-sm hover:shadow-md transition-all duration-300 text-center">
            <div className="mx-auto mb-5 flex items-center justify-center w-14 h-14 rounded-xl bg-blue-100 text-blue-600 text-2xl group-hover:scale-105 transition-transform">
              <IoMdSend />
            </div>
            <p className="text-lg font-semibold text-gray-900 mb-2">
              Apply / Recruit Candidates
            </p>
            <p className="text-sm text-gray-600 leading-relaxed">
              Lorem, ipsum dolor sit amet consectetur adipisicing elit.
              Consequuntur, culpa.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;
