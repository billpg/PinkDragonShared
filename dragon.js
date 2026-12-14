// A small Pink Dragon Games dragon, flying in place, for a game's title bar.
// Like stats.js, a plain classic script (not an ES module): a game adds
// <script src="shared/dragon.js"></script> and then calls
// PinkDragonShared.flyingDragon(element) with an empty element it has
// positioned itself, wherever it has some spare room.
//
// The dragon fills that element's width (around 66px looks right) and links
// to play.pinkdragongames.com, opening in a new tab. CSS does the wing flaps
// and a gentle bob; every few seconds the script below nudges it a little to
// a new spot, turning it to face the way it drifts. All of the movement stops
// for players who ask their device for reduced motion.
(function(global){
  'use strict';

  const STYLE_ID='pd-dragon-styles';
  const CSS=`
.pd-dragon{
  display:block;width:100%;
  transform:translate(var(--pd-x,0px),var(--pd-y,0px));
  transition:transform 3.5s ease-in-out;
}
.pd-dragon svg{
  display:block;width:100%;height:auto;overflow:visible;
  transform:scaleX(var(--pd-face,1));transition:transform .5s ease;
}
.pd-dragon .pd-bob{animation:pdDragonBob 2.6s ease-in-out infinite alternate}
.pd-dragon .pd-wing{
  transform-box:view-box;transform-origin:56px 38px;
  animation:pdDragonFlap .55s ease-in-out infinite alternate;
}
.pd-dragon .pd-wing.pd-far{animation-delay:-.08s}
@keyframes pdDragonBob{from{transform:translateY(-3px) rotate(-3deg)}to{transform:translateY(3px) rotate(2deg)}}
@keyframes pdDragonFlap{from{transform:scaleY(1)}to{transform:scaleY(-.45)}}
@media (prefers-reduced-motion: reduce){
  .pd-dragon,.pd-dragon svg{transition:none}
  .pd-dragon .pd-bob,.pd-dragon .pd-wing{animation:none}
}`;

  // Side-on, facing right, in a 120x80 box. The same pinks as the front
  // page's mascot (play.pinkdragongames.com), which read well on both light
  // and dark pages, so no game needs to theme it.
  const SVG=`<svg viewBox="0 0 120 80" aria-hidden="true"><g class="pd-bob" stroke="#8a2357" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">
<path class="pd-wing pd-far" d="M60 38 C56 22 48 10 38 6 C42 15 40 20 45 24 C41 24 36 28 34 32 C44 32 52 36 60 40 Z" fill="#d63384"/>
<path d="M38 52 C26 58 14 54 10 42" fill="none" stroke-width="10"/>
<path d="M38 52 C26 58 14 54 10 42" fill="none" stroke="#ff8cc6" stroke-width="5"/>
<polygon points="2,44 9,30 17,43" fill="#d63384"/>
<ellipse cx="58" cy="48" rx="25" ry="15" fill="#ff8cc6"/>
<path d="M40 54 Q58 64 76 53" fill="#ffe0ee" stroke="none"/>
<ellipse cx="48" cy="62" rx="6" ry="4" fill="#ff8cc6"/>
<ellipse cx="68" cy="61" rx="6" ry="4" fill="#ff8cc6"/>
<path d="M80 18 C76 10 76 5 79 0 C83 6 86 11 88 17 Z" fill="#fff1d6"/>
<polygon points="70,30 62,24 70,22" fill="#d63384"/>
<circle cx="86" cy="34" r="17" fill="#ff8cc6"/>
<ellipse cx="102" cy="40" rx="11" ry="8" fill="#ffb3d6"/>
<path d="M96 46 Q101 49 106 46" fill="none" stroke-width="2"/>
<path class="pd-wing" d="M56 38 C50 20 40 8 28 4 C34 14 32 20 38 24 C34 24 28 28 26 32 C38 32 48 36 56 40 Z" fill="#ffb3d6"/>
</g><g class="pd-bob">
<ellipse cx="91" cy="30" rx="4.5" ry="5.5" fill="#2b1630"/>
<circle cx="92.5" cy="28" r="1.8" fill="#fff"/>
<ellipse cx="106" cy="37" rx="1.6" ry="1.2" fill="#8a2357"/>
<ellipse cx="85" cy="40" rx="5" ry="3" fill="#ff4f98" opacity=".45"/>
</g></svg>`;

  function addStylesOnce(){
    if(document.getElementById(STYLE_ID))return;
    const style=document.createElement('style');
    style.id=STYLE_ID;
    style.textContent=CSS;
    document.head.appendChild(style);
  }

  // Puts the dragon in `container` and starts it drifting. The drift stays
  // within driftX pixels either side of where the container puts it, and
  // driftY above or below, so a game can keep it clear of its own text by
  // leaving that much room around the container.
  function flyingDragon(container,options){
    if(!container)return;
    const driftX=(options&&options.driftX)??12;
    const driftY=(options&&options.driftY)??5;
    addStylesOnce();

    const link=document.createElement('a');
    link.className='pd-dragon';
    link.href='https://play.pinkdragongames.com/';
    link.target='_blank';
    link.rel='noopener noreferrer';
    link.title='Pink Dragon Games';
    link.setAttribute('aria-label','More games from Pink Dragon Games');
    link.innerHTML=SVG;
    container.replaceChildren(link);

    if(global.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    let x=0;
    function drift(){
      const nx=Math.round((Math.random()*2-1)*driftX);
      const ny=Math.round((Math.random()*2-1)*driftY);
      if(Math.abs(nx-x)>3)link.style.setProperty('--pd-face',nx<x?'-1':'1');
      link.style.setProperty('--pd-x',nx+'px');
      link.style.setProperty('--pd-y',ny+'px');
      x=nx;
      setTimeout(drift,5000+Math.random()*6000);
    }
    setTimeout(drift,2500);
  }

  // Added to (not replacing) PinkDragonShared, so this and stats.js can be
  // loaded in either order.
  global.PinkDragonShared=Object.assign(global.PinkDragonShared||{},{flyingDragon});
})(window);
