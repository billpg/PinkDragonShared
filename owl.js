// billpg's owl seal: a small 🦉 fixed in the bottom-right corner of the screen,
// linking to billpg.com (opening in a new tab).
// Like stats.js and dragon.js, a plain classic script (not an ES module): a
// game adds <script src="shared/owl.js"></script> and then calls
// PinkDragonShared.owlSeal(). It needs no element of its own to sit in.
//
// It adds its own CSS once and uses only `pd-`-prefixed class names, so it
// won't clash with the game's styles. It stays out of the way: semi-transparent
// until hovered or focused, clear of phone notches and home bars, and fixed
// to the viewport rather than the page so it never moves the layout.
(function(global){
  'use strict';

  const STYLE_ID='pd-owl-styles';
  const CSS=`
.pd-owl{
  position:fixed;z-index:20;
  right:max(6px,env(safe-area-inset-right));
  bottom:max(6px,env(safe-area-inset-bottom));
  /* The glyph is small, but the tap target is a comfortable 44px. */
  display:flex;align-items:center;justify-content:center;
  width:44px;height:44px;
  font-size:26px;line-height:1;text-decoration:none;
  opacity:.75;
  filter:drop-shadow(0 1px 2px rgba(0,0,0,.35));
  transition:opacity .2s ease,transform .2s ease;
}
.pd-owl:focus-visible{opacity:1;outline:2px solid currentColor;outline-offset:-4px;border-radius:50%}
/* Scoped to real pointer devices: on touch, :hover fires on tap and has no
   mouse-leave to clear it, so a tapped owl would be left looking enlarged. */
@media (hover:hover) and (pointer:fine){
  .pd-owl:hover{opacity:1;transform:scale(1.15)}
}
@media (prefers-reduced-motion: reduce){
  .pd-owl{transition:none}
  .pd-owl:hover{transform:none}
}`;

  function addStylesOnce(){
    if(document.getElementById(STYLE_ID))return;
    const style=document.createElement('style');
    style.id=STYLE_ID;
    style.textContent=CSS;
    document.head.appendChild(style);
  }

  // Adds the owl to the page. Safe to call more than once: a second call does
  // nothing rather than adding a second owl.
  function owlSeal(){
    if(document.querySelector('.pd-owl'))return;
    addStylesOnce();

    const link=document.createElement('a');
    link.className='pd-owl';
    link.href='https://billpg.com/';
    link.target='_blank';
    link.rel='noopener noreferrer';
    link.title='billpg.com';
    link.setAttribute('aria-label','billpg.com');
    link.textContent='\u{1F989}';
    document.body.appendChild(link);
  }

  // Added to (not replacing) PinkDragonShared, so this, stats.js and
  // dragon.js can be loaded in any order.
  global.PinkDragonShared=Object.assign(global.PinkDragonShared||{},{owlSeal});
})(window);
