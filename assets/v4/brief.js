(() => {
  'use strict';
  const { t, lang } = window.I18N;
  Object.assign(window.I18N_ZH.strings, {
    'Request custom data': '定制训练数据',
    'Close task request': '关闭需求表单',
    'We agree on the task and data format, then collect a small batch for your review. We discuss commercial training rights separately before the pilot.': '先定好任务和数据格式，再试采一小批供你验收。用于商用训练时，我们会提前和你商定授权范围。',
    'Explore 7 public samples': '查看 7 条公开样例',
    'What should the robot do?': '你想让机器人做什么？',
    'Use current task': '带入当前任务',
    'Use example': '填入示例',
    'For example, pick up a bottle from the table and stand it on the cabinet.': '例如，把桌上的瓶子竖放到柜顶。',
    'Add collection details (optional)': '补充采集需求（选填）',
    'Robot model': '机器人型号',
    'Arm or gripper': '机械臂或夹爪型号',
    'Target batch size': '期望示范条数',
    'Number of runs': '需要多少条？',
    'Success criteria': '成功标准',
    'What counts as a successful run?': '机器人做到哪一步算成功？',
    'Intended use': '数据用途',
    'Research or commercial training': '例如，科研或商用模型训练',
    'Copy request': '复制需求',
    'Open email draft': '打开邮件草稿',
    'Please describe the task first.': '请先写下你想让机器人做什么。',
    'Request copied.': '需求已复制。',
    'Select and copy the text below.': '请手动复制下方的需求。',
    'Send the draft from your email app to request a pilot.': '在邮箱里确认并发送草稿，即可申请试采。',
    'I Am Robot — Custom data pilot': 'I Am Robot 定制数据试采申请',
    'We would like to run a pilot to collect robot training demonstrations for this task.': '我们想为以下机器人任务试采一批训练示范。'
  });

  const dialog = document.createElement('dialog');
  dialog.id = 'task-brief';
  dialog.dataset.theme = location.pathname.includes('/lab/') ? 'lab' : 'story';
  dialog.setAttribute('data-i18n-skip', '');
  dialog.setAttribute('aria-labelledby', 'brief-title');
  dialog.setAttribute('aria-describedby', 'brief-process brief-note');
  dialog.innerHTML = `
    <div class="brief-heading">
      <h2 id="brief-title" data-text="Request custom data"></h2>
      <button type="button" data-dismiss autofocus>×</button>
    </div>
    <p id="brief-process" data-text="We agree on the task and data format, then collect a small batch for your review. We discuss commercial training rights separately before the pilot."></p>
    <div class="brief-label">
      <label for="brief-task" data-text="What should the robot do?"></label>
      <button type="button" data-fill data-text="Use current task"></button>
    </div>
    <textarea id="brief-task" required rows="3" data-hint="For example, pick up a bottle from the table and stand it on the cabinet."></textarea>
    <details>
      <summary data-text="Add collection details (optional)"></summary>
      <div class="brief-pair">
        <div>
          <label for="brief-model" data-text="Robot model"></label>
          <input id="brief-model" type="text" data-hint="Arm or gripper">
        </div>
        <div>
          <label for="brief-count" data-text="Target batch size"></label>
          <input id="brief-count" type="text" inputmode="numeric" data-hint="Number of runs">
        </div>
      </div>
      <label for="brief-goal" data-text="Success criteria"></label>
      <textarea id="brief-goal" rows="2" data-hint="What counts as a successful run?"></textarea>
      <label for="brief-use" data-text="Intended use"></label>
      <input id="brief-use" type="text" data-hint="Research or commercial training">
    </details>
    <div class="brief-actions">
      <a data-draft data-text="Open email draft"></a>
      <button type="button" data-copy data-text="Copy request"></button>
    </div>
    <p role="status"></p>
    <textarea data-manual hidden readonly rows="4"></textarea>
    <p id="brief-note" data-text="Send the draft from your email app to request a pilot."></p>
    <div class="brief-contact">
      <a href="mailto:hi@cosmicflow.world" data-contact>hi@cosmicflow.world</a>
      <a data-samples target="_blank" rel="noopener" data-text="Explore 7 public samples"></a>
    </div>`;
  const $ = selector => dialog.querySelector(selector);
  const task = $('#brief-task');
  const fields = dialog.querySelectorAll('details label');
  const manual = $('[data-manual]');
  const status = $('[role="status"]');
  let source, example, body, prefill;

  function update() {
    status.textContent = '';
    manual.hidden = true;
    task.removeAttribute('aria-invalid');
    const sections = [t('We would like to run a pilot to collect robot training demonstrations for this task.'), task.value.trim()];
    for (const label of fields) {
      const value = $('#' + label.htmlFor).value.trim();
      if (value) sections.push(label.textContent + '\n' + value);
    }
    body = sections.join('\n\n');
    const recipient = 'mailto:hi@cosmicflow.world';
    const draft = recipient + '?subject=' + encodeURIComponent(t('I Am Robot — Custom data pilot')) +
      '&body=' + encodeURIComponent(body);
    $('[data-draft]').href = draft;
    $('[data-contact]').href = task.value.trim() ? draft : recipient;
  }

  function prepare() {
    for (const el of dialog.querySelectorAll('[data-text]')) el.textContent = t(el.dataset.text);
    for (const el of dialog.querySelectorAll('[data-hint]')) el.placeholder = t(el.dataset.hint);
    $('[data-dismiss]').setAttribute('aria-label', t('Close task request'));
    manual.setAttribute('aria-label', t('Copy request'));
    $('[data-samples]').href = (dialog.dataset.theme === 'lab' ? '../' : '') + 'data/?lang=' + lang() + '#samples';
    const current = [...document.querySelectorAll('[data-brief-task]')].find(el =>
      el.getClientRects().length && getComputedStyle(el).visibility !== 'hidden' && el.innerText.trim());
    example = source.dataset.task?.trim() || current?.innerText.trim() || document.querySelector('#request a')?.dataset.task;
    $('[data-fill]').textContent = t(source.hasAttribute('data-prefill') || (current && !source.dataset.task) ? 'Use current task' : 'Use example');
    $('[data-fill]').hidden = !example;
    update();
  }

  function valid() {
    if (task.value.trim()) return true;
    status.textContent = t('Please describe the task first.');
    task.setAttribute('aria-invalid', 'true');
    task.focus();
    return false;
  }
  $('[data-draft]').addEventListener('click', event => { if (!valid()) event.preventDefault(); });
  $('[data-copy]').addEventListener('click', async () => {
    if (!valid()) return;
    try {
      await navigator.clipboard.writeText(body);
      status.textContent = t('Request copied.');
    } catch {
      status.textContent = t('Select and copy the text below.');
      manual.value = body;
      manual.hidden = false;
      manual.focus();
      manual.select();
    }
  });
  $('[data-fill]').addEventListener('click', () => {
    task.value = prefill = example;
    update();
    task.focus();
  });
  dialog.addEventListener('input', update);
  $('[data-dismiss]').addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => {
    dialog.remove();
    if (location.hash === '#request') history.replaceState(null,'',location.pathname+location.search);
    source.focus({ preventScroll: true });
  });
  document.addEventListener('langchange', () => { if (dialog.open) prepare(); });
  document.addEventListener('click', event => {
    const link = event.target.closest('a[href="#request"]');
    if (!link) return;
    event.preventDefault();
    source = link;
    // A second replay may replace an untouched example, but never overwrite a draft.
    if (source.hasAttribute('data-prefill') && (!task.value.trim() || task.value === prefill)) {
      task.value = prefill = source.dataset.task;
    }
    prepare();
    document.body.append(dialog);
    dialog.showModal();
    dialog.scrollTop = 0;
  });
})();
