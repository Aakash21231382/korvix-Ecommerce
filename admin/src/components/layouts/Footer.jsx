import React from 'react';

const Footer = () => {
  return (
    <footer className="bg-transparent text-center py-4 mt-auto">
      <p className="mb-0 text-muted small fw-medium">
        &copy; {new Date().getFullYear()} Korvix Admin Portal. All rights reserved.
      </p>
    </footer>
  );
};

export default Footer;