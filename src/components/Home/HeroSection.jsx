import React from "react";
import { FaBuilding, FaSuitcase, FaUsers, FaUserPlus } from "react-icons/fa";

const HeroSection = () => {
  const details = [
    {
      id: 1,
      title: "1,23,441",
      subTitle: "Live Jobs",
      icon: <FaSuitcase />,
    },
    {
      id: 2,
      title: "91,220",
      subTitle: "Companies",
      icon: <FaBuilding />,
    },
    {
      id: 3,
      title: "2,34,200",
      subTitle: "Job Seekers",
      icon: <FaUsers />,
    },
    {
      id: 4,
      title: "1,03,761",
      subTitle: "Employers",
      icon: <FaUserPlus />,
    },
  ];

  return (
    <section className="relative bg-gradient-to-b from-blue-50 to-white">
      {/* Main Hero */}
      <div className="max-w-7xl mx-auto px-4 py-16 lg:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* Text */}
          <div className="space-y-6">
            <h1 className="text-4xl md:text-5xl font-bold text-gray-900 leading-tight">
              Find a job that suits
              <br />
              <span className="text-blue-600">your interests and skills</span>
            </h1>

            <p className="text-gray-600 text-base md:text-lg max-w-xl">
              Discover job opportunities that match your skills and passions.
              Connect with employers seeking talent like yours for rewarding
              careers.
            </p>
          </div>

          {/* Image */}
          <div className="flex justify-center lg:justify-end">
            <img
              src="/heroS.jpg"
              alt="hero"
              className="w-full max-w-md lg:max-w-lg rounded-2xl shadow-lg object-cover"
            />
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="bg-white">
        <div className="max-w-7xl mx-auto px-4 pb-16">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {details.map((element) => (
              <div
                key={element.id}
                className="flex items-center gap-4 p-6 rounded-2xl bg-white shadow-sm hover:shadow-md transition-all duration-300"
              >
                <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-blue-100 text-blue-600 text-xl">
                  {element.icon}
                </div>

                <div>
                  <p className="text-2xl font-bold text-gray-900">
                    {element.title}
                  </p>
                  <p className="text-sm text-gray-500">
                    {element.subTitle}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
