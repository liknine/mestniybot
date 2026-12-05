(() => {
  const root = document.documentElement;
  const assets = new URL('.', document.currentScript.src);
  const storageKey = 'mestniy.season.preferences.v1';
  const defaults = { enabled: root.dataset.mestniySeason === 'fir', snow: true, music: false };
  const preferences = { ...defaults };
  let audio;
  let playbackRequested = false;
  let playbackAttempt = 0;
  let playbackFailed = false;
  let telegramInactive = false;

  try {
    const stored = JSON.parse(localStorage.getItem(storageKey));
    for (const key of Object.keys(defaults)) {
      if (typeof stored?.[key] === 'boolean') preferences[key] = stored[key];
    }
  } catch {
    // Storage can be unavailable in private or embedded browsers.
  }

  function canPlay() {
    return preferences.music && preferences.enabled && root.dataset.mestniySeason === 'fir'
      && !telegramInactive && !document.hidden;
  }

  function updateControls() {
    const panel = document.querySelector('.season-settings');
    if (!panel) return;
    for (const toggle of panel.querySelectorAll('[data-season-option]')) {
      toggle.setAttribute('aria-checked', preferences[toggle.dataset.seasonOption]);
    }
    const resume = panel.querySelector('[data-season-resume]');
    resume.hidden = !(canPlay() && !playbackRequested);
    const status = panel.querySelector('[data-season-status]');
    status.textContent = playbackFailed ? 'Не удалось включить звук. Попробуйте ещё раз.' : '';
  }

  function pauseMusic() {
    ++playbackAttempt;
    playbackRequested = false;
    playbackFailed = false;
    audio?.pause();
    updateControls();
  }

  function applyPreferences() {
    if (preferences.enabled) root.dataset.mestniySeason = 'fir';
    else delete root.dataset.mestniySeason;
    root.toggleAttribute('data-mestniy-snow', preferences.snow);
    if (!canPlay()) pauseMusic();
    else updateControls();
  }

  function playMusic() {
    if (!canPlay() || playbackRequested) return;
    if (!audio) {
      audio = new Audio();
      audio.preload = 'none';
      audio.loop = true;
      audio.src = new URL('winter-piano.mp3', assets).href;
      audio.addEventListener('play', () => {
        if (!playbackRequested || !canPlay()) audio.pause();
      });
      audio.addEventListener('pause', () => {
        if (!audio.paused) return;
        playbackRequested = false;
        updateControls();
      });
    }
    playbackRequested = true;
    playbackFailed = false;
    const attempt = ++playbackAttempt;
    updateControls();
    audio.play().catch(() => {
      if (attempt !== playbackAttempt) return;
      playbackRequested = false;
      playbackFailed = true;
      updateControls();
    });
  }

  function changePreference(key) {
    preferences[key] = !preferences[key];
    try { localStorage.setItem(storageKey, JSON.stringify(preferences)); } catch {}
    applyPreferences();
    if (key === 'music' && preferences.music) playMusic();
  }

  function renderSettings(container) {
    const template = document.getElementById('seasonSettingsTemplate');
    container.replaceChildren(template.content.cloneNode(true));
    const panel = container.querySelector('.season-settings');
    panel.addEventListener('click', event => {
      const control = event.target.closest('[data-season-option],[data-season-resume]');
      if (!control) return;
      if (control.hasAttribute('data-season-resume')) playMusic();
      else changePreference(control.dataset.seasonOption);
    });
    updateControls();
    panel.querySelector('[data-season-option="enabled"]').focus({ preventScroll: true });
  }

  function updateVisibility() {
    const inactive = document.hidden || telegramInactive;
    root.toggleAttribute('data-mestniy-suspended', inactive);
    if (inactive) pauseMusic();
    else updateControls();
  }

  document.addEventListener('visibilitychange', updateVisibility);
  window.addEventListener('pagehide', pauseMusic);
  window.Telegram?.WebApp?.onEvent?.('deactivated', () => {
    telegramInactive = true;
    updateVisibility();
  });
  window.Telegram?.WebApp?.onEvent?.('activated', () => {
    telegramInactive = false;
    updateVisibility();
  });
  new MutationObserver(() => {
    if (root.dataset.mestniySeason !== 'fir') pauseMusic();
  }).observe(root, { attributes: true, attributeFilter: ['data-mestniy-season'] });

  window.mestniySeason = { renderSettings, pauseMusic };
  applyPreferences();
})();
