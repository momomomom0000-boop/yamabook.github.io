/**
 * 居酒屋 神結（かみむすび）Webサイト 制御スクリプト
 * - 差し替え画像BOXの表示状態同期（syncAssetBoxes）
 * - お品書き写真カルーセルモーダル（一意IDによる照合・フォーカス管理）
 * - 飲み放題・駅からの行き方アコーディオン開閉
 * - 「神結をシェアする」共有モーダル・クリップボードコピー
 */

const SITE_URL = 'https://kami-musubi.com/';
const SELECTORS = {
  assetBoxes: '.asset-box',
  menuTriggers: '.collage-trigger[data-menu-id]',
  menuModal: '#menuCarouselModal',
  inviteModal: '#inviteShareModal',
  focusable: 'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])'
};

// お品書きカルーセルデータ（未設定スライド img: '' も意見収集段階のため維持）
const MENU_SLIDES = [
  {
    id: 'karaage',
    title: '若鶏の唐揚げ',
    desc: '外側は香ばしく、中は肉汁を閉じ込めました。揚げ物が食べたい夜に思い出してほしい定番です。',
    // ※若鶏の唐揚げ写真を用意でき次第差し替え予定（現在は手羽中写真を流用）
    img: 'img/hero-twilight-lamp-teba1x1.jpeg.jpg'
  },
  {
    id: 'asari',
    title: 'アサリの酒蒸し',
    desc: 'ふたを開けると、あさりと酒の香りがふわり。残った汁まで飲みたくなる、最初の一杯によく合います。',
    img: 'img/food-asari-1x1.jpg'
  },
  {
    id: 'sashimi',
    title: 'お刺身盛り合わせ',
    desc: '仕入れに合わせて旬の魚を盛り合わせています。魚ごとの歯ごたえや脂の違いを、少しずつ比べてみてください。',
    img: 'img/hero-twilight-lamp-sashimi1x1.jpg'
  },
  {
    id: 'daikon',
    title: '大根のバターステーキ',
    desc: '大根をじっくり焼き、バターの香りをまとわせました。表面は香ばしく、大根の甘みが引き立つ味わいです。',
    img: 'img/food-daikon-1x1.jpg'
  },
  {
    id: 'japanese-pizza',
    title: '香ばし和風仕立ての特製ピザ',
    desc: '姉妹店での経験を生かした特製ピザ。お酒にも合う香ばしい和風仕立てでお作りします。',
    img: ''
  },
  {
    id: 'sake-hououbiden',
    title: '鳳凰美田・而今 ほか',
    desc: '華やかな吟醸香と透明感のある旨みが魅力の厳選純米酒。その日の仕入れに合わせておすすめをご案内します。',
    img: 'img/hero-twilight-lamp-sake3-1x1.jpg'
  },
  {
    id: 'sake-dassai',
    title: '獺祭・列 ほか銘酒',
    desc: 'すっきりとした飲み口から食事に寄り添う一本まで、日本酒が初めての方にも飲みやすい銘柄を取り揃えています。',
    img: 'img/hero-twilight-lamp-sake1x1.jpg'
  },
  {
    id: 'sake-sawanohana',
    title: '澤の花・飲み比べ',
    desc: '季節ごとの限定酒や希少銘柄も入荷。お好みに合わせて冷酒・燗酒でもお楽しみいただけます。',
    img: 'img/hero-twilight-lamp-sake21x1.jpg'
  },
  {
    id: 'sake-shuki',
    title: '涼やかな酒器と一献',
    desc: 'お好みの日本酒を、その日にぴったりの酒器でお注ぎします。ゆっくりと語らう夜にどうぞ。',
    img: ''
  },
  {
    id: 'oden',
    title: 'おでん盛り合わせ',
    desc: 'だしを含んだ大根や練りものを熱々で。ゆっくり飲みたい夜に、ほっとする盛り合わせです。',
    img: ''
  },
  {
    id: 'mentaiko-udon',
    title: 'おろし明太うどん',
    desc: '大根おろしのさっぱり感に、明太子のほどよい辛み。つるっとしたうどんは、食事の締めにも向いています。',
    img: ''
  },
  {
    id: 'garlic-rice',
    title: 'ガーリックライス',
    desc: 'にんにくをきかせて、熱々に炒めました。香ばしいごはんをしっかり食べたい時におすすめです。',
    img: ''
  },
  {
    id: 'green-curry',
    title: 'グリーンカレー',
    desc: '青唐辛子とハーブの香りに、ココナッツのまろやかさ。辛さのあとにやさしい甘みも感じます。',
    img: ''
  },
  {
    id: 'shioyaki-saba',
    title: 'さばの塩焼き',
    desc: '皮目は香ばしく、身はふっくら。ほどよい塩加減で、日本酒にもごはんにもよく合う焼きさばです。',
    img: ''
  },
  {
    id: 'seafood-curry',
    title: 'シーフードカレー',
    desc: '魚介のだしがカレーに溶け込み、ひと口ごとに旨みが広がります。ごはんが進む味に仕上げました。',
    img: ''
  },
  {
    id: 'tako-karaage',
    title: 'タコの唐揚げ',
    desc: '衣はカリッと軽く、噛むとタコの弾力が残ります。揚げたてをハイボールのおともにどうぞ。',
    img: ''
  },
  {
    id: 'corn-tempura',
    title: 'とうもろこしの天ぷら',
    desc: 'とうもろこしの自然な甘みを生かした天ぷらです。揚げたての香ばしさに、つい箸が伸びます。',
    img: ''
  },
  {
    id: 'torikawa-fritter',
    title: 'とり皮フリッター',
    desc: 'カリッとした衣の中に、鶏皮のコク。ビールを片手に、もう少しつまみたい時にどうぞ。',
    img: ''
  },
  {
    id: 'chahan',
    title: 'ニキータのチャーハン',
    desc: '店主ニキータが手早く炒めるチャーハン。香ばしいごはんでお腹も満たしたい時にどうぞ。',
    img: 'img/hero-twilight-lamp-chahan1x1.jpg'
  },
  {
    id: 'kushi',
    title: 'ねぎま串、もも串、皮串',
    desc: 'ねぎま、もも、皮を焼きたてでご用意。串ごとの香ばしさは、ビールや日本酒にもよく合います。',
    img: 'img/food-kushi-1x1..jpg'
  },
  {
    id: 'jajang-pizza',
    title: 'ピリ辛ジャージャーpizza',
    desc: 'ピリ辛のジャージャーソースと香ばしい生地を合わせたピザ。チーズのコクも加わり、お酒が進む味です。',
    img: ''
  },
  {
    id: 'red-curry',
    title: 'レッドカレー',
    desc: 'スパイスの辛さとココナッツのコクを重ねたレッドカレー。グリーンカレーとはまた違う、すっきりした後味が印象に残ります。',
    img: ''
  },
  {
    id: 'kaisen-ponzu',
    title: '海鮮ポン酢',
    desc: 'ぽん酢の酸味が海鮮の旨みを引き立てます。濃い味の料理の合間にも箸が進む、さっぱりした味わいです。',
    img: ''
  },
  {
    id: 'yamaimo',
    title: '山芋短冊揚げ',
    desc: '外はカリッと、中はほくほく。山芋の甘みと塩気が、お酒の合間にも軽くつまめます。',
    img: ''
  },
  {
    id: 'teba',
    title: '手羽中甘辛揚げ',
    desc: '甘辛いタレをまとわせた手羽中は、香ばしくて食べごたえも十分。ビールやハイボールによく合います。',
    img: 'img/hero-twilight-lamp-teba1x1.jpeg.jpg'
  },
  {
    id: 'basashi',
    title: '馬刺し',
    desc: '赤身の旨みと、やわらかな口あたりが持ち味です。薬味と合わせて、ゆっくりどうぞ。',
    img: ''
  },
  {
    id: 'shiro-lever',
    title: '白レバー串',
    desc: '白レバーを香ばしく焼き上げ、濃厚な口あたりを残しました。濃いめのお酒とも好相性です。',
    img: ''
  },
  {
    id: 'salad-udon',
    title: '和風冷やしサラダうどん',
    desc: '冷たいうどんにシャキシャキの野菜を添えたサラダ仕立て。さっぱり食べたい日のごはんにも合います。',
    img: ''
  },
  {
    id: 'highball',
    title: 'ハイボール',
    desc: '炭酸の心地よい刺激と、すっきりした後味。揚げ物や肉料理に合わせて、最初の一杯にもどうぞ。',
    img: 'img/hero-twilight-lamp-highball1x1.jpg'
  }
];

let currentSlideIndex = 0;
let lastFocusedElement = null;

/**
 * 差し替えBOX内の <img> に src が設定されているかを判定し、
 * 画像がある場合は枠線・プレースホルダーを自動で切り替える
 */
function syncAssetBoxes() {
  document.querySelectorAll(SELECTORS.assetBoxes).forEach((box) => {
    const img = box.querySelector('img.asset-img');
    if (!img) return;
    const srcVal = (img.getAttribute('src') || '').trim();
    box.classList.toggle('has-image', srcVal !== '');
  });
}

/** モーダル内のフォーカス可能要素一覧を取得します。 */
function getFocusableElements(container) {
  return Array.from(container.querySelectorAll(SELECTORS.focusable)).filter(
    (el) => el.offsetParent !== null || el === document.activeElement
  );
}

/** モーダルを開き、フォーカスを移動します。 */
function openModalElement(modal, focusTarget) {
  if (!modal) return;
  lastFocusedElement = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  modal.classList.remove('hidden');
  modal.classList.add('flex');
  document.body.style.overflow = 'hidden';

  const target = focusTarget || getFocusableElements(modal)[0];
  if (target) {
    requestAnimationFrame(() => target.focus());
  }
}

/** モーダルを閉じ、元の要素へフォーカスを復帰します。 */
function closeModalElement(modal) {
  if (!modal || modal.classList.contains('hidden')) return;
  modal.classList.add('hidden');
  modal.classList.remove('flex');
  document.body.style.overflow = '';

  if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') {
    lastFocusedElement.focus();
  }
  lastFocusedElement = null;
}

/** 写真帖モーダルを指定した位置から開きます。 */
function openMenuCarousel(globalIndex = 0) {
  if (!MENU_SLIDES.length) return;
  currentSlideIndex = Math.max(0, Math.min(globalIndex, MENU_SLIDES.length - 1));
  renderCarouselSlide();

  const modal = document.querySelector(SELECTORS.menuModal);
  const closeBtn = document.getElementById('closeMenuModalBtn');
  openModalElement(modal, closeBtn);
}

/** 写真帖モーダルを一意IDから開きます。 */
function openMenuCarouselById(menuId) {
  const foundIndex = MENU_SLIDES.findIndex((item) => item.id === menuId);
  openMenuCarousel(foundIndex >= 0 ? foundIndex : 0);
}

/** 写真帖モーダルを閉じます。 */
function closeMenuCarousel() {
  const modal = document.querySelector(SELECTORS.menuModal);
  closeModalElement(modal);
}

/** モーダル背景のクリックで写真帖を閉じます。 */
function handleModalBackdropClick(e) {
  if (e.target && e.target.id === 'menuCarouselModal') {
    closeMenuCarousel();
  }
}

/** 写真帖を前後に移動します。 */
function stepCarousel(delta) {
  if (!MENU_SLIDES.length) return;
  currentSlideIndex = (currentSlideIndex + delta + MENU_SLIDES.length) % MENU_SLIDES.length;
  renderCarouselSlide();
}

/** 選択されたサムネイルの位置へ移動します。 */
function jumpCarousel(pos) {
  if (!Number.isInteger(pos) || pos < 0 || pos >= MENU_SLIDES.length) return;
  currentSlideIndex = pos;
  renderCarouselSlide();
}

/** 現在の写真、説明、番号、サムネイルを描画します。 */
function renderCarouselSlide() {
  const item = MENU_SLIDES[currentSlideIndex];
  if (!item) return;

  const mainImg = document.getElementById('carouselMainImage');
  const mainBox = mainImg ? mainImg.closest('.asset-box') : null;
  const placeholderEl = document.getElementById('carouselPlaceholderText');

  if (mainImg) {
    mainImg.setAttribute('src', item.img || '');
    mainImg.alt = item.title;
  }
  if (placeholderEl) {
    placeholderEl.innerHTML = `${item.title}<small>店頭にてご用意しております</small>`;
  }
  if (mainBox) {
    mainBox.classList.toggle('has-image', (item.img || '').trim() !== '');
  }

  const titleEl = document.getElementById('carouselItemTitle');
  const descEl = document.getElementById('carouselItemDesc');
  const counterEl = document.getElementById('carouselSlideCounter');

  if (titleEl) titleEl.textContent = item.title;
  if (descEl) descEl.textContent = item.desc;
  if (counterEl) counterEl.textContent = `${currentSlideIndex + 1} / ${MENU_SLIDES.length}`;

  const thumbsWrap = document.getElementById('carouselThumbs');
  if (!thumbsWrap) return;
  thumbsWrap.innerHTML = '';

  MENU_SLIDES.forEach((mItem, idx) => {
    const isCurrent = idx === currentSlideIndex;
    const hasImg = (mItem.img || '').trim() !== '';

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.addEventListener('click', () => jumpCarousel(idx));
    btn.title = mItem.title;
    btn.setAttribute('aria-label', `${mItem.title} を表示`);
    btn.className = 'carousel-thumb';
    if (isCurrent) {
      btn.classList.add('is-current');
      btn.setAttribute('aria-current', 'true');
    }

    if (hasImg) {
      const thumbImg = document.createElement('img');
      thumbImg.src = mItem.img;
      thumbImg.alt = mItem.title;
      btn.appendChild(thumbImg);
    } else {
      const number = document.createElement('span');
      number.className = 'carousel-thumb-number';
      number.textContent = String(idx + 1).padStart(2, '0');
      btn.appendChild(number);
    }
    thumbsWrap.appendChild(btn);
  });
}

/** 共通アコーディオン開閉初期化 */
function initAccordion(btnId, panelId, iconId) {
  const btn = document.getElementById(btnId);
  const panel = document.getElementById(panelId);
  const icon = document.getElementById(iconId);
  if (!btn || !panel) return;

  btn.addEventListener('click', () => {
    const isOpen = !panel.classList.contains('hidden');
    panel.classList.toggle('hidden', isOpen);
    btn.setAttribute('aria-expanded', String(!isOpen));
    if (icon) icon.textContent = isOpen ? '↓' : '↑';
  });
}

/** メニュー写真カードとカルーセルをIDベースで連携します。 */
function initMenuTriggers() {
  document.querySelectorAll(SELECTORS.menuTriggers).forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const menuId = trigger.getAttribute('data-menu-id');
      if (menuId) openMenuCarouselById(menuId);
    });
  });
}

/** 「神結をシェアする」共有モーダル初期化 */
function initInviteShareModal() {
  const openBtn = document.getElementById('openInviteModalBtn');
  const closeBtn = document.getElementById('closeInviteModalBtn');
  const modal = document.querySelector(SELECTORS.inviteModal);
  const textarea = document.getElementById('inviteShareText');
  const copyBtn = document.getElementById('copyInviteTextBtn');
  const feedback = document.getElementById('inviteCopyFeedback');
  const fbLink = document.getElementById('shareFacebookLink');
  const xLink = document.getElementById('shareXLink');
  const lineLink = document.getElementById('shareLineLink');
  if (!openBtn || !modal) return;

  const shareUrl = SITE_URL;
  const messageBody = '鶴間駅近くの居酒屋「神結」、料理もお酒もいろいろあって居心地いいよ！今度どう？';
  const fullShareText = `${messageBody}\n${shareUrl}`;

  if (textarea) textarea.value = fullShareText;
  if (fbLink) {
    fbLink.href = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`;
  }
  if (xLink) {
    xLink.href = `https://twitter.com/intent/tweet?text=${encodeURIComponent(messageBody)}&url=${encodeURIComponent(shareUrl)}`;
  }
  if (lineLink) {
    lineLink.href = `https://line.me/R/msg/text/?${encodeURIComponent(fullShareText)}`;
  }

  openBtn.addEventListener('click', () => {
    if (feedback) feedback.textContent = '';
    openModalElement(modal, closeBtn);
  });

  if (closeBtn) {
    closeBtn.addEventListener('click', () => closeModalElement(modal));
  }

  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModalElement(modal);
  });

  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(fullShareText);
        } else if (textarea) {
          textarea.select();
          const copied = document.execCommand('copy');
          if (!copied) {
            if (feedback) feedback.textContent = '選択してコピーしてください';
            return;
          }
        } else {
          if (feedback) feedback.textContent = 'コピーできませんでした。文面を選択してコピーしてください';
          return;
        }
        if (feedback) feedback.textContent = 'コピーしました！';
      } catch (error) {
        if (feedback) feedback.textContent = 'コピーできませんでした。文面を選択してコピーしてください';
      }
    });
  }
}

/** モーダル内のフォーカストラップ処理 */
function trapFocusInModal(e, modal) {
  if (e.key !== 'Tab') return;
  const focusables = getFocusableElements(modal);
  if (!focusables.length) return;
  const first = focusables[0];
  const last = focusables[focusables.length - 1];

  if (e.shiftKey && document.activeElement === first) {
    e.preventDefault();
    last.focus();
  } else if (!e.shiftKey && document.activeElement === last) {
    e.preventDefault();
    first.focus();
  }
}

// キーボード操作（ESCで閉じる・左右矢印でカルーセル送り・Tabフォーカストラップ）
document.addEventListener('keydown', (e) => {
  const menuModal = document.querySelector(SELECTORS.menuModal);
  if (menuModal && !menuModal.classList.contains('hidden')) {
    if (e.key === 'Escape') closeMenuCarousel();
    if (e.key === 'ArrowLeft') stepCarousel(-1);
    if (e.key === 'ArrowRight') stepCarousel(1);
    trapFocusInModal(e, menuModal);
    return;
  }

  const inviteModal = document.querySelector(SELECTORS.inviteModal);
  if (inviteModal && !inviteModal.classList.contains('hidden')) {
    if (e.key === 'Escape') closeModalElement(inviteModal);
    trapFocusInModal(e, inviteModal);
  }
});

window.addEventListener('DOMContentLoaded', () => {
  syncAssetBoxes();
  renderCarouselSlide();
  initMenuTriggers();
  initAccordion('walkingAccordionBtn', 'walkingAccordionPanel', 'walkingAccordionIcon');
  initAccordion('drinksAccordionBtn', 'drinksAccordionPanel', 'drinksAccordionIcon');
  initInviteShareModal();
});