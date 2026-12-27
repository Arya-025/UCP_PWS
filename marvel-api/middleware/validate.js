const isId = (v) => Number.isInteger(v) && v > 0 && v <= 2147483647;

// Validasi body berdasarkan definisi field. partial=true untuk update.
module.exports = (fields, relations = {}, partial = false) => (req, res, next) => {
  const body = req.body || {};
  const errors = [];
  const data = {};
  for (const [key, rule] of Object.entries(fields)) {
    const v = body[key];
    if (v === undefined) {
      if (rule.required && !partial) errors.push(`${key} wajib diisi`);
      continue;
    }
    if (v === null && !rule.required) { data[key] = null; continue; }
    if (rule.type === 'integer' && !isId(v)) errors.push(`${key} harus bilangan bulat positif`);
    else if (rule.type === 'string' && (typeof v !== 'string' || (rule.required && !v.trim()))) errors.push(`${key} harus teks`);
    else if (rule.type === 'string' && v.length > (rule.max || 255)) errors.push(`${key} terlalu panjang`);
    else if (rule.enum && !rule.enum.includes(v)) errors.push(`${key} harus salah satu dari: ${rule.enum.join(', ')}`);
    else data[key] = v;
  }
  const links = {};
  for (const key of Object.keys(relations)) {
    if (body[key] === undefined) continue;
    if (Array.isArray(body[key]) && body[key].every(isId)) links[key] = [...new Set(body[key])];
    else errors.push(`${key} harus array id`);
  }
  if (errors.length) return res.status(400).json({ message: 'Validasi gagal', errors });
  if (partial && !Object.keys(data).length && !Object.keys(links).length) return res.status(400).json({ message: 'Tidak ada data yang diubah' });
  req.data = data;
  req.links = links;
  next();
};
