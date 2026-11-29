/**
 * 居酒屋 神結（かみむすび）Webサイト 制御スクリプト
 * - 差し替え画像BOXの表示状態同期（syncAssetBoxes）
 * - お品書き写真カルーセルモーダル
 * - 駅からの行き方アコーディオン開閉
 * - 「お店をシェアする」共有モーダル・クリップボードコピー
 */

const SITE_URL = 'http://kami-musubi.com/';
const SELECTORS = {
  assetBoxes: '.asset-box',
  menuTriggers: '.collage-trigger[data-menu-index]',
  menuModal: '#menuCarouselModal'
};

// お品書きカルーセルデータ（img に画像パスを設定すると自動で画像表示に切り替わります）
const MENU_SLIDES = [
  {
    title: 'アサリの酒蒸し',
    desc: 'ふたを開けると、あさりと酒の香りがふわり。残った汁まで飲みたくなる、最初の一杯によく合います。',
    img: 'img/food-asari-1x1.jpg'
  },
  {
    title: 'おでん盛り合わせ',
    desc: 'だしを含んだ大根や練りものを熱々で。ゆっくり飲みたい夜に、ほっとする盛り合わせです。',
    img: ''
  },
  {
    title: 'おろし明太うどん',
    desc: '大根おろしのさっぱり感に、明太子のほどよい辛み。つるっとしたうどんは、食事の締めにも向いています。',
    img: ''
  },
  {
    title: 'お刺身6点盛り合わせ',
    desc: '仕入れに合わせて六種を盛り合わせています。魚ごとの歯ごたえや脂の違いを、少しずつ比べてみてください。',
    img: 'img/hero-twilight-lamp-sashimi1x1.jpg'
  },
  {
    title: 'ガーリックライス',
    desc: 'にんにくをきかせて、熱々に炒めました。香ばしいごはんをしっかり食べたい時におすすめです。',
    img: ''
  },
  {
    title: 'グリーンカレー',
    desc: '青唐辛子とハーブの香りに、ココナッツのまろやかさ。辛さのあとにやさしい甘みも感じます。',
    img: ''
  },
  {
    title: 'さばの塩焼き',
    desc: '皮目は香ばしく、身はふっくら。ほどよい塩加減で、日本酒にもごはんにもよく合う焼きさばです。',
    img: ''
  },
  {
    title: 'シーフードカレー',
    desc: '魚介のだしがカレーに溶け込み、ひと口ごとに旨みが広がります。ごはんが進む味に仕上げました。',
    img: ''
  },
  {
    title: 'タコの唐揚げ',
    desc: '衣はカリッと軽く、噛むとタコの弾力が残ります。揚げたてをハイボールのおともにどうぞ。',
    img: ''
  },
  {
    title: 'とうもろこしの天ぷら',
    desc: 'とうもろこしの自然な甘みを生かした天ぷらです。揚げたての香ばしさに、つい箸が伸びます。',
    img: ''
  },
  {
    title: 'とり皮フリッター',
    desc: 'カリッとした衣の中に、鶏皮のコク。ビールを片手に、もう少しつまみたい時にどうぞ。',
    img: ''
  },
  {
    title: 'ニキータのチャーハン',
    desc: '店長ニキータが手早く炒めるチャーハン。香ばしいごはんでお腹も満たしたい時にどうぞ。',
    img: ''
  },
  {
    title: 'ねぎま串、もも串、皮串',
    desc: 'ねぎま、もも、皮を焼きたてでご用意。串ごとの香ばしさは、ビールや日本酒にもよく合います。',
    img: 'img/food-kushi-1x1..jpg'
  },
  {
    title: 'ピリ辛ジャージャーpizza',
    desc: 'ピリ辛のジャージャーソースと香ばしい生地を合わせたピザ。チーズのコクも加わり、お酒が進む味です。',
    img: ''
  },
  {
    title: 'レッドカレー',
    desc: 'スパイスの辛さとココナッツのコクを重ねたレッドカレー。グリーンカレーとはまた違う、すっきりした後味が印象に残ります。',
    img: ''
  },
  {
    title: '海鮮ポン酢',
    desc: 'ぽん酢の酸味が海鮮の旨みを引き立てます。濃い味の料理の合間にも箸が進む、さっぱりした味わいです。',
    img: ''
  },
  {
    title: '山芋短冊揚げ',
    desc: '外はカリッと、中はほくほく。山芋の甘みと塩気が、お酒の合間にも軽くつまめます。',
    img: ''
  },
  {
    title: '若鶏の唐揚げ',
    desc: '外側は香ばしく、中は肉汁を閉じ込めました。揚げ物が食べたい夜に思い出してほしい定番です。',
    img: 'img/hero-twilight-lamp-teba1x1.jpeg.jpg'
  },
  {
    title: '手羽中甘辛揚げ',
    desc: '甘辛いタレをまとわせた手羽中は、香ばしくて食べごたえも十分。ビールやハイボールによく合います。',
    img: 'img/hero-twilight-lamp-teba1x1.jpeg.jpg'
  },
  {
    title: '大根のバターステーキ',
    desc: '大根をじっくり焼き、バターの香りをまとわせました。表面は香ばしく、大根の甘みが引き立つ味わいです。',
    img: 'img/food-daikon-1x1.jpg'
  },
  {
    title: '馬刺し',
    desc: '赤身の旨みと、やわらかな口あたりが持ち味です。薬味と合わせて、ゆっくりどうぞ。',
    img: ''
  },
  {
    title: '白レバー串',
    desc: '白レバーを香ばしく焼き上げ、濃厚な口あたりを残しました。濃いめのお酒とも好相性です。',
    img: ''
  },
  {
    title: '和風冷やしサラダうどん',
    desc: '冷たいうどんにシャキシャキの野菜を添えたサラダ仕立て。さっぱり食べたい日のごはんにも合います。',
    img: ''
  },
  {
    title: 'ハイボール',
    desc: '炭酸の心地よい刺激と、すっきりした後味。揚げ物や肉料理に合わせて、最初の一杯にもどうぞ。',
    img: 'img/hero-twilight-lamp-highball1x1.jpg'
  }
];

let currentSlideIndex = 0;

/**
 * 差し替えBOX内の <img> に src が設定されているかを判定し、
 * 画像がある場合は枠線・プレースホルダーを自動で切り替える
 */
function syncAssetBoxes() {
  document.querySelectorAll(SELECTORS.assetBoxes).forEach((box) => {
    const img = box.querySelector('img.asset-img');
    if (!img) return;
    const srcVal = (img.getAttribute('src') || '').trim();
    if (srcVal !== '') {
      box.classList.add('has-image');
    } else {
      box.classList.remove('has-image');
    }
  });
}

/** 写真帖モーダルを指定したメニューから開きます。 @param {number} globalIndex */
function openMenuCarousel(globalIndex = 0) {
  currentSlideIndex = Math.max(0, Math.min(globalIndex, MENU_SLIDES.length - 1));
  renderCarouselSlide();

  const modal = document.querySelector(SELECTORS.menuModal);
  if (!modal) return;
  modal.classList.remove('hidden');
  modal.classList.add('flex');
  document.body.style.overflow = 'hidden';
}

/** 写真帖モーダルを閉じます。 */
function closeMenuCarousel() {
  const modal = document.querySelector(SELECTORS.menuModal);
  if (!modal) return;
  modal.classList.add('hidden');
  modal.classList.remove('flex');
  document.body.style.overflow = '';
}

/** モーダル背景のクリックで写真帖を閉じます。 @param {MouseEvent} e */
function handleModalBackdropClick(e) {
  if (e.target && e.target.id === 'menuCarouselModal') {
    closeMenuCarousel();
  }
}

/** 写真帖を前後に移動します。 @param {number} delta */
function stepCarousel(delta) {
  if (!MENU_SLIDES.length) return;
  currentSlideIndex = (currentSlideIndex + delta + MENU_SLIDES.length) % MENU_SLIDES.length;
  renderCarouselSlide();
}

/** 選択されたサムネイルの位置へ移動します。 @param {number} pos */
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
    placeholderEl.innerHTML = `${item.title}<small>MENU_SLIDES[${currentSlideIndex}].img に画像パスを設定</small>`;
  }
  if (mainBox) {
    if ((item.img || '').trim() !== '') {
      mainBox.classList.add('has-image');
    } else {
      mainBox.classList.remove('has-image');
    }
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
    btn.className = 'carousel-thumb';
    if (isCurrent) btn.classList.add('is-current');

    if (hasImg) {
      const thumbImg = document.createElement('img');
      thumbImg.src = mItem.img;
      thumbImg.alt = mItem.title;
      thumbImg.className = 'carousel-thumb-image';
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

/** 駅からの行き方アコーディオンを初期化します。 */
function initWalkingAccordion() {
  const btn = document.getElementById('walkingAccordionBtn');
  const panel = document.getElementById('walkingAccordionPanel');
  const icon = document.getElementById('walkingAccordionIcon');
  if (!btn || !panel) return;

  btn.addEventListener('click', () => {
    const isOpen = !panel.classList.contains('hidden');
    panel.classList.toggle('hidden', isOpen);
    btn.setAttribute('aria-expanded', String(!isOpen));
    if (icon) {
      icon.textContent = isOpen ? 'OPEN' : 'CLOSE';
    }
  });
}

/** 飲み放題対象ドリンクのアコーディオンを初期化します。 */
function initDrinksAccordion() {
  const btn = document.getElementById('drinksAccordionBtn');
  const panel = document.getElementById('drinksAccordionPanel');
  const icon = document.getElementById('drinksAccordionIcon');
  if (!btn || !panel) return;

  btn.addEventListener('click', () => {
    const isOpen = !panel.classList.contains('hidden');
    panel.classList.toggle('hidden', isOpen);
    btn.setAttribute('aria-expanded', String(!isOpen));
    if (icon) icon.textContent = isOpen ? 'OPEN' : 'CLOSE';
  });
}

/** メニュー写真カードとカルーセルを連携します。 */
function initMenuTriggers() {
  document.querySelectorAll(SELECTORS.menuTriggers).forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const index = Number(trigger.getAttribute('data-menu-index'));
      if (Number.isInteger(index)) openMenuCarousel(index);
    });
  });
}

// 「お店をシェアする」共有モーダル初期化
/** 共有モーダル、SNSリンク、コピー操作を初期化します。 */
function initInviteShareModal() {
  const openBtn = document.getElementById('openInviteModalBtn');
  const closeBtn = document.getElementById('closeInviteModalBtn');
  const modal = document.getElementById('inviteShareModal');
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

  /** 共有モーダルを開きます。 */
  function openModal() {
    if (feedback) feedback.textContent = '';
    modal.classList.remove('hidden');
    modal.classList.add('flex');
    document.body.style.overflow = 'hidden';
  }

  /** 共有モーダルを閉じます。 */
  function closeModal() {
    modal.classList.add('hidden');
    modal.classList.remove('flex');
    document.body.style.overflow = '';
  }

  openBtn.addEventListener('click', openModal);
  if (closeBtn) closeBtn.addEventListener('click', closeModal);
  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });

  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(fullShareText);
        } else if (textarea) {
          textarea.select();
          const copied = document.execCommand('copy');
          if (!copied && feedback) feedback.textContent = '選択してコピーしてください';
          if (!copied) return;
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

// キーボード操作（ESCでモーダルを閉じる・左右矢印でカルーセル送り）
document.addEventListener('keydown', (e) => {
  const menuModal = document.getElementById('menuCarouselModal');
  if (menuModal && !menuModal.classList.contains('hidden')) {
    if (e.key === 'Escape') closeMenuCarousel();
    if (e.key === 'ArrowLeft') stepCarousel(-1);
    if (e.key === 'ArrowRight') stepCarousel(1);
  }

  const inviteModal = document.getElementById('inviteShareModal');
  if (inviteModal && !inviteModal.classList.contains('hidden') && e.key === 'Escape') {
    inviteModal.classList.add('hidden');
    inviteModal.classList.remove('flex');
    document.body.style.overflow = '';
  }
});

window.addEventListener('DOMContentLoaded', () => {
  syncAssetBoxes();
  renderCarouselSlide();
  initMenuTriggers();
  initWalkingAccordion();
  initDrinksAccordion();
  initInviteShareModal();
});