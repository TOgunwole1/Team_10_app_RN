const { Profile, User } = require('../models');

exports.getProfile = async (req, res, next) => {
  try {
    const profile = await Profile.findOne({
      where: { userId: req.params.userId },
      include: [{ model: User, as: 'user', attributes: ['id', 'username', 'email', 'role'] }],
    });
    if (!profile) return res.status(404).json({ error: 'Profile not found' });
    res.json({ profile });
  } catch (err) {
    next(err);
  }
};

exports.updateProfile = async (req, res, next) => {
  try {
    const profile = await Profile.findOne({ where: { userId: req.user.id } });
    if (!profile) return res.status(404).json({ error: 'Profile not found' });

    const { displayName, bio, websiteUrl, location } = req.body;
    Object.assign(profile, {
      displayName: displayName ?? profile.displayName,
      bio: bio ?? profile.bio,
      websiteUrl: websiteUrl ?? profile.websiteUrl,
      location: location ?? profile.location,
    });
    await profile.save();
    res.json({ profile });
  } catch (err) {
    next(err);
  }
};

exports.uploadAvatar = async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
    const profile = await Profile.findOne({ where: { userId: req.user.id } });
    if (!profile) return res.status(404).json({ error: 'Profile not found' });

    profile.avatarUrl = `/uploads/images/${req.file.filename}`;
    await profile.save();
    res.json({ profile });
  } catch (err) {
    next(err);
  }
};
