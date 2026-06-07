function validatePassword(password) {
  if (!password || password.length < 8 || password.length > 16) {
    return { isValid: false, message: 'Password must be between 8 and 16 characters' };
  }
  if (!/[A-Z]/.test(password)) {
    return { isValid: false, message: 'Password must contain at least one uppercase letter' };
  }
  // Standard special characters
  const specialCharRegex = /[^A-Za-z0-9]/;
  if (!specialCharRegex.test(password)) {
    return { isValid: false, message: 'Password must contain at least one special character' };
  }
  return { isValid: true };
}

function validateEmail(email) {
  if (!email) return false;
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

function validateName(name) {
  if (!name) return false;
  return name.length >= 20 && name.length <= 60;
}

function validateAddress(address) {
  if (address === undefined || address === null) return false;
  return address.length <= 400;
}

module.exports = {
  validatePassword,
  validateEmail,
  validateName,
  validateAddress
};
