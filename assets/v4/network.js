// Illustrative routes over the existing equirectangular dot map. No live locations.
(() => {
  'use strict';
  const root = document.getElementById('network');
  const routes = root.querySelector('.routes');
  const places = root.querySelector('.places');
  const hub = root.querySelector('.platform-hub').transform.baseVal.getItem(0).matrix;
  const svg = (parent, tag, attributes) => {
    const el = document.createElementNS('http://www.w3.org/2000/svg',tag);
    for (const [name,value] of Object.entries(attributes)) el.setAttribute(name,value);
    parent.append(el);
    return el;
  };

  // Longitude, latitude, arc height. Gold routes point to the platform and
  // mint routes leave it. Reversing the animation also reverses the handoff.
  function connect(type,locations) {
    const team = type === 'team';
    for (const [i,[lon,lat,bend]] of locations.entries()) {
      const x = Math.round((180+lon)*1000/360);
      const y = Math.round((78-lat)*1000/360);
      const point = x+' '+y;
      const center = hub.e+' '+hub.f;
      const control = (x+hub.e)/2+' '+((y+hub.f)/2+bend);
      const d = team ? 'M'+point+' Q'+control+' '+center : 'M'+center+' Q'+control+' '+point;
      const group = svg(routes,'g',{class:type});
      svg(group,'path',{d,class:'rail'});
      const packet = svg(group,'g',{class:'packet'});
      packet.style.setProperty('--lag', ((i%4)*.16)+'s');
      for (const style of ['trail','spark']) {
        svg(packet,'path',{d,class:style,pathLength:100});
      }
      const pin = svg(places,'g',{class:type,transform:'translate('+x+' '+y+')'});
      if (i<3) {
        const marker = svg(pin,'g',{class:'place-icon'});
        if (team) svg(marker,'rect',{x:-20,y:-20,width:40,height:40,rx:9});
        else svg(marker,'circle',{r:21});
        svg(marker,'use',{href:team?'#team-icon':'#headset',x:-14,y:-14,width:28,height:28});
      } else {
        svg(pin,'circle',{r:11,fill:'currentColor',opacity:.2});
        svg(pin,'circle',{r:5,fill:'currentColor'});
      }
    }
  }
  connect('team', [[-122,38,-168],[9,50,-104],[122,31,-184],[-47,-23,55],[55,25,-32]]);
  connect('players', [[-74,41,-70],[78,14,-88],[151,-34,113],[-99,19,35],[-74,5,69],
    [-58,-34,92],[29,-26,45],[38,-1,1],[104,1,49],[140,36,-119],[24,59,-142]]);
  const options = root.querySelectorAll('[data-route]');
  for (const button of options) button.addEventListener('click',()=>{
    root.dataset.flow = button.dataset.route;
    for (const option of options) option.setAttribute('aria-pressed',option===button);
    for (const text of root.querySelectorAll('[data-caption]')) {
      text.hidden = text.dataset.caption !== root.dataset.flow;
    }
  });
  // The page-wide motion control and dialogs also pause CSS animations.
  new IntersectionObserver(([entry])=>{
    root.classList.toggle('in-view',entry.isIntersecting);
  }).observe(root);
})();
