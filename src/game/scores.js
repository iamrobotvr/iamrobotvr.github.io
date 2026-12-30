(() => {
  'use strict';
  const modeNames = ['Standard', 'Privileged', 'Realtime', 'Overall'];
  const statusLabels = {S: 'Pass', F: 'Fail', P: 'Pending', '-': 'N/A'};
  const esc = v => String(v).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
  const number = v => Number(v.toFixed(2)).toString();
  const external = (url, text) =>
    '<a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+esc(text)+' ↗</a>';
  const dates = new Intl.DateTimeFormat('en-GB', {day:'numeric', month:'short', year:'numeric', timeZone:'UTC'});
  const date = iso => dates.format(new Date(iso+'T00:00:00Z'));

  // Render only rows from a single benchmark and protocol at a time.
  window.renderGameScores = (host, folder, code) => {
    const d = window.IARBenchScores?.[folder];
    if (!d) {
      host.textContent = 'No model results for this benchmark.';
      return;
    }
    const task = d.tasks?.[code];
    const state = {scope: task ? 'This task' : 'Benchmark', mode:'Standard', split:'Overall', expanded:false};
    const libero = ['All four suites','Spatial','Object','Goal','LIBERO-10'];
    if (folder === 'LIBERO') state.split = libero[d.track[code] || 0];
    if (folder === 'EFE' && !task) state.scope = '266 selected tasks';
    if (folder === 'RoboDojo') state.mode = 'Models';

    const panel = document.createElement('section');
    panel.className = 'gs-panel';
    panel.setAttribute('aria-label', d.name+' model results');
    host.replaceChildren(panel);

    function render(focus) {
      let rows = [], controls = '', note = '', heading = 'Success rate', secondary = '';
      let name = 'Model', source = d.url, title = d.name, foot = '', sub = '';
      function choice(key, hint, choices) {
        if (!choices.includes(state[key])) state[key] = choices[0];
        controls += '<label><span>'+hint+'</span><select aria-label="'+hint+'" data-gs="'+key+'">'+
          choices.map(value => '<option'+(value === state[key]?' selected':'')+'>'+esc(value)+'</option>').join('')+
          '</select></label>';
        return choices.indexOf(state[key]);
      }
      function add(i, pct, extra = '', status = '') {
        const [model, label] = d.models[i];
        rows.push({model, label, pct, extra, status, incomplete:d.incomplete?.includes(i), ref:d.refs?.[i]});
      }
      if (folder === 'LIBERO') {
        const idx = choice('split','Suite',libero);
        note = (idx ? '10 tasks in this suite.' : '40 tasks across four suites.') +
          ' Model authors report the averages using different training protocols.';
        if (code) sub = 'Suite results only';
        d.rates.forEach((r,i) => add(i,r[idx]));
      } else if (folder === 'LIBERO-Dynamic') {
        const idx = choice('split','Target speed',['Overall','0.03 m/s','0.06 m/s','0.09 m/s']);
        note = '40 tasks and 1,800 starting states. Each policy uses its best tested action length K with asynchronous execution.';
        if (code) sub = 'Benchmark results only';
        d.rates.forEach((r,i) => add(i,r[idx]));
      } else if (folder === 'RoboCasa365') {
        choice('mode','Track',['Standard','Agentic']);
        const idx = choice('split','Task group',['Overall','Atomic · seen','Composite · seen','Composite · unseen']);
        note = 'The original RoboCasa365 evaluation covers 50 goals. The EFE selection has a separate protocol.';
        if (code) sub = 'Group results only';
        d.rates.forEach((r,i) => { if (d.tracks[i] === state.mode.toLowerCase()) add(i,r[idx]); });
      } else if (folder === 'RoboDojo') {
        choice('mode','Simulation track',['Models','Agents']);
        const agent = state.mode === 'Agents', block = agent ? d.agent : d.sim;
        const labels = ['Overall','Generalization','Generalization · standard','Generalization · random',
          'Precision','Long horizon','Memory'];
        if (!agent) labels.push('Open');
        const idx = choice('split','Dimension',labels);
        secondary = 'Score';
        name = agent ? 'Agent' : 'Model';
        note = (agent ? 'Four dimensions excluding Open. Only standard-rule submissions are shown.' :
          'Five dimensions including Open.') + ' Score and success rate are separate measures.';
        sub = 'Simulation · '+date(d.boardDate);
        block.rates.forEach((r,i) => {
          const [model,label] = block.models[i], [pct,score] = r[idx];
          rows.push({model,label,pct,extra:score == null?'—':number(score)});
        });
      } else if (folder === 'EFE') {
        choice('scope','Selection',[...(task ? ['This task'] : []),'266 selected tasks',...Object.keys(d.suites).sort()]);
        const single = state.scope === 'This task', selected = state.scope === '266 selected tasks';
        const scope = single ? task : selected ? d.selected : d.suites[state.scope];
        choice('mode','Mode',modeNames.filter(m => m in scope.modes));
        const rates = scope.modes[state.mode];
        if (single) {
          source = d.suites[task.suite].url;
          heading = 'Outcome';
          sub = task.suite+' · '+code;
          note = state.mode === 'Overall' ? 'A pass requires success in all applicable modes.' :
            rates.split('').every(v => v === '-') ? 'This mode does not apply to the selected task.' :
            'One result per model on this task. N/A means the mode does not apply.';
          Array.from(rates).forEach((s,i) => add(i,null,'',s));
        } else {
          source = scope.url;
          note = (selected ? 'Calculated from EFE data for this selection.' :
            'Official EFE suite results.') + ' '+rates[0][3]+(rates[0][3] === 1 ? ' task applies. ' : ' tasks apply. ')+'Rates use reported results only.';
          if (state.mode === 'Overall') note += ' A pass requires success in all applicable modes.';
          secondary = 'Solved';
          rates.forEach(([pct,solved,reported,total],i) =>
            add(i,pct,solved+' / '+reported+(reported !== total ? ' · '+total+' total' : '')));
        }
        if (selected) foot = external(d.url,'EFE leaderboard');
      } else if (folder === 'RoboARC') {
        if (task) choice('scope','Selection',['This task','18 selected tasks']);
        choice('mode','Mode',['Standard','Privileged']);
        const single = state.scope === 'This task';
        if (single) sub = code;
        if (!task && code) sub = 'No result for '+code;
        note = single ? 'Three runs per model for this RoboARC task.' :
          'This subset covers 18 of 65 library entries. Rates use three public runs per task.';
        secondary = 'Solved';
        (single ? task : d.modes)[state.mode].forEach(([pct,solved,n],i) => add(i,pct,solved+' / '+n));
      } else {
        const robo = folder === 'RoboEval';
        if (task) choice('scope','Selection',['This task',robo ? '8 tasks' : '20 tasks']);
        const single = state.scope === 'This task';
        if (single) sub = code;
        if (robo) {
          secondary = 'SD (pp)';
          note = 'Bimanual simulation. Standard deviation is in percentage points.';
          if (single && code === 'RE06') note += 'The source benchmark calls this task Cube Handover.';
        } else {
          note = single ? 'Unitree G1 simulation. The benchmark rounds per-task results to whole percentages.' :
            'Official averages for the original 20 Unitree G1 tasks.';
        }
        (single ? task : d.rates).forEach(([pct,sd],i) => add(i,pct,sd == null?'':number(sd)));
      }

      const categorical = heading === 'Outcome';
      const primary = rows.filter(r => !r.incomplete);
      const partial = rows.filter(r => r.incomplete);
      if (!categorical && folder !== 'LIBERO') primary.sort((a,b) => b.pct-a.pct);
      const limit = 7;
      const clipped = primary.length > limit && !state.expanded;
      const visible = clipped ? primary.slice(0,limit) : primary;

      function row(r) {
        const desc = r.ref ? external(r.ref,r.model) : esc(r.model);
        const result = r.status ? '<span class="gs-state gs-'+r.status+'">'+statusLabels[r.status]+'</span>' :
          r.pct == null ? '<span class="gs-state gs-P">Pending</span>' :
          '<span class="gs-number"><i aria-hidden="true"><b style="width:'+r.pct+'%"></b></i><span>'+number(r.pct)+'%</span></span>';
        return '<tr><th scope="row">'+desc+(r.label?'<span>'+esc(r.label)+'</span>':'')+'</th>'+
          (secondary?'<td class="gs-secondary">'+esc(r.extra).replace(' · ','<br>')+'</td>':'')+'<td>'+result+'</td></tr>';
      }

      const more = '<button type="button" class="gs-more" aria-expanded="'+state.expanded+'">'+
        (clipped ? 'Show all '+primary.length+' '+name.toLowerCase()+'s ↓' : 'Show fewer ↑')+'</button>';
      panel.innerHTML =
        '<div class="gs-head"><h3>'+esc(title)+'</h3>'+(sub?'<strong>'+esc(sub)+'</strong>':'')+'</div>'+
        (controls?'<div class="gs-controls">'+controls+'</div>':'')+
        '<p class="gs-note">'+esc(note)+'</p>'+
        '<table class="gs-table'+(secondary?' gs-three':'')+(categorical?' gs-categorical':'')+'" aria-label="'+esc(title)+' '+heading.toLowerCase()+'">'+
        '<thead><tr><th scope="col">'+name+'</th>'+(secondary?'<th scope="col">'+secondary+'</th>':'')+
        '<th scope="col">'+heading+'</th></tr></thead><tbody>'+visible.map(row).join('')+'</tbody>'+
        (partial.length?'<tbody class="gs-partial"><tr><th colspan="'+(secondary ? 3 : 2)+'">Partial reporting at capture</th></tr>'+partial.map(row).join('')+'</tbody>':'')+
        '</table><div class="gs-foot">'+(primary.length>limit ? more : '')+
        '<span>Snapshot '+date(d.date)+'</span>'+external(source,folder === 'EFE' && state.scope === '266 selected tasks'?'Source data':'Source')+foot+'</div>';
      if (focus) panel.querySelector(focus)?.focus({preventScroll:true});
    }
    panel.onchange = event => {
      const key = event.target.dataset.gs;
      if (!key) return;
      state[key] = event.target.value;
      state.expanded = false;
      render('[data-gs="'+key+'"]');
    };
    panel.onclick = event => {
      if (!event.target.closest('.gs-more')) return;
      const before = panel.getBoundingClientRect().top;
      state.expanded = !state.expanded;
      render('.gs-more');
      if (!state.expanded && before < 0) panel.scrollIntoView({block:'start'});
    };
    render();
  };
})();
