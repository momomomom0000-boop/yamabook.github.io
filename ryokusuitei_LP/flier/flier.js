document.addEventListener('DOMContentLoaded', () => {
  const stage = document.querySelector('.preview-stage');
  const tabButtons = document.querySelectorAll('[data-view-target]');
  const jumpBackLink = document.querySelector('[data-jump-back]');

  const zoomViewport = document.getElementById('zoom-viewport');
  const sheetsContainer = document.getElementById('sheets-container');
  const zoomButtons = document.querySelectorAll('[data-zoom]');
  const zoomLevelDisplay = document.getElementById('zoom-level');

  let currentZoom = 100;
  const MIN_ZOOM = 70;
  const MAX_ZOOM = 160;
  const ZOOM_STEP = 10;

  // 表示面切り替え（すべて / 表面のみ / 裏面のみ）
  const setView = (targetView) => {
    if (!stage) return;
    stage.setAttribute('data-view', targetView);

    tabButtons.forEach((btn) => {
      const isMatch = btn.getAttribute('data-view-target') === targetView;
      btn.classList.toggle('is-active', isMatch);
      btn.setAttribute('aria-selected', String(isMatch));
    });

    updateZoomLayout();
  };

  tabButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.getAttribute('data-view-target');
      if (target) setView(target);
    });
  });

  // 表面フッター「→詳しくは裏面で」クリック時の挙動
  if (jumpBackLink) {
    jumpBackLink.addEventListener('click', (e) => {
      const currentView = stage?.getAttribute('data-view');
      if (currentView === 'front') {
        e.preventDefault();
        setView('back');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    });
  }

  // 拡大・縮小レイアウトの反映（余白が出ないよう zoom を使用）
  const updateZoomLayout = () => {
    if (!sheetsContainer || !zoomViewport) return;

    const scale = currentZoom / 100;
    sheetsContainer.style.zoom = scale;

    // 拡大時に画面幅を超える場合は左寄せにして横スクロール可能にする
    const scaledWidth = sheetsContainer.offsetWidth * scale;
    if (scaledWidth > zoomViewport.clientWidth) {
      zoomViewport.style.justifyContent = 'flex-start';
    } else {
      zoomViewport.style.justifyContent = 'center';
    }

    if (zoomLevelDisplay) {
      zoomLevelDisplay.textContent = `${currentZoom}%`;
    }
  };

  zoomButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const action = btn.getAttribute('data-zoom');
      if (action === 'in') {
        currentZoom = Math.min(MAX_ZOOM, currentZoom + ZOOM_STEP);
      } else if (action === 'out') {
        currentZoom = Math.max(MIN_ZOOM, currentZoom - ZOOM_STEP);
      } else if (action === 'reset') {
        currentZoom = 100;
      }
      updateZoomLayout();
    });
  });

  window.addEventListener('resize', updateZoomLayout);
  updateZoomLayout();
});