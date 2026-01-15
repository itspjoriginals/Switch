import React from "react";
import { useContext } from "react";
import { Context } from "../../main";
import { Navigate } from "react-router-dom";
import HeroSection from "./HeroSection";
import HowItWorks from "./HowItWorks";
import PopularCategories from "./PopularCategories";
import PopularCompanies from "./PopularCompanies";

const Home = () => {
  const { isAuthorized } = useContext(Context);

  if (!isAuthorized) {
    return <Navigate to={"/login"} />;
  }

  return (
    <main className="min-h-screen bg-white">
      {/* Hero */}
      <HeroSection />

      {/* How it works */}
      <HowItWorks />

      {/* Categories */}
      <PopularCategories />

      {/* Companies */}
      <PopularCompanies />
    </main>
  );
};

export default Home;
