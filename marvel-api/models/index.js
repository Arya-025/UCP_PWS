const { DataTypes: T } = require('sequelize');
const db = require('../config/database');

const str = () => ({ type: T.STRING, allowNull: false }); // objek baru tiap kolom
const User = db.define('User', {
  name: str(),
  email: { ...str(), unique: true },
  password: str(),
  role: { type: T.ENUM('admin', 'user'), defaultValue: 'user' },
  refreshToken: T.STRING
});
const Team = db.define('Team', { name: { ...str(), unique: true }, base: T.STRING, description: T.TEXT });
const Character = db.define('Character', {
  name: str(), alias: T.STRING,
  type: { type: T.ENUM('hero', 'villain', 'antihero'), allowNull: false }
});
const Movie = db.define('Movie', { title: str(), releaseYear: T.INTEGER, synopsis: T.TEXT });
const Comic = db.define('Comic', { title: str(), issue: T.INTEGER, releaseYear: T.INTEGER });
const Power = db.define('Power', { name: { ...str(), unique: true }, description: T.TEXT });
const ChatLog = db.define('ChatLog', { question: { type: T.TEXT, allowNull: false }, answer: { type: T.TEXT, allowNull: false }, model: T.STRING });

Team.hasMany(Character, { foreignKey: 'teamId', as: 'characters', onDelete: 'SET NULL' });
Character.belongsTo(Team, { foreignKey: 'teamId', as: 'team' });

function manyToMany(Other, through, otherKey, as) {
  Character.belongsToMany(Other, { through, foreignKey: 'characterId', otherKey, as });
  Other.belongsToMany(Character, { through, foreignKey: otherKey, otherKey: 'characterId', as: 'characters' });
}
manyToMany(Movie, 'CharacterMovies', 'movieId', 'movies');
manyToMany(Comic, 'CharacterComics', 'comicId', 'comics');
manyToMany(Power, 'CharacterPowers', 'powerId', 'powers');

User.hasMany(ChatLog, { foreignKey: { name: 'userId', allowNull: false }, onDelete: 'CASCADE' });

module.exports = { db, User, Team, Character, Movie, Comic, Power, ChatLog };
