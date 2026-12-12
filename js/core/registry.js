/* registry.js: where games register with the core.

   registerGame({
     id:       'demo'                    lowercase, unique
     nameKey:  'demo.name'               lang key, spoken when the home tile is focused
     introKey: 'demo.intro'              optional lang key, spoken when a game starts
     icon:     'balloon'                 icon name from ui.js, or a function () => Element
     color:    'sky'                     a palette name from css/tokens.css (sky | grass | sun | rose | plum)
     levels:   [ {...}, {...}, {...} ]   settings for level 1, 2, 3 (one data table, easy to tune)
     assets:   { images: [], sounds: [] } optional, preloaded behind the loading screen
     start(ctx)                          build the game (see session.js for ctx)
     stop()                              optional extra cleanup
   })
*/
const games = [];

export function registerGame(game) {
  if (!game || !game.id || !Array.isArray(game.levels) || game.levels.length !== 3) {
    throw new Error('registerGame: id and exactly three levels are required');
  }
  if (games.some((g) => g.id === game.id)) throw new Error('registerGame: duplicate id ' + game.id);
  games.push(game);
}

export function listGames() {
  return games.slice();
}
