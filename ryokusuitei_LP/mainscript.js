document.addEventListener('DOMContentLoaded', () => {
  // モックアップ内LPプレビューCTAのデフォルト遷移防止
  const previewCtas = document.querySelectorAll('.js-preview-cta');
  previewCtas.forEach((cta) => {
    cta.addEventListener('click', (event) => {
      event.preventDefault();
    });
  });
});
document.addEventListener('DOMContentLoaded', () => {
  // モックアップ内LPプレビューCTAのデフォルト遷移防止
  const previewCtas = document.querySelectorAll('.js-preview-cta');
  previewCtas.forEach((cta) => {
    cta.addEventListener('click', (event) => {
      event.preventDefault();
    });
  });

  // 画像拡大モーダル（Lightbox）
  const modal = document.getElementById('imageModal');
  const modalImg = document.getElementById('imageModalImg');
  const modalCaption = document.getElementById('imageModalCaption');
  const modalCount = document.getElementById('imageModalCount');
  const modalBody = document.getElementById('imageModalBody');
  const prevBtn = document.getElementById('imageModalPrev');
  const nextBtn = document.getElementById('imageModalNext');
  const closeBtn = document.getElementById('imageModalClose');
  const closeTargets = document.querySelectorAll('[data-modal-close]');

  const triggers = Array.from(document.querySelectorAll('.js-zoom-trigger'));
  if (!modal || triggers.length === 0) return;

  let currentIndex = 0;
  let lastFocusedElement = null;

  const renderSlide = (index) => {
    currentIndex = (index + triggers.length) % triggers.length;
    const target = triggers[currentIndex];
    const img = target.querySelector('img');
    if (!img) return;

    modalImg.src = img.getAttribute('src') || '';
    modalImg.alt = img.getAttribute('alt') || '';
    modalCaption.textContent = target.dataset.caption || img.getAttribute('alt') || '';
    modalCount.textContent = `${currentIndex + 1} / ${triggers.length}`;
    modalBody.scrollTop = 0;
  };

  const openModal = (index) => {
    lastFocusedElement = document.activeElement;
    renderSlide(index);
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
    closeBtn.focus();
  };

  const closeModal = () => {
    modal.hidden = true;
    document.body.style.overflow = '';
    if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') {
      lastFocusedElement.focus();
    }
  };

  triggers.forEach((trigger, index) => {
    trigger.setAttribute('tabindex', '0');
    trigger.setAttribute('role', 'button');
    trigger.addEventListener('click', () => openModal(index));
    trigger.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        openModal(index);
      }
    });
  });

  prevBtn.addEventListener('click', () => renderSlide(currentIndex - 1));
  nextBtn.addEventListener('click', () => renderSlide(currentIndex + 1));
  closeBtn.addEventListener('click', closeModal);
  closeTargets.forEach((el) => el.addEventListener('click', closeModal));

  document.addEventListener('keydown', (event) => {
    if (modal.hidden) return;
    if (event.key === 'Escape') {
      closeModal();
    } else if (event.key === 'ArrowLeft') {
      renderSlide(currentIndex - 1);
    } else if (event.key === 'ArrowRight') {
      renderSlide(currentIndex + 1);
    }
  });
});