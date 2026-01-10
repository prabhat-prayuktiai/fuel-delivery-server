const jwt = require('jsonwebtoken');
const prisma = require('../lib/prisma');

// Map DB role 'admin' to public API 'owner' where needed
function mapPublicRole(dbRole) {
  if (dbRole === 'admin') return 'owner';
  return dbRole;
}

const pgProtect = async (req, res, next) => {
  try {
    let token;
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }
    if (!token) {
      return res.status(401).json({ success: false, message: 'Unauthorized' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key');

    // Prefer user id in token; fallback to phone number bridge from legacy tokens
    let user = null;
    if (decoded.userId && typeof decoded.userId === 'number') {
      user = await prisma.user.findUnique({ where: { id: decoded.userId } });
    }
    if (!user && decoded.phoneNumber) {
      user = await prisma.user.findUnique({ where: { phoneNumber: decoded.phoneNumber } });
    }
    if (!user) {
      return res.status(401).json({ success: false, message: 'User not found' });
    }

    req.pgUser = user;
    req.pgUserPublicRole = mapPublicRole(user.role);
    next();
  } catch (err) {
    return res.status(401).json({ success: false, message: 'Invalid token' });
  }
};

const restrictToRoles = (...roles) => {
  return (req, res, next) => {
    const role = req.pgUserPublicRole || 'customer';
    if (!roles.includes(role)) {
      return res.status(403).json({ success: false, message: 'Forbidden' });
    }
    next();
  };
};

module.exports = { pgProtect, restrictToRoles };


