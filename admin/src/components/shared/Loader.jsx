

import React from "react";
import { motion } from "framer-motion";

import logoImg from "../../assets/Korvix.png";

const Loader = ({ text = "Loading..." }) => {
  return (
    <div className="loader-overlay">
      <motion.div
        className="loader-circle"
        animate={{
          y: [0, -10, 0],
          scale: [1, 1.03, 1],
        }}
        transition={{
          duration: 2,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      >
        <motion.img
          src={logoImg}
          alt="Logo"
          className="loader-logo"
          animate={{
            scale: [1, 1.08, 1],
          }}
          transition={{
            duration: 1.5,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      </motion.div>

     
    </div>
  );
};

export default Loader;
