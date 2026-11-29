import Resume from '../models/Resume.js';
import User from '../models/User.js';

export const getAllUsers = async (req, res, next) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });

    // Attach a real resume count per user rather than a static field.
    const usersWithCounts = await Promise.all(
      users.map(async (user) => {
        const resumeCount = await Resume.countDocuments({ userId: user._id });
        return {
          _id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          createdAt: user.createdAt,
          resumeCount
        };
      })
    );

    return res.status(200).json({ success: true, users: usersWithCounts, total: usersWithCounts.length });
  } catch (error) {
    next(error);
  }
};

export const createUser = async (req, res, next) => {
  try {
    const { name, email, password, role = 'user' } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: 'name, email and password are required' });
    }

    const existing = await User.findOne({ email: email.toLowerCase().trim() });
    if (existing) {
      return res.status(409).json({ success: false, message: 'User with this email already exists' });
    }

    const normalizedRole = ['user', 'author', 'admin'].includes(role) ? role : 'user';
    const safeRole = normalizedRole === 'admin' && req.user?.role !== 'admin' ? 'user' : normalizedRole;

    const user = await User.create({
      name: String(name).trim(),
      email: String(email).trim().toLowerCase(),
      password: await import('bcryptjs').then(({ default: bcrypt }) => bcrypt.hash(password, 10)),
      role: safeRole
    });

    return res.status(201).json({ success: true, user: { _id: user._id, name: user.name, email: user.email, role: user.role, createdAt: user.createdAt } });
  } catch (error) {
    next(error);
  }
};

export const updateUser = async (req, res, next) => {
  try {
    const userId = req.params.id;
    const updates = req.body || {};

    const allowed = ['name', 'email', 'role', 'password'];
    const updateObj = {};
    Object.keys(updates).forEach((k) => {
      if (allowed.includes(k)) updateObj[k] = updates[k];
    });

    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    if (updateObj.role && updateObj.role !== user.role) {
      if (String(userId) === String(req.user._id)) {
        return res.status(403).json({ success: false, message: 'You cannot change your own role' });
      }
      if (!['user', 'author', 'admin'].includes(updateObj.role)) {
        return res.status(400).json({ success: false, message: 'Invalid role selected' });
      }
    }

    if (updateObj.password) {
      updateObj.password = await import('bcryptjs').then(({ default: bcrypt }) => bcrypt.hash(updateObj.password, 10));
    }

    Object.assign(user, updateObj);
    await user.save();

    return res.status(200).json({ success: true, user: { _id: user._id, name: user.name, email: user.email, role: user.role } });
  } catch (error) {
    next(error);
  }
};

export const deleteUser = async (req, res, next) => {
  try {
    const userId = req.params.id;
    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    await User.deleteOne({ _id: userId });
    return res.status(200).json({ success: true, message: 'User deleted' });
  } catch (error) {
    next(error);
  }
};
