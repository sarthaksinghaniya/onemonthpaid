document.addEventListener('DOMContentLoaded', () => {
  const envelopeScreen = document.getElementById('envelope-screen');
  const envelopeCard = document.getElementById('envelope-card');
  const openSealBtn = document.getElementById('open-seal-btn');
  const replayBtn = document.getElementById('replay-envelope-btn');
  const keepsakeMain = document.getElementById('keepsake-main');
  const revealElements = document.querySelectorAll('.reveal');

  let observer = null;

  function setupScrollReveals() {
    if (!('IntersectionObserver' in window)) {
      revealElements.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    if (observer) {
      observer.disconnect();
    }

    observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.14,
        rootMargin: '0px 0px -30px 0px',
      }
    );

    revealElements.forEach((el) => observer.observe(el));
  }

  function openLetter() {
    envelopeCard.classList.add('is-unfolding');
    envelopeScreen.classList.add('is-opened');
    keepsakeMain.classList.remove('is-hidden');

    window.scrollTo({ top: 0, behavior: 'instant' });
    setupScrollReveals();
  }

  function foldLetter() {
    envelopeCard.classList.remove('is-unfolding');
    envelopeScreen.classList.remove('is-opened');
    keepsakeMain.classList.add('is-hidden');
    revealElements.forEach((el) => el.classList.remove('is-visible'));
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  openSealBtn.addEventListener('click', openLetter);
  replayBtn.addEventListener('click', foldLetter);
});
