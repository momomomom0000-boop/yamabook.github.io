document.addEventListener('DOMContentLoaded', () => {
  initSpMenu();
  initFaqAccordion();
  initReserveModal();
});

/**
 * 1. SPハンバーガーメニュー開閉
 */
function initSpMenu() {
  const spMenuBtn = document.getElementById('btn-sp-menu');
  const spNavDrawer = document.getElementById('sp-nav-drawer');

  if (!spMenuBtn || !spNavDrawer) return;

  spMenuBtn.addEventListener('click', () => {
    const isHidden = spNavDrawer.classList.contains('hidden');
    spNavDrawer.classList.toggle('hidden', !isHidden);
    spMenuBtn.setAttribute('aria-expanded', String(isHidden));
  });

  spNavDrawer.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      spNavDrawer.classList.add('hidden');
      spMenuBtn.setAttribute('aria-expanded', 'false');
    });
  });
}

/**
 * 2. FAQアコーディオン開閉
 */
function initFaqAccordion() {
  document.querySelectorAll('.faq-trigger').forEach((btn) => {
    btn.addEventListener('click', () => {
      btn.closest('.faq-item')?.classList.toggle('is-open');
    });
  });
}

/**
 * 3. 空室確認モーダル
 */
function initReserveModal() {
  const reserveModal = document.getElementById('reserve-modal');
  const bookingForm = document.getElementById('mock-booking-form');
  const bookingFeedback = document.getElementById('booking-feedback');
  const dateInput = document.getElementById('checkin-date');

  if (dateInput) {
    const nextWeek = new Date();
    nextWeek.setDate(nextWeek.getDate() + 7);
    dateInput.value = nextWeek.toISOString().split('T')[0];
  }

  document.querySelectorAll('.js-open-reserve').forEach((btn) => {
    btn.addEventListener('click', () => {
      bookingFeedback?.classList.add('hidden');
      reserveModal?.classList.remove('hidden');
      reserveModal?.classList.add('flex');
    });
  });

  const closeModal = () => {
    reserveModal?.classList.add('hidden');
    reserveModal?.classList.remove('flex');
  };

  document.getElementById('btn-close-modal')?.addEventListener('click', closeModal);
  document.getElementById('btn-cancel-modal')?.addEventListener('click', closeModal);
  reserveModal?.addEventListener('click', (e) => {
    if (e.target === reserveModal) closeModal();
  });

  bookingForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!bookingFeedback || !dateInput) return;
    bookingFeedback.textContent = `${dateInput.value} チェックインの「平日限定・おひとり様リモート滞在プラン（10〜15畳純和室）」に空室がございます（残り2室）。`;
    bookingFeedback.classList.remove('hidden');
  });
}