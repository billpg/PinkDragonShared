// Shared client-side helper for the Pink Dragon Games stats API
// (billpg/PinkDragonGames, Api/ - see that repo's Api/README.md for the
// endpoints themselves). A plain classic script, not an ES module, so any
// game can just drop in <script src="shared/stats.js"></script> with no
// bundler and no import wiring - matching how every other third-party
// script (e.g. canvas-confetti) is already loaded by Wordloom.
(function(global){
  'use strict';
  const API_BASE='https://api.pinkdragongames.com';

  // Best-effort throughout: resolves to null on any failure (offline,
  // CORS, the service down, a bad response) rather than throwing, so a
  // caller never needs its own try/catch just to keep a stats outage from
  // affecting the game itself.
  async function submitCompletion(gameId,date,seconds,moves){
    try{
      const response=await fetch(API_BASE+'/api/games/'+gameId+'/completions',{
        method:'POST',
        headers:{'Content-Type':'application/json'},
        body:JSON.stringify({date,seconds,moves}),
      });
      if(!response.ok)return null;
      return await response.json();
    }catch(e){
      return null;
    }
  }

  // GET-only counterpart to submitCompletion() above, for refreshing a
  // game's stats display without submitting anything.
  async function getStats(gameId,date){
    try{
      const response=await fetch(API_BASE+'/api/games/'+gameId+'/completions/'+date);
      if(!response.ok)return null;
      return await response.json();
    }catch(e){
      return null;
    }
  }

  // Added to (not replacing) PinkDragonShared, so this and dragon.js can be
  // loaded in either order.
  global.PinkDragonShared=Object.assign(global.PinkDragonShared||{},{submitCompletion,getStats});
})(window);
