// Podcast transcript: follow playback, jump to a timestamp
// Moved from layouts/podcast/single.html; loaded at the same place, without defer.
(function() {
  const audio = document.getElementById('audio-player');
  const cues = Array.from(document.querySelectorAll('.transcript-cue'));
  if (!audio || !cues.length) return;
  const box = document.querySelector('.transcript-content');
  let active = null;

  // Az aktuális blokk kiemelése lejátszás közben
  audio.addEventListener('timeupdate', () => {
    let current = null;
    for (const cue of cues) {
      if (Number(cue.dataset.start) <= audio.currentTime) current = cue;
      else break;
    }
    if (current === active) return;
    if (active) active.classList.remove('is-active');
    if (current) {
      current.classList.add('is-active');
      // Csak a panelen belül görgetünk, az oldalt nem rántjuk el
      box.scrollTop = current.offsetTop - box.clientHeight / 3;
    }
    active = current;
  });

  // Időbélyegre kattintva oda ugrik; a play gombon keresztül, hogy az ikon is váltson
  cues.forEach(cue => {
    cue.querySelector('.transcript-time').addEventListener('click', () => {
      audio.currentTime = Number(cue.dataset.start);
      if (audio.paused) document.getElementById('play-pause').click();
    });
  });
})();
