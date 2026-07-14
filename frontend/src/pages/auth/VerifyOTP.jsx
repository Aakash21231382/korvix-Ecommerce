import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast, { Toaster } from 'react-hot-toast';
import { FiMail } from 'react-icons/fi';

// API Import
import { authApi } from '../../api/authApi';
import logoImg from '../../assets/Korvix.png';

const VerifyOTP = () => {
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);

  const location = useLocation();
  const navigate = useNavigate();

  // Route state se email fetch kar rahe hain
  const email = location.state?.email;

  // Agar user direct URL type karke aata hai (bina email ke), toh wapas bhej do
  useEffect(() => {
    if (!email) {
      navigate('/register');
    }
  }, [email, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!otp || otp.length < 6) {
      return toast.error("Please enter a valid 6-digit OTP");
    }

    setLoading(true);
    const toastId = toast.loading("Verifying OTP...");

    try {
      const response = await authApi.verifyOtp({ email, otp });
      
      if (response.success) {
        toast.success("Email verified successfully!", { id: toastId });
        
        // Verification ke baad user ko Login page par bhej do
        setTimeout(() => navigate('/login'), 1500);
      }
    } catch (error) {
      const errorMsg = error.response?.data?.message || "Invalid OTP!";
      toast.error(errorMsg, { id: toastId });
    } finally {
      setLoading(false);
    }
  };

  const handleResendOTP = async () => {
    setResending(true);
    const toastId = toast.loading("Resending OTP...");

    try {
      const response = await authApi.resendOtp({ email });
      if (response.success) {
        toast.success("New OTP sent to your email!", { id: toastId });
      }
    } catch (error) {
      const errorMsg = error.response?.data?.message || "Failed to resend OTP";
      toast.error(errorMsg, { id: toastId });
    } finally {
      setResending(false);
    }
  };

  // Agar email nahi hai (jab tak useEffect redirect kare), tab tak kuch mat dikhao
  if (!email) return null;

  return (
    <div className="min-vh-100 d-flex align-items-center justify-content-center bg-light py-5">
      <Toaster position="top-center" reverseOrder={false} />

      <motion.div 
        className="card shadow-lg border-0 rounded-4 text-center" 
        style={{ width: '100%', maxWidth: '420px' }}
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4 }}
      >
        <div className="card-body p-4 p-md-5">
          
          <div className="mb-4">
            <div className="d-inline-flex align-items-center justify-content-center bg-primary bg-opacity-10 text-primary rounded-circle mb-3" style={{ width: '60px', height: '60px' }}>
              <FiMail size={28} />
            </div>
            <div className="mb-3">
              <Link to="/" className="text-decoration-none d-inline-block">
                <img src={logoImg} alt="Korvix" style={{ height: 38, width: 'auto', objectFit: 'contain' }} />
              </Link>
            </div>
            <h3 className="fw-bold text-dark mb-2">Verify Your Email</h3>
            <p className="text-muted mb-0">
              We have sent a 6-digit OTP to <br/>
              <span className="fw-semibold text-dark">{email}</span>
            </p>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="mb-4">
              <input 
                type="text" 
                className="form-control form-control-lg text-center fw-bold text-primary shadow-none" 
                placeholder="• • • • • •"
                maxLength="6"
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))} // Sirf numbers allow karega
                disabled={loading}
                style={{ fontSize: '1.5rem', letterSpacing: '8px', border: '2px solid #e9ecef' }}
              />
            </div>

            <button 
              type="submit" 
              className="btn btn-primary btn-lg w-100 fw-medium"
              disabled={loading || otp.length < 6}
            >
              {loading ? (
                <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
              ) : null}
              {loading ? "Verifying..." : "Verify OTP"}
            </button>
          </form>

          <div className="mt-4 pt-3 border-top">
            <p className="text-muted mb-0">
              Didn't receive the code?{' '}
              <button 
                onClick={handleResendOTP} 
                disabled={resending}
                className="btn btn-link text-decoration-none fw-semibold p-0 border-0"
              >
                {resending ? "Sending..." : "Resend OTP"}
              </button>
            </p>
            <div className="mt-3">
              <Link to="/register" className="text-decoration-none text-muted" style={{ fontSize: '14px' }}>
                Change Email Address
              </Link>
            </div>
          </div>

        </div>
      </motion.div>
    </div>
  );
};

export default VerifyOTP;