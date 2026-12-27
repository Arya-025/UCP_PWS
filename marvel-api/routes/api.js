const router = require('express').Router();
const rateLimit = require('express-rate-limit');
const resources = require('../config/resources');
const crud = require('../controllers/crudController');
const auth = require('../controllers/authController');
const chat = require('../controllers/chatController');
const validate = require('../middleware/validate');
const { authenticate, authorize } = require('../middleware/auth');
const { asyncHandler: h } = require('../middleware/error');

const limit = (max) => rateLimit({ windowMs: 60000, limit: max, message: { message: 'Terlalu banyak request' } });
const s = { type: 'string', required: true };
const token = { ...s, max: 1000 };

router.post('/auth/register', limit(10), validate({ name: s, email: s, password: { ...s, max: 72 } }), h(auth.register));
router.post('/auth/login', limit(10), validate({ email: s, password: { ...s, max: 72 } }), h(auth.login));
router.post('/auth/refresh', limit(20), validate({ refreshToken: token }), h(auth.refresh));
router.post('/auth/logout', authenticate, h(auth.logout));

router.post('/chat', authenticate, limit(10), validate({ message: { ...s, max: 1000 } }), h(chat.send));
router.get('/chat/history', authenticate, h(chat.history));
router.delete('/chat/history', authenticate, h(chat.clear));

for (const [name, r] of Object.entries(resources)) {
  const c = crud(r);
  const admin = [authenticate, authorize('admin')];
  router.get(`/${name}`, authenticate, h(c.list));
  router.get(`/${name}/:id`, authenticate, h(c.detail));
  router.post(`/${name}`, admin, validate(r.fields, r.relations), h(c.create));
  router.put(`/${name}/:id`, admin, validate(r.fields, r.relations, true), h(c.update));
  router.delete(`/${name}/:id`, admin, h(c.remove));
}

module.exports = router;
