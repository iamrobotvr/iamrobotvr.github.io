(() => {
  const map = document.getElementById('network');
  const detail = document.getElementById('network-detail');
  const controls = map.querySelectorAll('.network-pause');
  const inline = map.querySelectorAll('.network-map .network-motion use');
  const expanded = detail.querySelectorAll('.network-motion use');

  function setPaused(paused) {
    controls.forEach(control => { control.checked = paused; });
  }
  controls.forEach(control => {
    control.addEventListener('change', () => setPaused(control.checked));
  });
  setPaused(controls[0].checked);
  detail.addEventListener('toggle', event => {
    if (event.newState !== 'open') return;
    // The popover's CSS animations are created only when it becomes visible.
    expanded.forEach((group, index) => {
      const source = inline[index].getAnimations?.()[0];
      const destination = group.getAnimations?.()[0];
      if (source?.currentTime != null && destination) destination.currentTime = source.currentTime;
    });
  });
})();
