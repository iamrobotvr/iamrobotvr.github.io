import {replay} from './paired-scene.js';
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
replay(reduced).catch(error=>{
  console.warn('Cannot load the 3D viewer.',error);
  document.querySelector('.renderer').hidden=true;
  document.querySelector('.hint').hidden=true;
  document.querySelector('.unavailable').hidden=false;
  document.querySelector('.scene-load').hidden=true;
  document.querySelector('.deck').hidden=true;
  document.querySelector('.space').classList.add('backup');
});
