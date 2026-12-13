// Podcast audio player controls
// Moved from layouts/partials/podcast-player.html; loaded at the same place, without defer.
(function() {
  const audio = document.getElementById('audio-player');
  if (!audio) return;
  
  const playPauseBtn = document.getElementById('play-pause');
  const playIcon = document.querySelector('.play-icon');
  const pauseIcon = document.querySelector('.pause-icon');
  const progressBar = document.getElementById('progress-bar');
  const currentTimeDisplay = document.getElementById('current-time');
  const durationDisplay = document.getElementById('duration');
  const muteBtn = document.getElementById('mute-button');
  const volumeIcon = document.querySelector('.volume-icon');
  const muteIcon = document.querySelector('.mute-icon');
  const volumeSlider = document.getElementById('volume-slider');
  
  function formatTime(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  }
  
  playPauseBtn.addEventListener('click', () => {
    if (audio.paused) {
      audio.play();
      playIcon.style.display = 'none';
      pauseIcon.style.display = 'block';
    } else {
      audio.pause();
      playIcon.style.display = 'block';
      pauseIcon.style.display = 'none';
    }
  });
  
  audio.addEventListener('timeupdate', () => {
    const progress = (audio.currentTime / audio.duration) * 100;
    progressBar.value = progress || 0;
    currentTimeDisplay.textContent = formatTime(audio.currentTime);
  });
  
  audio.addEventListener('loadedmetadata', () => {
    durationDisplay.textContent = formatTime(audio.duration);
  });
  
  progressBar.addEventListener('input', () => {
    const time = (progressBar.value / 100) * audio.duration;
    audio.currentTime = time;
  });
  
  muteBtn.addEventListener('click', () => {
    audio.muted = !audio.muted;
    volumeIcon.style.display = audio.muted ? 'none' : 'block';
    muteIcon.style.display = audio.muted ? 'block' : 'none';
  });
  
  volumeSlider.addEventListener('input', () => {
    audio.volume = volumeSlider.value / 100;
  });
})();
