require('dotenv').config();
const bcrypt = require('bcryptjs');
const { db, User, Team, Character, Movie, Comic, Power } = require('../models');

(async () => {
  await db.sync();
  const { ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
  if (!ADMIN_EMAIL || !ADMIN_PASSWORD) throw new Error('Isi ADMIN_EMAIL dan ADMIN_PASSWORD');
  await User.findOrCreate({
    where: { email: ADMIN_EMAIL.toLowerCase() },
    defaults: { name: 'Admin', role: 'admin', password: await bcrypt.hash(ADMIN_PASSWORD, 10) }
  });
  if (!(await Character.count())) {
    const team = await Team.create({ name: 'Avengers', base: 'New York' });
    const movie = await Movie.create({ title: 'The Avengers', releaseYear: 2012 });
    const comic = await Comic.create({ title: 'The Avengers', issue: 1, releaseYear: 1963 });
    for (const [name, alias, power] of [['Tony Stark', 'Iron Man', 'Powered Armor'], ['Steve Rogers', 'Captain America', 'Super Soldier'], ['Thor Odinson', 'Thor', 'Lightning']]) {
      const c = await Character.create({ name, alias, type: 'hero', teamId: team.id });
      await c.addPower(await Power.create({ name: power }));
      await c.addMovie(movie);
      await c.addComic(comic);
    }
  }
  console.log('Seed selesai');
  await db.close();
})().catch((e) => { console.error(e.message); process.exit(1); });
