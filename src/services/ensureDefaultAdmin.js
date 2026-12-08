const User = require('../models/User');
const { hashPassword, comparePassword } = require('../utils/password');

const ADMIN_EMAIL = 'ukashacoder@gmail.com';
const ADMIN_PASSWORD = 'Admin@123';
const ADMIN_NAME = 'Admin';

/**
 * Keep one super admin ready for email + password login.
 * No invite, OTP, or bootstrap step.
 */
async function ensureDefaultAdmin() {
  const email = ADMIN_EMAIL.toLowerCase();
  let user = await User.findOne({ email }).select('+passwordHash');

  if (!user) {
    await User.create({
      name: ADMIN_NAME,
      email,
      role: 'super_admin',
      department: 'other',
      status: 'active',
      passwordHash: await hashPassword(ADMIN_PASSWORD),
      passwordSetAt: new Date(),
    });
    console.log(`[admin] ready ${email}`);
    return;
  }

  const passwordMatches = user.passwordHash
    ? await comparePassword(ADMIN_PASSWORD, user.passwordHash)
    : false;

  user.name = user.name || ADMIN_NAME;
  user.role = 'super_admin';
  user.status = 'active';
  user.accessExpiresAt = null;

  if (!passwordMatches) {
    user.passwordHash = await hashPassword(ADMIN_PASSWORD);
    user.passwordSetAt = new Date();
  } else if (!user.passwordSetAt) {
    user.passwordSetAt = new Date();
  }

  await user.save();
  console.log(`[admin] ready ${email}`);
}

module.exports = ensureDefaultAdmin;
