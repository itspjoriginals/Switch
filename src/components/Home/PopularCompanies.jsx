import React from "react";
import { FaMicrosoft, FaApple } from "react-icons/fa";
import { SiTesla } from "react-icons/si";

const PopularCompanies = () => {
  const companies = [
    {
      id: 1,
      title: "Microsoft",
      location: "Millennium City Centre, Gurugram",
      openPositions: 10,
      icon: <FaMicrosoft />,
    },
    {
      id: 2,
      title: "Tesla",
      location: "Millennium City Centre, Gurugram",
      openPositions: 5,
      icon: <SiTesla />,
    },
    {
      id: 3,
      title: "Apple",
      location: "Millennium City Centre, Gurugram",
      openPositions: 20,
      icon: <FaApple />,
    },
  ];

  return (
    <section className="bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-16 lg:py-20">
        {/* Heading */}
        <div className="mb-12 text-center">
          <h3 className="text-3xl md:text-4xl font-bold text-gray-900">
            Top Companies
          </h3>
          <p className="mt-3 text-gray-600 max-w-2xl mx-auto">
            Work with leading organizations hiring top talent across roles.
          </p>
        </div>

        {/* Companies Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {companies.map((element) => (
            <div
              key={element.id}
              className="flex flex-col justify-between rounded-2xl bg-white p-6 shadow-sm hover:shadow-md transition-all duration-300"
            >
              <div className="flex items-center gap-4">
                <div className="flex items-center justify-center w-14 h-14 rounded-xl bg-blue-100 text-blue-600 text-3xl">
                  {element.icon}
                </div>

                <div>
                  <p className="text-lg font-semibold text-gray-900">
                    {element.title}
                  </p>
                  <p className="text-sm text-gray-500">
                    {element.location}
                  </p>
                </div>
              </div>

              <button className="mt-6 w-full rounded-xl border border-blue-600 text-blue-600 py-2.5 font-medium hover:bg-blue-600 hover:text-white transition-colors duration-300">
                Open Positions {element.openPositions}
              </button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default PopularCompanies;
