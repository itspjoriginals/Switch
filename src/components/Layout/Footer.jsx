import React, { useContext } from "react";
import { Context } from "../../main";
import { Link } from "react-router-dom";
import { FaGithub, FaLinkedin } from "react-icons/fa";
import { SiLeetcode } from "react-icons/si";
import { RiInstagramFill } from "react-icons/ri";

function Footer() {
  const { isAuthorized } = useContext(Context);

  return (
    <footer
      className={`${isAuthorized ? "block" : "hidden"
        } bg-gray-900 text-gray-300`}
    >
      <div className="max-w-7xl mx-auto px-4 py-10">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          {/* Copyright */}
          <p className="text-sm text-gray-400 text-center md:text-left">
            © All Rights Reserved by{" "}
            <span className="text-white font-medium">
              Switch By Prashant Jha
            </span>
            .
          </p>

          {/* Social Links */}
          <div className="flex items-center gap-5">
            <Link
              to={"https://github.com/itspjoriginals"}
              target="github"
              className="text-xl hover:text-white transition-colors"
              aria-label="GitHub"
            >
              <FaGithub />
            </Link>

            <Link
              to={"https://leetcode.com/itspjoriginals"}
              target="leetcode"
              className="text-xl hover:text-white transition-colors"
              aria-label="LeetCode"
            >
              <SiLeetcode />
            </Link>

            <Link
              to={"http://linkedin.com/in/itspjoriginals"}
              target="linkedin"
              className="text-xl hover:text-white transition-colors"
              aria-label="LinkedIn"
            >
              <FaLinkedin />
            </Link>

            <Link
              to={"https://www.instagram.com/itspjoriginals/"}
              target="instagram"
              className="text-xl hover:text-white transition-colors"
              aria-label="Instagram"
            >
              <RiInstagramFill />
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
