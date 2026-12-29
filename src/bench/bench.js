(() => {
  'use strict';

  const root = document.querySelector('#benchmark');
  if (!root) return;
  const {results, tasks: catalog, replays} = window.IARData || {};
  const compact = root.dataset.compact === 'true';
  const prefix = document.body.dataset.root || '';
  if (!results?.tasks?.length) {
    root.textContent = 'The local results file is unavailable.';
    return;
  }
  const $ = s => root.querySelector(s);
  const all = s => [...root.querySelectorAll(s)];
  const escape = str => String(str).replace(/[<>&"']/g, c => ({
    '<':'&lt;', '>':'&gt;', '&':'&amp;', '"':'&quot;', "'":'&#39;'
  })[c]);
  const mean = xs => xs.reduce((acc,x) => acc + x, 0) / xs.length;
  const pct = (value, places=1) => `${(100 * value).toFixed(places)}%`;
  const {arms, protocol} = results;
  const demos = new Map((catalog?.tasks || []).map(item => [item.id, item]));
  const replayIds = new Set((replays?.replays || []).map(r => r.task_id));
  const hasReplay = t => !!t.id && replayIds.has(demos.get(t.id)?.task_id);
  const recipes = Object.fromEntries(arms.map(a => [a.key,a]));
  const tasks = [...results.tasks].sort((a,b) => Number(hasReplay(b)) - Number(hasReplay(a)));
  const scopes = {
    covered66: ['66 with VR', tasks.filter(t => t.covered)],
    all90: ['All 90', tasks],
    uncovered24: ['24 without VR', tasks.filter(t => !t.covered)]
  };
  const short = {
    std100:'Std.<br>100%', vr:'VR<br>only', mix:'VR +<br>25%',
    std25:'Std.<br>25%', vr_210k:'VR<br>210k', std25_210k:'25%<br>210k'
  };
  // A catalog id identifies a playable task, not a particular run or a policy trial.
  // Use object identity for rows, since uncovered tasks share a null id.
  const query = new URLSearchParams(location.search);
  const focusTask = new URLSearchParams(location.hash.slice(1)).get('task');
  let scope = !compact && Object.hasOwn(scopes, query.get('scope')) ? query.get('scope') : 'covered66';
  let split = !compact && query.get('test') === 'official' ? 'official' : 'heldout';
  let recipe = Object.hasOwn(recipes, query.get('arm')) ? query.get('arm') : 'vr', sort = '', order = 1, offset = 0, visible = [];
  let selected = !compact && focusTask && tasks.find(t => t.id === focusTask || t.name === focusTask);
  if (selected && !scopes[scope][1].includes(selected)) scope = 'all90';
  const pageSize = 6;
  const cases = () => protocol[split + '_cases_per_task'];
  const rate = (row,key) => mean(row[key][split]) / cases();
  const splitLabel = () => split === 'heldout' ? 'Held-out' : 'Official';
  const startLocation = () => location.hash === '#by-task' || !!focusTask;

  function controls() {
    const group = (label,k,items) =>
      `<div class="bm-group" role="group" aria-label="${label}">${items.map(([value,name]) =>
        `<button type="button" data-${k}="${value}">${name}</button>`).join('')}</div>`;
    const sets = (compact ? ['covered66','all90'] : Object.keys(scopes)).map(k => [k,scopes[k][0]]);
    return `<div class="bm-filters">
      ${group('VR task coverage','bm-scope',sets)}
      ${group('Test starts','bm-test',[['heldout','Held-out'],['official','Official']])}
    </div>`;
  }

  root.innerHTML = `
    <div class="bm-board">
      <div class="bm-barhead">
        ${controls()}
        <div class="bm-legend"><span>Standard only</span><span>Includes VR</span><span>One seed</span></div>
      </div>
      <div class="bm-chart"></div>
      <div class="bm-foot">
        <p class="bm-method"></p>
        ${compact ? `<a class="bm-more" href="${prefix}results/index.html">Full results <span aria-hidden="true">→</span></a>` : ''}
      </div>
    </div>` + (compact ? '' : `
    <div class="bm-finding" aria-live="polite"></div>
    <section class="bm-explorer" id="by-task" aria-labelledby="bm-tasks-title">
      <div class="bm-top">
        <h2 id="bm-tasks-title">Success by task</h2>
        <label class="bm-search">
          <svg width="18" height="18" viewBox="0 0 22 22" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="9" cy="9" r="6.3"/><path d="m14 14 6 6"/></svg>
          <input type="search" placeholder="Find a task or scene" aria-label="Find a task or scene" autocomplete="off">
        </label>
      </div>
      <p class="bm-instructions" id="bm-hint">Select a score to inspect four training seeds. Select a column heading to sort.</p>
      <div class="bm-tools">
        ${controls()}<span class="bm-scale">0% <i aria-hidden="true"></i> 100%</span>
      </div>
      <div class="bm-layout">
        <div class="bm-left">
          <table class="bm-matrix" aria-label="Mean ACT success by task, in percent" aria-describedby="bm-hint">
            <thead><tr><th scope="col"><button type="button" data-bm-sort="task">Task</button></th>${arms.map(a =>
              `<th scope="col"><button type="button" data-bm-sort="${a.key}" aria-label="Sort by ${escape(a.label)}" title="${escape(a.label)}">${short[a.key]}</button></th>`).join('')}</tr></thead>
            <tbody></tbody>
          </table>
          <div class="bm-pager">
            <button type="button" aria-label="Previous tasks" data-bm-step="-1">←</button>
            <span role="status"></span>
            <button type="button" aria-label="Next tasks" data-bm-step="1">→</button>
          </div>
        </div>
        <div class="bm-detail" role="region" aria-label="Selected task" aria-live="polite"></div>
      </div>
    </section>
    <section class="bm-protocol" aria-label="Benchmark protocol and limits">
      <details>
        <summary>Evaluation protocol</summary>
        <dl>
          <dt>Training data</dt>
          <dd>Standard training uses 40 LIBERO demonstrations per task. The 25% recipe uses 10. The research build supplied 1,310 VR demonstrations from 21 players across 66 tasks, converted to LIBERO’s 20 Hz OSC action format.</dd>
          <dt>Policy</dt>
          <dd>LeRobot ACT takes a task ID, two 128 × 128 camera views and a nine-dimensional state. It predicts 100 actions at a time. The evaluation uses the final checkpoint after 10 epochs of training from scratch.</dd>
          <dt>Seeds</dt><dd>${protocol.seeds.join(', ')} for every training recipe.</dd>
          <dt>Test starts</dt>
          <dd>Each task has 10 starts from held-out demonstrations and five official LIBERO starts. Each trial has a 900-step horizon. Numerical exceptions count as failures.</dd>
        </dl>
      </details>
      <details>
        <summary>Scope and limitations</summary>
        <p>The experiments test one policy architecture in simulation. The VR set has roughly twice as many demonstrations per covered task as the 25% standard set. Conversion slows the arm and pauses its motion during gripper changes.</p>
        <p>The VR episodes lack full simulator states, so some VR layouts may overlap with held-out starts. The 2,795 demonstrations in the public release were curated separately from the 1,310 used in this experiment.</p>
      </details>
      <a class="bm-more" href="../research/robojackvr/index.html">Read the RoboJackVR paper <span aria-hidden="true">→</span></a>
    </section>`);

  function chart() {
    all('[data-bm-scope]').forEach(b => b.setAttribute('aria-pressed', b.dataset.bmScope === scope));
    all('[data-bm-test]').forEach(b => b.setAttribute('aria-pressed', b.dataset.bmTest === split));
    const rows = scopes[scope][1];
    const summarize = a => {
      const rates = protocol.seeds.map((_,i) => mean(rows.map(t => t[a.key][split][i])) / cases());
      return {a, rates, average:mean(rates)};
    };
    const main = arms.slice(0,4).map(summarize).sort((x,y) => y.average-x.average);
    const controls = arms.slice(4).map(summarize);
    function bar({a,rates,average},rank) {
      const dots = rates.map((v,i) =>
        `<i style="left:${pct(v,3)}" title="Seed ${protocol.seeds[i]} · ${pct(v)}" aria-hidden="true"></i>`).join('');
      const demosPerTask = a.key === 'mix' ? '≈20 VR + 10 standard' :
        a.kind === 'vr' ? `≈${a.demos_per_task} VR` : `${a.demos_per_task} standard`;
      const hint = rates.map((v,i) => `Seed ${protocol.seeds[i]} ${pct(v)}`).join(', ');
      return `<div class="bm-row" data-recipe="${a.key}">
        <span class="bm-rank">${rank < 0 ? '—' : '0' + (rank + 1)}</span>
        <div class="bm-recipe">${escape(a.label.replace(' (joint)','').replace(', matched updates',' · 210k'))}
          ${compact?'':`<small>${demosPerTask} · ${a.updates} updates</small>`}
        </div>
        <div class="bm-track" role="img" aria-label="${escape(hint)}" title="${escape(hint)}">
          <span class="bm-fill bm-${a.kind}" style="width:${pct(average,3)}"></span>${dots}
        </div>
        <b>${pct(average)}</b>
      </div>`;
    }
    $('.bm-chart').innerHTML = `<div class="bm-axis" aria-hidden="true">
      <span>Training data</span><div><span>0</span><span>25</span><span>50</span><span>75</span><span>100%</span></div><span>Success</span>
    </div>${main.map(bar).join('')}` + (compact ? '' :
      `<div class="bm-controls-title">Matched controls · 210k updates</div>${controls.map(row => bar(row,-1)).join('')}`);
    $('.bm-method').textContent = `ACT success across ${rows.length} LIBERO-90 tasks, averaged over four seeds with ${cases()} ${splitLabel().toLowerCase()} starts per task.` +
      (compact ? '' : ' Demonstration counts are per training task. Both controls match the joint model’s 210k updates.') +
      (scope === 'covered66' ? '' : ' VR training data covers 66 tasks.');
    const score = key => main.find(r => r.a.key === key).average;
    const vr = score('vr'), standard = score('std100');
    const ratio = pct(vr/standard, vr > 0 && vr/standard < .01 ? 1 : 0);
    const note = scope === 'covered66'
      ? 'The VR set used about half as many demonstrations per covered task as the full standard set.'
      : scope === 'all90' ? 'This average includes 24 tasks with no VR training demonstrations.'
        : 'These 24 tasks had no VR training demonstrations.';
    if(compact){
      $('.bm-more').href = `${prefix}results/index.html?scope=${scope}&test=${split}`;
      const panel=root.previousElementSibling;
      if(!panel)return;
      const key=panel.querySelector('strong'), head=panel.querySelector('h3'), text=panel.querySelector('p');
      panel.querySelector('.eyebrow').textContent=`${splitLabel()} starts  /  ${rows.length} tasks`;
      if (panel.closest('#research')) {
        key.innerHTML=`${ratio.slice(0,-1)}<span>%</span>`;
        text.textContent=`VR-only training reached ${pct(vr)} success, compared with ${pct(standard)} for the full standard dataset. ${scope==='all90'?note:'It used about half as many demonstrations per task.'}`;
      } else {
        const baseline=score('std25'), d=(vr-baseline)*100;
        key.textContent = `${d>0?'+':''}${d.toFixed(1)}`;
        head.textContent = 'percentage points vs. Standard 25%';
        text.textContent=`VR alone scored ${pct(vr)}, compared with ${pct(baseline)} for a quarter of the standard data. Combining the two scored ${pct(score('mix'))}.${scope==='all90'?' '+note:''}`;
      }
      return;
    }
    $('.bm-finding').innerHTML = `<strong>${ratio}</strong><p>of the full standard success rate. On ${splitLabel().toLowerCase()} starts, VR alone scored <b>${pct(vr)}</b> compared with <b>${pct(standard)}</b> for Standard 100%. ${note}</p>`;
  }

  function detail() {
    const el = $('.bm-detail');
    if (!selected) { el.replaceChildren(); return; }
    const arm = recipes[recipe], row = selected, demo = demos.get(row.id);
    const counts = row[recipe][split].map((n,i) =>
      `<div><dt>${protocol.seeds[i]}</dt><dd>${n}<span> / ${cases()}</span></dd></div>`).join('');
    const slug = demo && encodeURIComponent(demo.id);
    el.innerHTML = `
      <span class="bm-scene">${escape(row.scene)} · ${splitLabel()}</span>
      <h3>${escape(row.instruction)}</h3>
      <div class="bm-measure"><span>${escape(arm.label)}</span><b>${pct(rate(row,recipe))}</b></div>
      <p class="bm-caption">Successful trials by training seed</p>
      <dl class="bm-counts">${counts}</dl>
      ${!demo ? `<p class="bm-unavailable">There is no VR demonstration for this task.</p>` :
      `<figure>
         <video controls muted loop playsinline preload="none" poster="../assets/posters/${slug}.jpg" src="../assets/clips/${slug}.mp4" aria-label="Player demonstration of ${escape(row.instruction)}"></video>
         <figcaption>Player demo · Episode ${demo.clip.episode_index} · ${demo.clip.speed}×</figcaption>
       </figure>
       <div class="bm-links">
         <a href="../tasks/index.html#task=${slug}">Task details →</a>
         ${hasReplay(row) ? `<a href="../index.html#replay=${slug}">Another run in 3D →</a>` : ''}
       </div>`}`;
  }

  function matrix(reset=false, locate=false) {
    if (compact) return;
    const q = $('.bm-search input').value.trim().toLowerCase();
    const rows = scopes[scope][1].filter(t => `${t.scene} ${t.instruction} ${t.name}`.toLowerCase().includes(q));
    if (sort) rows.sort((a,b) => order * (sort === 'task'
      ? a.instruction.localeCompare(b.instruction) : rate(a,sort)-rate(b,sort)));
    if (reset) offset=0;
    if (locate && rows.includes(selected)) offset = pageSize * Math.floor(rows.indexOf(selected)/pageSize);
    visible = rows.slice(offset,offset+pageSize);
    if (!visible.includes(selected)) selected=visible[0];
    all('[data-bm-sort]').forEach(b => {
      if (b.dataset.bmSort === sort) b.parentElement.setAttribute('aria-sort',order===1?'ascending':'descending');
      else b.parentElement.removeAttribute('aria-sort');
    });
    $('.bm-matrix tbody').innerHTML = visible.map((t,i) => {
      const cells = arms.map(a => {
        const v=rate(t,a.key);
        const label=escape(`${t.scene} · ${t.instruction} · ${a.label} · ${pct(v)}`);
        return `<td><button type="button" title="${label}" aria-label="${label}" data-bm-row="${i}" data-bm-arm="${a.key}"
          aria-pressed="${a.key===recipe && t===selected}" style="--shade:${pct(v,3)};color:${v>=.54?'#fff':'#181916'}">${+(100*v).toFixed(1)}</button></td>`;
      }).join('');
      return `<tr><th scope="row"><small>${escape(t.scene)}${hasReplay(t)?' · 3D':!t.covered?' · No VR':''}</small>
        <span title="${escape(t.instruction)}">${escape(t.instruction)}</span></th>${cells}</tr>`;
    }).join('');
    $('.bm-pager span').textContent = rows.length ? `${offset+1}–${offset+visible.length} of ${rows.length} tasks` : 'No matching tasks';
    $('[data-bm-step="-1"]').disabled = !offset;
    $('[data-bm-step="1"]').disabled = offset+pageSize >= rows.length;
    detail();
  }
  root.addEventListener('click',e => {
    const button=e.target.closest('button');
    if (!button || button.disabled) return;
    const {bmScope,bmTest,bmSort,bmStep,bmRow,bmArm}=button.dataset;
    if (bmScope || bmTest) {
      scope = bmScope || scope;
      split = bmTest || split;
      chart(); matrix(!!bmScope);
    } else if (bmSort) {
      order = bmSort === sort ? -order : bmSort === 'task' ? 1 : -1;
      sort=bmSort; matrix(true);
    } else if (bmStep) {
      offset += Number(bmStep)*pageSize; matrix();
    } else if (bmArm) {
      $('.bm-matrix [aria-pressed=true]')?.setAttribute('aria-pressed', 'false');
      button.setAttribute('aria-pressed','true');
      selected=visible[Number(bmRow)]; recipe=bmArm; detail();
      if (matchMedia('(max-width:980px)').matches) $('.bm-detail').scrollIntoView({block:'nearest'});
    }
  });
  chart();
  if (!compact) {
    $('.bm-search input').addEventListener('input',()=>matrix(true));
    matrix(true,true);
    if (startLocation()) requestAnimationFrame(()=>$('#by-task').scrollIntoView({behavior:'instant'}));
  }
})();
