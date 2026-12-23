// Definisi 5 fitur CRUDS: dipakai oleh controller, routes, dan Swagger.
const { Team, Character, Movie, Comic, Power } = require('../models');

const text = { type: 'string' };
const req = { type: 'string', required: true };
const int = { type: 'integer' };

module.exports = {
  characters: {
    model: Character, search: ['name', 'alias'], include: ['team', 'movies', 'comics', 'powers'],
    fields: { name: req, alias: text, type: { ...req, enum: ['hero', 'villain', 'antihero'] }, teamId: int },
    relations: { movieIds: 'setMovies', comicIds: 'setComics', powerIds: 'setPowers' }
  },
  teams: { model: Team, search: ['name', 'base'], include: ['characters'], fields: { name: req, base: text, description: text } },
  movies: { model: Movie, search: ['title', 'synopsis'], include: ['characters'], fields: { title: req, releaseYear: int, synopsis: text } },
  comics: { model: Comic, search: ['title'], include: ['characters'], fields: { title: req, issue: int, releaseYear: int } },
  powers: { model: Power, search: ['name', 'description'], include: ['characters'], fields: { name: req, description: text } }
};
for (const r of Object.values(module.exports)) r.relations = r.relations || {};
