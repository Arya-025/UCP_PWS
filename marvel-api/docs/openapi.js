const resources = require('../config/resources');

const obj = (properties, required) => ({ type: 'object', properties, ...(required?.length && { required }) });
const str = { type: 'string' };
const body = (schema) => ({ required: true, content: { 'application/json': { schema } } });
const op = (tag, summary, { schema, params, open, code = 200 } = {}) => ({
  tags: [tag], summary,
  ...(open && { security: [] }),
  ...(params && { parameters: params }),
  ...(schema && { requestBody: body(schema) }),
  responses: {
    [code]: { description: 'Berhasil', content: { 'application/json': { schema: { type: 'object' } } } },
    400: { description: 'Input tidak valid' }, 401: { description: 'Belum login' },
    403: { description: 'Akses ditolak' }, 404: { description: 'Tidak ditemukan' }
  }
});
const strings = (...keys) => obj(Object.fromEntries(keys.map((k) => [k, str])), keys);

const paths = {
  '/api/auth/register': { post: op('Auth', 'Register', { open: true, code: 201, schema: strings('name', 'email', 'password') }) },
  '/api/auth/login': { post: op('Auth', 'Login', { open: true, schema: strings('email', 'password') }) },
  '/api/auth/refresh': { post: op('Auth', 'Token baru', { open: true, schema: strings('refreshToken') }) },
  '/api/auth/logout': { post: op('Auth', 'Logout') },
  '/api/chat': { post: op('Chatbot', 'Tanya Marvel Assistant', { code: 201, schema: strings('message') }) },
  '/api/chat/history': { get: op('Chatbot', 'Riwayat chat'), delete: op('Chatbot', 'Hapus riwayat') }
};

const id = [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }];
const query = ['search', 'page', 'limit'].map((name) => ({ name, in: 'query', schema: { type: name === 'search' ? 'string' : 'integer' } }));

for (const [name, r] of Object.entries(resources)) {
  const props = {};
  for (const [k, f] of Object.entries(r.fields)) props[k] = { type: f.type, ...(f.enum && { enum: f.enum }) };
  for (const k of Object.keys(r.relations)) props[k] = { type: 'array', items: { type: 'integer' }, example: [1] };
  const required = Object.keys(r.fields).filter((k) => r.fields[k].required);
  paths[`/api/${name}`] = {
    get: op(name, 'List dan search', { params: query }),
    post: op(name, 'Tambah (admin)', { schema: obj(props, required), code: 201 })
  };
  paths[`/api/${name}/{id}`] = {
    get: op(name, 'Detail', { params: id }),
    put: op(name, 'Ubah (admin)', { params: id, schema: obj(props) }),
    delete: op(name, 'Hapus (admin)', { params: id })
  };
}

module.exports = {
  openapi: '3.0.3',
  info: { title: 'Marvel Web Service API', version: '1.0.0' },
  components: { securitySchemes: { bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' } } },
  security: [{ bearerAuth: [] }],
  paths
};
