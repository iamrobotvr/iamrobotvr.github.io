(() => {
  'use strict';
  const { t } = window.I18N;
  Object.assign(window.I18N_ZH.strings, {
    'Discuss a robot task': '聊聊你的任务需求',
    'Close task request': '关闭需求表单',
    'What should the robot do?': '你想让机器人做什么？',
    'Use current task': '带入当前任务',
    'Use example': '填入示例',
    'Describe the action, objects and setting.': '说说机器人要在什么场景里，对哪些物体做什么动作。',
    'Robot model': '机器人型号',
    'e.g. Franka Panda': '例如 Franka Panda',
    'Success criteria': '成功条件',
    'Optional': '选填',
    'What would a successful attempt look like?': '怎样才算完成任务？物品最终放在哪里？',
    'Copy request': '复制需求',
    'Open email draft': '打开邮件草稿',
    'Please describe the task first.': '请先写下你想让机器人做什么。',
    'Request copied.': '需求已复制。',
    'Select and copy the text below.': '请手动复制下方的需求。',
    'Review the email before you send it. Nothing is sent automatically and no order is placed.': '邮件由你确认后发送，这里不会自动发信或下单。',
    'Self-service task posting is coming soon.': '自助发布任务即将推出。',
    'Apply for a pilot': '申请试点',
    'I Am Robot — Task inquiry': 'I Am Robot 任务需求咨询',
    'We’d like to discuss collecting demonstrations for this task.': '我们想了解这个任务能否采集示范数据。'
  });

  const dialog = document.createElement('dialog');
  dialog.id = 'task-brief';
  dialog.dataset.theme = location.pathname.includes('/lab/') ? 'lab' : 'story';
  dialog.setAttribute('data-i18n-skip', '');
  dialog.setAttribute('aria-labelledby', 'brief-title');
  dialog.setAttribute('aria-describedby', 'brief-note');
  dialog.innerHTML = `
    <div class="brief-heading">
      <h2 id="brief-title" data-text="Discuss a robot task"></h2>
      <button type="button" data-dismiss autofocus>×</button>
    </div>
    <div class="brief-label">
      <label for="brief-task" data-text="What should the robot do?"></label>
      <button type="button" data-fill data-text="Use current task"></button>
    </div>
    <textarea id="brief-task" required rows="3" data-hint="Describe the action, objects and setting."></textarea>
    <label for="brief-model" data-text="Robot model"></label>
    <input id="brief-model" type="text" data-hint="e.g. Franka Panda">
    <label for="brief-goal" data-text="Success criteria"></label>
    <textarea id="brief-goal" rows="2" data-hint="What would a successful attempt look like?"></textarea>
    <div class="brief-actions">
      <a data-draft data-text="Open email draft"></a>
      <button type="button" data-copy data-text="Copy request"></button>
    </div>
    <p role="status"></p>
    <textarea data-manual hidden readonly rows="4"></textarea>
    <p id="brief-note" data-text="Review the email before you send it. Nothing is sent automatically and no order is placed."></p>
    <p data-text="Self-service task posting is coming soon."></p>
    <div class="brief-contact">
      <a href="mailto:hi@cosmicflow.world">hi@cosmicflow.world</a>
      <a href="https://iamrobot.world/#apply" target="_blank" rel="noopener" data-text="Apply for a pilot"></a>
    </div>`;
  const $ = selector => dialog.querySelector(selector);
  const task = $('#brief-task');
  const model = $('#brief-model');
  const goal = $('#brief-goal');
  const manual = $('[data-manual]');
  const status = $('[role="status"]');
  let source, example, body, prefill;

  function update() {
    status.textContent = '';
    manual.hidden = true;
    task.removeAttribute('aria-invalid');
    body = [t('We’d like to discuss collecting demonstrations for this task.'), task.value.trim(),
      model.value.trim() && t('Robot model') + '\n' + model.value.trim(),
      goal.value.trim() && t('Success criteria') + '\n' + goal.value.trim()
    ].filter(Boolean).join('\n\n');
    $('[data-draft]').href = 'mailto:hi@cosmicflow.world?subject=' +
      encodeURIComponent(t('I Am Robot — Task inquiry')) + '&body=' + encodeURIComponent(body);
  }

  function prepare() {
    for (const el of dialog.querySelectorAll('[data-text]')) el.textContent = t(el.dataset.text);
    for (const el of dialog.querySelectorAll('[data-hint]')) el.placeholder = t(el.dataset.hint);
    $('[data-dismiss]').setAttribute('aria-label', t('Close task request'));
    manual.setAttribute('aria-label', t('Copy request'));
    for (const field of [model, goal]) {
      $(`label[for="${field.id}"]`).append(' · ' + t('Optional'));
    }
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
