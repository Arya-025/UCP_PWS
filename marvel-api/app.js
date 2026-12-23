require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const spec = require('./docs/openapi');
const { errorHandler } = require('./middleware/error');

const app = express();
app.set('trust proxy', 1);
app.use(cors());
app.use(express.json({ limit: '50kb' }));

const ui = 'https://cdnjs.cloudflare.com/ajax/libs/swagger-ui/5.17.14';
app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'public', 'index.html')));
app.get('/api-docs.json', (req, res) => res.json(spec));
app.get('/api-docs', (req, res) => res.send(`<!doctype html><title>Marvel API Docs</title>
<link rel="stylesheet" href="${ui}/swagger-ui.css"><div id="s"></div>
<script src="${ui}/swagger-ui-bundle.js"></script>
<script>SwaggerUIBundle({url:'/api-docs.json',dom_id:'#s',persistAuthorization:true})</script>`));

app.use('/api', require('./routes/api'));
app.use((req, res) => res.status(404).json({ message: 'Endpoint tidak ditemukan' }));
app.use(errorHandler);

if (require.main === module) {
  const port = process.env.PORT || 3000;
  app.listen(port, () => console.log(`http://localhost:${port}/api-docs`));
}
module.exports = app;
