// backend/src/modules/auth/auth.service.js
const User = require('../users/user.model');
const jwt = require('jsonwebtoken');

class AuthService {
  // Verify user by ID
  async verifyUser(userId) {
    try {
      const user = await User.findById(userId).select('-password');
      if (!user) return null;
      if (!user.isActive) return null;
      return user;
    } catch (error) {
      throw error;
    }
  }

  // Check if email exists
  async emailExists(email) {
    const user = await User.findOne({ email });
    return !!user;
  }

  // Validate user credentials
  async validateCredentials(email, password) {
    const user = await User.findOne({ email }).select('+password');
    if (!user) return null;

    const isValid = await user.matchPassword(password);
    if (!isValid) return null;

    return user;
  }

  // Generate auth response
  generateAuthResponse(user, token) {
    return {
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        branch: user.branch,
        isActive: user.isActive,
      },
    };
  }

  // Update last login
  async updateLastLogin(userId) {
    await User.findByIdAndUpdate(userId, { lastLogin: Date.now() });
  }
}

module.exports = new AuthService();