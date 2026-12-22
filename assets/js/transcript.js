// Podcast transcript: follow playback, jump to a timestamp
// Moved from layouts/podcast/single.html; loaded at the same place, without defer.
(function() {
  const audio = document.getElementById('audio-player');
  const cues = Array.from(document.querySelectorAll('.transcript-cue'));
  if (!audio || !cues.length) return;
  const box = document.querySelector('.transcript-content');
  let active = null;

  // Highlight the current block during playback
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
      // Scroll only inside the panel, never jerk the page
      box.scrollTop = current.offsetTop - box.clientHeight / 3;
    }
    active = current;
  });

  // A click on a timestamp jumps there; through the play button, so the icon switches too
  cues.forEach(cue => {
    cue.querySelector('.transcript-time').addEventListener('click', () => {
      audio.currentTime = Number(cue.dataset.start);
      if (audio.paused) document.getElementById('play-pause').click();
    });
  });
})();
