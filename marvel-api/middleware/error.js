exports.asyncHandler = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

exports.errorHandler = (err, req, res, next) => {
  if (err.name === 'SequelizeUniqueConstraintError') return res.status(409).json({ message: 'Data sudah ada' });
  if (err.name === 'SequelizeForeignKeyConstraintError') return res.status(400).json({ message: 'Relasi tidak ditemukan' });
  const status = err.status || 500;
  if (status >= 500) console.error(err);
  res.status(status).json({ message: status === 500 ? 'Terjadi kesalahan server' : err.message });
};
