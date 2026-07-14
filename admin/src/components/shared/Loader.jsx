import React from 'react';
import logoImg from '../../assets/Korvix.png';

const Loader = ({ fullScreen = false }) => {
  const loaderContent = (
    <div className="d-flex flex-column justify-content-center align-items-center gap-3" style={{ minHeight: fullScreen ? '100vh' : '200px' }}>
      <img
        src={logoImg}
        alt="Korvix"
        style={{
          height: 44,
          width: 'auto',
          objectFit: 'contain',
          animation: 'pulse 1.2s ease-in-out infinite',
        }}
      />
      <div className="spinner-border text-primary" role="status" style={{ width: '2.5rem', height: '2.5rem' }}>
        <span className="visually-hidden">Loading...</span>
      </div>
      <style>{`@keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.35} }`}</style>
    </div>
  );

  if (fullScreen) {
    return (
      <div className="position-fixed top-0 start-0 w-100 h-100 bg-white" style={{ zIndex: 9999, opacity: 0.95 }}>
        {loaderContent}
      </div>
    );
  }

  return loaderContent;
};

export default Loader;