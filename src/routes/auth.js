const router = require('express').Router();
const { User } = require('../models');
const { signToken, auth } = require('../middleware');
const { HttpError, asyncHandler } = require('../utils/http');
const { validate, v } = require('../utils/validate');
const { cleanText } = require('../utils/content');

const session = (user) => ({ token: signToken(user), user });

router.post(
  '/register',
  asyncHandler(async (req, res) => {
    const body = req.body || {};
    validate(body, { name: v.text('Name', 2, 60), email: v.email, password: v.password });
    const email = body.email.trim().toLowerCase();
    if (await User.exists({ email })) throw new HttpError(409, 'An account with this email already exists', { email: 'Email already registered' });
    // role is never taken from the request: public sign-ups are always regular users
    const user = await User.create({ name: cleanText(body.name), email, password: body.password });
    res.status(201).json(session(user));
  })
);

router.post(
  '/login',
  asyncHandler(async (req, res) => {
    const { email, password } = req.body || {};
    if (typeof email !== 'string' || typeof password !== 'string') throw new HttpError(400, 'Email and password are required');
    const user = await User.findOne({ email: email.trim().toLowerCase() }).select('+password');
    // same message for unknown user / wrong password to avoid account enumeration
    if (!user || !(await user.comparePassword(password))) throw new HttpError(401, 'Incorrect email or password');
    if (!user.active) throw new HttpError(403, 'This account has been disabled');
    res.json(session(user));
  })
);

router.get('/me', auth, (req, res) => res.json({ user: req.user }));

router.patch(
  '/me',
  auth,
  asyncHandler(async (req, res) => {
    const body = req.body || {};
    validate(body, {
      name: (val) => (val === undefined ? undefined : v.text('Name', 2, 60)(val)),
      bio: v.optionalText('Bio', 400),
      avatar: v.optionalText('Avatar', 500),
    });
    if (body.name !== undefined) req.user.name = cleanText(body.name);
    if (body.bio !== undefined) req.user.bio = cleanText(body.bio);
    if (body.avatar !== undefined) {
      const a = String(body.avatar).trim();
      if (a && !/^(https?:\/\/|\/api\/uploads\/)/i.test(a)) throw new HttpError(400, 'Invalid avatar URL', { avatar: 'Use an uploaded image or http(s) URL' });
      req.user.avatar = a;
    }
    await req.user.save();
    res.json({ user: req.user });
  })
);

router.patch(
  '/password',
  auth,
  asyncHandler(async (req, res) => {
    const { currentPassword, newPassword } = req.body || {};
    validate({ newPassword }, { newPassword: v.password });
    const user = await User.findById(req.user._id).select('+password');
    if (typeof currentPassword !== 'string' || !(await user.comparePassword(currentPassword))) {
      throw new HttpError(400, 'Current password is incorrect', { currentPassword: 'Incorrect password' });
    }
    user.password = newPassword;
    await user.save();
    res.json({ message: 'Password updated' });
  })
);

module.exports = router;
