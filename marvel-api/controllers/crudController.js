const { Op } = require('sequelize');
const { db } = require('../models');

const fail = (status, message) => Object.assign(new Error(message), { status });

module.exports = ({ model, search, include, relations }) => {
  const find = async (id, transaction) => {
    if (!/^[1-9]\d{0,8}$/.test(id)) throw fail(400, 'ID tidak valid');
    const row = await model.findByPk(id, { include, transaction });
    if (!row) throw fail(404, 'Data tidak ditemukan');
    return row;
  };

  const link = async (row, links, transaction) => {
    for (const [key, values] of Object.entries(links)) {
      const target = model.associations[key.replace('Ids', 's')].target;
      const found = await target.count({ where: { id: values }, transaction });
      if (found !== values.length) throw fail(400, `${key} berisi id yang tidak ada`);
      await row[relations[key]](values, { transaction });
    }
  };

  return {
    // Read + Search: ?search=&page=&limit=
    async list(req, res) {
      const page = Math.min(Math.max(parseInt(req.query.page) || 1, 1), 100000);
      const limit = Math.min(Math.max(parseInt(req.query.limit) || 10, 1), 100);
      const q = String(req.query.search || '').trim();
      const where = q ? { [Op.or]: search.map((f) => ({ [f]: { [Op.iLike]: `%${q}%` } })) } : {};
      const { rows, count } = await model.findAndCountAll({
        where, include, distinct: true, limit, offset: (page - 1) * limit, order: [['id', 'ASC']]
      });
      res.json({ data: rows, meta: { page, limit, total: count } });
    },
    async detail(req, res) {
      res.json({ data: await find(req.params.id) });
    },
    async create(req, res) {
      const id = await db.transaction(async (t) => {
        const row = await model.create(req.data, { transaction: t });
        await link(row, req.links, t);
        return row.id;
      });
      res.status(201).json({ data: await find(String(id)) });
    },
    async update(req, res) {
      await db.transaction(async (t) => {
        const row = await find(req.params.id, t);
        await row.update(req.data, { transaction: t });
        await link(row, req.links, t);
      });
      res.json({ data: await find(req.params.id) });
    },
    async remove(req, res) {
      await (await find(req.params.id)).destroy();
      res.json({ message: 'Data dihapus' });
    }
  };
};
