/**
 * Frontend validators — must match backend validation rules exactly
 */

export const validateEmail = (email) => {
  if (!email?.trim()) return 'Email is required';
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!re.test(email)) return 'Enter a valid email address';
  return null;
};

export const validatePhone = (phone) => {
  if (!phone?.trim()) return 'Phone number is required';
  const re = /^[6-9]\d{9}$/;
  if (!re.test(phone.replace(/\s/g, '')))
    return 'Enter a valid 10-digit Indian mobile number';
  return null;
};

export const validatePassword = (password) => {
  if (!password) return 'Password is required';
  if (password.length < 8)           return 'Password must be at least 8 characters';
  if (!/[A-Z]/.test(password))       return 'Must contain at least one uppercase letter';
  if (!/[a-z]/.test(password))       return 'Must contain at least one lowercase letter';
  if (!/[0-9]/.test(password))       return 'Must contain at least one number';
  if (!/[!@#$%^&*]/.test(password))  return 'Must contain at least one special character (!@#$%^&*)';
  return null;
};

export const validateName = (name) => {
  if (!name?.trim()) return 'Name is required';
  if (name.trim().length < 3)  return 'Name must be at least 3 characters';
  if (name.trim().length > 50) return 'Name must be 50 characters or less';
  return null;
};

export const validatePincode = (pincode) => {
  if (!pincode?.trim()) return 'Pincode is required';
  if (!/^\d{6}$/.test(pincode.trim())) return 'Enter a valid 6-digit pincode';
  return null;
};

export const validateOTP = (otp) => {
  if (!otp?.trim()) return 'OTP is required';
  if (!/^\d{6}$/.test(otp.trim())) return 'OTP must be 6 digits';
  return null;
};

export const validateRequired = (value, fieldName = 'This field') => {
  if (!value || (typeof value === 'string' && !value.trim()))
    return `${fieldName} is required`;
  return null;
};

/** Bulk validate — returns first error or null */
export const validateAll = (...checks) => {
  for (const check of checks) {
    if (check) return check;
  }
  return null;
};
