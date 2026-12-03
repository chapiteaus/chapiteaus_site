(function () {
  const audio = document.getElementById('bg-music');
  const btn = document.getElementById('audio-toggle');

  // Громкость — 15% (тихая)
  audio.volume = 0.15;
  // Включаем цикл на всякий случай, даже если в HTML не указан
  audio.loop = true;

  let playing = false;

  btn.addEventListener('click', async () => {
    try {
      if (!playing) {
        await audio.play();
        playing = true;
        btn.textContent = '❚❚';
      } else {
        audio.pause();
        playing = false;
        btn.textContent = '♪';
      }
    } catch (e) {
      console.warn('Ошибка музыки:', e);
      // Если файл не найден — скажем об этом
      alert('Не удалось запустить музыку. Проверь, что файл ambient.mp3 лежит в папке с сайтом.');
    }
  });
})();