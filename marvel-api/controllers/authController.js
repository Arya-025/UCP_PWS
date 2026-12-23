const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const { User } = require('../models');

const hash = (t) => crypto.createHash('sha256').update(t).digest('hex');
const publicUser = (u) => ({ id: u.id, name: u.name, email: u.email, role: u.role });

async function issueTokens(user) {
  const accessToken = jwt.sign({ id: user.id, role: user.role }, process.env.JWT_ACCESS_SECRET, { expiresIn: '15m' });
  const refreshToken = jwt.sign({ id: user.id, jti: crypto.randomUUID() }, process.env.JWT_REFRESH_SECRET, { expiresIn: '7d' });
  await user.update({ refreshToken: hash(refreshToken) });
  return { accessToken, refreshToken };
}

exports.register = async (req, res) => {
  const { name, email, password } = req.data;
  if (!/^\S+@\S+\.\S+$/.test(email)) return res.status(400).json({ message: 'Email tidak valid' });
  if (password.length < 8) return res.status(400).json({ message: 'Password minimal 8 karakter' });
  const user = await User.create({ name, email: email.toLowerCase(), password: await bcrypt.hash(password, 10) });
  res.status(201).json({ data: publicUser(user) });
};

exports.login = async (req, res) => {
  const user = await User.findOne({ where: { email: req.data.email.toLowerCase() } });
  if (!user || !(await bcrypt.compare(req.data.password, user.password)))
    return res.status(401).json({ message: 'Email atau password salah' });
  res.json({ data: publicUser(user), ...(await issueTokens(user)) });
};

exports.refresh = async (req, res) => {
  const token = req.data.refreshToken;
  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_REFRESH_SECRET);
  } catch {
    return res.status(401).json({ message: 'Refresh token tidak valid' });
  }
  const user = await User.findByPk(payload.id);
  if (!user || user.refreshToken !== hash(token)) return res.status(401).json({ message: 'Refresh token sudah tidak berlaku' });
  res.json(await issueTokens(user));
};

exports.logout = async (req, res) => {
  await User.update({ refreshToken: null }, { where: { id: req.user.id } });
  res.json({ message: 'Logout berhasil' });
};
