/**
 * 居酒屋 神結（かみむすび）Webサイト 制御スクリプト
 * - 画像表示状態・ぼかし背景の同期（syncAssetBoxes）
 * - お品書き写真カルーセルモーダル（一意IDによる照合・フォーカス管理）
 * - 飲み放題・駅からの行き方アコーディオン開閉
 * - 「神結をシェアする」共有モーダル・クリップボードコピー
 */

const SITE_URL = 'https://kami-musubi.com/';
const SELECTORS = {
  assetBoxes: '.asset-box',
  menuTriggers: '.collage-trigger[data-menu-id]',
  accessTriggers: '.access-photo-trigger[data-access-index]',
  menuModal: '#menuCarouselModal',
  accessModal: '#accessCarouselModal',
  courseModal: '#courseCarouselModal',
  courseTriggers: '.course-photo-trigger[data-course-index]',
  inviteModal: '#inviteShareModal',
  equalGroups: '[data-equal-group]',
  focusable: 'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])'
};

// お品書きカルーセルデータ
const MENU_SLIDES = [
  {
    id: 'karaage',
    category: 'food',
    title: '若鶏の唐揚げ',
    desc: '外側は香ばしく、中は肉汁を閉じ込めました。揚げ物が食べたい夜に思い出してほしい定番です。',
    img: 'img/chicken-karaage.jpg'
  },
  {
    id: 'asari',
    category: 'food',
    title: 'アサリの酒蒸し',
    desc: 'ふたを開けると、あさりと酒の香りがふわり。残った汁まで飲みたくなる、最初の一杯によく合います。',
    img: 'img/food-asari-1x1.jpg'
  },
  {
    id: 'sashimi',
    category: 'food',
    title: 'お刺身盛り合わせ',
    desc: '仕入れに合わせて旬の魚を盛り合わせています。魚ごとの歯ごたえや脂の違いを、少しずつ比べてみてください。',
    img: 'img/hero-twilight-lamp-sashimi1x1.jpg'
  },
  {
    id: 'daikon',
    category: 'food',
    title: '大根のバターステーキ',
    desc: '大根をじっくり焼き、バターの香りをまとわせました。表面は香ばしく、大根の甘みが引き立つ味わいです。',
    img: 'img/food-daikon-1x1.jpg'
  },
  {
    id: 'sake-zikon',
    category: 'sake',
    title: '而今（じこん） ほか希少銘酒（一例）',
    desc: '全国の日本酒ファンが探し求める銘酒「而今（純米吟醸 山田錦 無濾過生）」をはじめ、入手困難な限定酒も不定期で入荷します。フレッシュなガス感と、果実のように瑞々しい甘酸のバランスは格別。メニューに見つけた日は、ぜひ最初の一杯にお試しください。※売り切れ・銘柄変更の際はご容赦ください。',
    img: 'img/food-sake-zikon-16x9.jpeg.jpg'
  },
  {
    id: 'sake-retsu',
    category: 'sake',
    title: '列（れつ） ほか限定純米大吟醸（一例）',
    desc: '幻の酒米「亀ノ尾」で仕込んだ山形県の希少酒「列（純米大吟醸 無濾過生原酒）」など、通もうなる個性派の一本も。芳醇な米の旨みと凛としたキレは、お刺身や和食の繊細な味わいを引き立てます。涼やかなガラスの酒器でじっくりとお楽しみください。※仕入れ状況により銘柄が替わります。',
    img: 'img/food-sake-retsu16x9.jpeg.jpg'
  },
  {
    id: 'sake-sawanohana',
    category: 'sake',
    title: '澤の花 ほか季節の純米吟醸（一例）',
    desc: '信州・佐久の蔵元が醸す「澤の花」など、穏やかな香りとやさしい旨みが広がる食中酒を厳選。主張しすぎず料理に寄り添う味わいは、日本酒が初めての方にも飲みやすい一杯です。その日の気分やお料理に合わせて、冷酒・燗酒のご提案もいたします。※銘柄は日替わりです。',
    img: 'img/food-sake-sawanohana-16x9.jpeg.jpg'
  },
  {
    id: 'sake-jozan',
    category: 'sake',
    title: '常山・一白水成・豊香 ほか厳選地酒（一例）',
    desc: 'キレの良さが光る福井の「常山」、華やかなラベルも目を引く秋田の「一白水成」、柔らかな甘みの「豊香」「陸奥八仙」など、全国各地の人気蔵元が勢揃い。すっきり辛口から旨口まで幅広く取り揃えていますので、飲み比べもお気軽にご相談ください。※ラインナップは随時入れ替わります。',
    img: 'img/hero-twilight-lamp-sake1x1.jpg'
  },
  {
    id: 'sake-takachiyo',
    category: 'sake',
    title: 'たかちよ・御前酒・珠韻 ほか（一例）',
    desc: '果実のようにジューシーな「たかちよ」や、甘酸っぱく軽やかな「御前酒 Cry Baby」、上品な余韻の「珠韻」など、一口目で感動する華やかな銘柄もご用意。「日本酒は辛くて苦手…」という方のイメージを覆す、フルーティーで飲みやすい一杯をご案内します。※銘柄は仕入れにより異なります。',
    img: 'img/hero-twilight-lamp-sake21x1.jpg'
  },
  {
    id: 'shochu-sato',
    category: 'sake',
    title: '本格焼酎 佐藤 ほか厳選焼酎（一例）',
    desc: '日本酒だけでなく、本格芋焼酎も通好みの銘柄を揃えています。鹿児島の銘酒「佐藤」をはじめ、お湯割りでふっくら香り立つものからロックでキレを楽しめるものまでご用意。揚げ物や創作おつまみとも相性抜群です。※仕入れ状況により銘柄が替わります。',
    img: 'img/food-sake-sato-16x9.jpeg.jpg'
  },
  {
    id: 'oden',
    category: 'food',
    title: 'おでん盛り合わせ',
    desc: 'だしを含んだ大根や練りものを熱々で。ゆっくり飲みたい夜に、ほっとする盛り合わせです。',
    img: 'img/food-oden.jpg'
  },
  {
    id: 'mentaiko-udon',
    category: 'meal',
    title: 'おろし明太うどん',
    desc: '大根おろしのさっぱり感に、明太子のほどよい辛み。つるっとしたうどんは、食事の締めにも向いています。',
    img: 'img/food-udon.jpg'
  },
  {
    id: 'garlic-rice',
    category: 'meal',
    title: 'ガーリックライス',
    desc: 'にんにくをきかせて、熱々に炒めました。香ばしいごはんでしっかり食べたい時におすすめです。',
    img: 'img/food-rice.jpg'
  },
  {
    id: 'green-curry',
    category: 'meal',
    title: 'グリーンカレー',
    desc: '青唐辛子とハーブの香りに、ココナッツのまろやかさ。辛さのあとにやさしい甘みも感じます。',
    img: 'img/food-greencurry.jpg'
  },
  {
    id: 'shioyaki-saba',
    category: 'food',
    title: 'さばの塩焼き',
    desc: '皮目は香ばしく、身はふっくら。ほどよい塩加減で、日本酒にもごはんにもよく合う焼きさばです。',
    img: 'img/food-saba.jpg'
  },
  {
    id: 'seafood-curry',
    category: 'meal',
    title: 'シーフードカレー',
    desc: '魚介のだしがカレーに溶け込み、ひと口ごとに旨みが広がります。ごはんが進む味に仕上げました。',
    img: 'img/seafood-curry.jpg'
  },
  {
    id: 'tako-karaage',

    category: 'food',
    title: 'タコの唐揚げ',
    desc: '衣はカリッと軽く、噛むとタコの弾力が残ります。揚げたてをハイボールのおともにどうぞ。',
    img: 'img/food-takonokaraage.jpg'
  },
  {
    id: 'corn-tempura',
    category: 'food',
    title: 'とうもろこしの天ぷら',
    desc: 'とうもろこしの自然な甘みを生かした天ぷらです。揚げたての香ばしさに、つい箸が伸びます。',
    img: 'img/food-toumorokosi.jpg'
  },
  {
    id: 'torikawa-fritter',
    category: 'food',
    title: 'とり皮フリッター',
    desc: 'カリッとした衣の中に、鶏皮のコク。ビールを片手に、もう少しつまみたい時にどうぞ。',
    img: 'img/food-fritter.jpg'
  },
  {
    id: 'chahan',
    category: 'meal',
    title: 'ニキータのチャーハン',
    desc: '店主ニキータが手早く炒めるチャーハン。香ばしいごはんでお腹も満たしたい時にどうぞ。',
    img: 'img/hero-twilight-lamp-chahan1x1.jpg'
  },
  {
    id: 'kushi',
    category: 'food',
    title: 'ねぎま串、もも串、皮串',
    desc: 'ねぎま、もも、皮を焼きたてでご用意。串ごとの香ばしさは、ビールや日本酒にもよく合います。',
    img: 'img/food-kushi-1x1.jpg'
  },
  {
    id: 'jajang-pizza',
    category: 'food',
    title: 'ピリ辛ジャージャーpizza',
    desc: 'ピリ辛のジャージャーソースと香ばしい生地を合わせたピザ。チーズのコクも加わり、お酒が進む味です。',
    img: 'img/food-pirikara-pizza.jpg'
  },
  {
    id: 'red-curry',
    category: 'meal',
    title: 'レッドカレー',
    desc: 'スパイスの辛さとココナッツのコクを重ねたレッドカレー。グリーンカレーとはまた違う、すっきりした後味が印象に残ります。',
    img: 'img/food-redcurry.jpg'
  },
  {
    id: 'kaisen-ponzu',
    category: 'food',
    title: '海鮮ポン酢',
    desc: 'ぽん酢の酸味が海鮮の旨みを引き立てます。濃い味の料理の合間にも箸が進む、さっぱりした味わいです。',
    img: 'img/food-ponzu.jpg'
  },
  {
    id: 'yamaimo',
    category: 'food',
    title: '山芋短冊揚げ',
    desc: '外はカリッと、中はほくほく。山芋の甘みと塩気が、お酒の合間にも軽くつまめます。',
    img: 'img/food-myamaimo.jpg'
  },
  {
    id: 'teba',
    category: 'food',
    title: '手羽中甘辛揚げ',
    desc: '甘辛いタレをまとわせた手羽中は、香ばしくて食べごたえも十分。ビールやハイボールによく合います。',
    img: 'img/hero-twilight-lamp-teba1x1.jpeg.jpg'
  },
  {
    id: 'basashi',
    category: 'food',
    title: '馬刺し',
    desc: '赤身の旨みと、やわらかな口あたりが持ち味です。薬味と合わせて、ゆっくりどうぞ。',
    img: 'img/food-basashi.jpg'
  },
  {
    id: 'shiro-lever',
    category: 'food',
    title: '白レバー串',
    desc: '白レバーを香ばしく焼き上げ、濃厚な口あたりを残しました。濃いめのお酒とも好相性です。',
    img: 'img/food-reba.jpg'
  },
  {
    id: 'salad-udon',
    category: 'meal',
    title: '和風冷やしサラダうどん',
    desc: '冷たいうどんにシャキシャキの野菜を添えたサラダ仕立て。さっぱり食べたい日のごはんにも合います。',
    img: 'img/salad-udon.jpg'
  },
  {
    id: 'highball',
    category: 'sake',
    title: 'ハイボール',
    desc: '炭酸の心地よい刺激と、すっきりした後味。揚げ物や肉料理に合わせて、最初の一杯にもどうぞ。',
    img: 'img/hero-twilight-lamp-highball1x1.jpg'
  }
];

const MENU_CATEGORY_LABELS = {
  food: '料理',
  sake: '酒',
  meal: 'ご飯・〆'
};

// 鶴間駅からの行き方スライドデータ
const ACCESS_SLIDES = [
  {
    img: 'img/accesss1.png',
    alt: '鶴間駅改札を出て東口案内表示へ進む様子',
    title: '① 東口から出る',
    desc: '改札を出て、案内表示の「東口（East Exit）」方面へ進みます。'
  },
  {
    img: 'img/accesss2.png',
    alt: '駅構内通路を右へ曲がり出口方面へ進む様子',
    title: '② 右を曲がる',
    desc: '通路を右へ曲がり、階段や地上出口方面へ進みます。'
  },
  {
    img: 'img/access3.png',
    alt: '30km制限標識付近の歩道から交差点を左へ曲がる目印',
    title: '③ 交差点を左へ',
    desc: '歩道を進み、交差点を左へ曲がります。'
  },
  {
    img: 'img/access4.png',
    alt: 'ローソンの看板が見える歩道を直進するルート',
    title: '④ 直進する',
    desc: 'ローソンの看板などがある通り沿いをそのまま直進します。'
  },
  {
    img: 'img/access5.png',
    alt: 'そのまま通りに沿って直進する歩道の風景',
    title: '⑤ 直進する',
    desc: 'さらにそのまま通りに沿って直進します。'
  },
  {
    img: 'img/access6.png',
    alt: '神結の垂れ幕が目印の居酒屋 神結の店舗入り口',
    title: '⑥ 到着',
    desc: '「神結」の垂れ幕と入り口が見えたら到着です。道に迷われた際はお気軽にお電話（080-6843-1212）ください。'
  }
];

// 宴会コーススライドデータ
const COURSE_SLIDES = [
  {
    title: 'わいわい満喫コース',
    price: '2,500円（税込）・全7品',
    dishCountLabel: '全7品',
    img: 'img/course1-3×4.png',
    alt: 'わいわい満喫コース全7品のお料理盛り合わせ',
    desc: '気軽な飲み会やお食事会におすすめの定番コース。',
    menu: [
      '洋風前菜3点盛り',
      '和風つきだし',
      'お野菜のナムル',
      '手羽中甘辛揚げ',
      'ポテトフライ',
      'チャーハン または 海鮮焼きそば',
      '〆のスープ'
    ]
  },
  {
    title: 'よくばり満足コース',
    price: '3,000円（税込）・全8品（★一番人気）',
    dishCountLabel: '全8品',
    img: 'img/course2-3×4.png',
    alt: 'よくばり満足コース全8品のお料理盛り合わせ',
    desc: '迷ったらこちら。選べるメインの一品が付いた一番人気のコースです。',
    menu: [
      '洋風前菜3点盛り',
      '和風つきだし',
      'お野菜のナムル',
      '手羽中甘辛揚げ',
      'ポテトフライ',
      {
        type: 'choice',
        title: '選べる一品（2種から1品選択）',
        options: ['サバの和風マリネ', '若鶏のフリッター チリソース炒め']
      },
      'チャーハン または 海鮮焼きそば',
      '〆のスープ'
    ]
  },
  {
    title: '神結おすすめ贅沢コース',
    price: '3,500円（税込）・全9品',
    dishCountLabel: '全9品',
    img: 'img/course3-3×4.png',
    alt: '神結おすすめ贅沢コース全9品のお料理盛り合わせ',
    desc: '選べる一品に特製ピザまで付いた、しっかり食べて飲みたい夜にぴったりのコースです。',
    menu: [
      '洋風前菜3点盛り',
      '和風つきだし',
      'お野菜のナムル',
      '手羽中甘辛揚げ',
      'ポテトフライ',
      {
        type: 'choice',
        title: '選べる一品（2種から1品選択）',
        options: ['サバの和風マリネ', '若鶏のフリッター チリソース炒め']
      },
      { type: 'highlight', title: 'ピリ辛ジャージャーpizza' },
      'チャーハン または 海鮮焼きそば',
      '〆のスープ'
    ]
  }
];

let currentSlideIndex = 0;
let currentAccessIndex = 0;
let currentCourseIndex = 0;
let lastFocusedElement = null;

/**
 * ぼかし背景レイヤー（.asset-blur-bg）の生成・画像比率に応じた適用判定
 */
function updateBlurBackdropState(box, img, srcVal) {
  if (!box.classList.contains('blur-backdrop-box')) return;

  let blurLayer = box.querySelector('.asset-blur-bg');
  if (!blurLayer) {
    blurLayer = document.createElement('span');
    blurLayer.className = 'asset-blur-bg';
    blurLayer.setAttribute('aria-hidden', 'true');
    box.insertBefore(blurLayer, box.firstChild);
  }

  if (!srcVal) {
    blurLayer.style.backgroundImage = '';
    box.classList.remove('is-narrow-fit');
    return;
  }

  const escapedSrc = srcVal.replace(/"/g, '\\"');
  blurLayer.style.backgroundImage = `url("${escapedSrc}")`;

  const evaluateFit = () => {
    const rect = box.getBoundingClientRect();
    if (!rect.width || !rect.height || !img.naturalWidth || !img.naturalHeight) return;
    const boxRatio = rect.width / rect.height;
    const imgRatio = img.naturalWidth / img.naturalHeight;
    box.classList.toggle('is-narrow-fit', imgRatio < boxRatio * 0.94);
  };

  if (img.complete && img.naturalWidth > 0) {
    evaluateFit();
  } else {
    img.addEventListener('load', evaluateFit, { once: true });
  }
}

/**
 * 画像枠内の <img> に src が設定されているかを判定し、表示状態を同期する
 */
function syncAssetBoxes() {
  document.querySelectorAll(SELECTORS.assetBoxes).forEach((box) => {
    const img = box.querySelector('img.asset-img');
    if (!img) return;
    const srcVal = (img.getAttribute('src') || '').trim();
    box.classList.toggle('has-image', srcVal !== '');
    updateBlurBackdropState(box, img, srcVal);
  });
}

/** 同じグリッド行内に並ぶ要素の高さを自動調整します（強制リフロー防止のため計測と適用を分離）。 */
function syncEqualRowHeights() {
  const groups = Array.from(document.querySelectorAll(SELECTORS.equalGroups));
  if (!groups.length) return;

  const groupTargets = groups
    .map((group) => Array.from(group.querySelectorAll('[data-equal-target]')))
    .filter((targets) => targets.length > 0);

  // 1. 一括リセット（書き込み）
  groupTargets.forEach((targets) => {
    targets.forEach((el) => {
      el.style.minHeight = '';
    });
  });

  // 2. 一括計測（読み取り）
  const pendingWrites = [];
  groupTargets.forEach((targets) => {
    const rows = new Map();
    targets.forEach((el) => {
      const card = el.closest('figure, article') || el;
      const topKey = Math.round(card.getBoundingClientRect().top);
      const height = el.getBoundingClientRect().height;
      if (!rows.has(topKey)) rows.set(topKey, []);
      rows.get(topKey).push({ el, height });
    });

    rows.forEach((rowItems) => {
      if (rowItems.length <= 1) return;
      const maxHeight = Math.max(...rowItems.map((item) => item.height));
      if (maxHeight > 0) {
        const minHeightValue = `${Math.ceil(maxHeight)}px`;
        rowItems.forEach(({ el }) => {
          pendingWrites.push({ el, minHeightValue });
        });
      }
    });
  });

  // 3. 一括適用（書き込み）
  pendingWrites.forEach(({ el, minHeightValue }) => {
    el.style.minHeight = minHeightValue;
  });
}

/** 画面幅やレイアウト変化に応じて高さ調整・ぼかし再評価を行います。 */
function initResponsiveAutoAdjust() {
  let rafId = null;
  const scheduleSync = () => {
    if (rafId) cancelAnimationFrame(rafId);
    rafId = requestAnimationFrame(() => {
      syncEqualRowHeights();
      syncAssetBoxes();
    });
  };

  if (typeof ResizeObserver !== 'undefined') {
    const observer = new ResizeObserver(scheduleSync);
    document.querySelectorAll(SELECTORS.equalGroups).forEach((group) => observer.observe(group));
    const carouselMain = document.querySelector('.carousel-main-box');
    if (carouselMain) observer.observe(carouselMain);
    const accessCarouselMain = document.querySelector('.access-carousel-main-box');
    if (accessCarouselMain) observer.observe(accessCarouselMain);
  }

  window.addEventListener('resize', scheduleSync, { passive: true });
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(scheduleSync);
  }
}

/** モーダル内のフォーカス可能要素一覧を取得します。 */
function getFocusableElements(container) {
  return Array.from(container.querySelectorAll(SELECTORS.focusable)).filter(
    (el) => el.offsetParent !== null || el === document.activeElement
  );
}

/** OSの視差効果軽減設定が有効かを判定します。 */
function prefersReducedMotion() {
  return Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
}

/** モーダルを開き、フォーカスを移動します。 */
function openModalElement(modal, focusTarget) {
  if (!modal) return;
  if (modal._closeTimer) {
    clearTimeout(modal._closeTimer);
    modal._closeTimer = null;
  }
  if (modal._openRaf) {
    cancelAnimationFrame(modal._openRaf);
    modal._openRaf = null;
  }

  lastFocusedElement = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  modal.classList.remove('hidden');
  modal.classList.add('flex');
  document.body.style.overflow = 'hidden';

  modal._openRaf = requestAnimationFrame(() => {
    modal._openRaf = requestAnimationFrame(() => {
      modal._openRaf = null;
      modal.classList.add('is-open');
    });
  });

  const target = focusTarget || getFocusableElements(modal)[0];
  if (target) {
    requestAnimationFrame(() => target.focus());
  }
}

/** モーダルを閉じ、元の要素へフォーカスを復帰します。 */
function closeModalElement(modal) {
  if (!modal || modal.classList.contains('hidden') || modal._closeTimer) return;
  if (modal._openRaf) {
    cancelAnimationFrame(modal._openRaf);
    modal._openRaf = null;
  }

  modal.classList.remove('is-open');
  document.body.style.overflow = '';

  if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') {
    lastFocusedElement.focus();
  }
  lastFocusedElement = null;

  const finalizeClose = () => {
    modal._closeTimer = null;
    modal.classList.add('hidden');
    modal.classList.remove('flex');
  };

  if (prefersReducedMotion()) {
    finalizeClose();
  } else {
    modal._closeTimer = setTimeout(finalizeClose, 320);
  }
}

/** 写真帖モーダルを指定した位置から開きます。 */
function openMenuCarousel(globalIndex = 0) {
  if (!MENU_SLIDES.length) return;
  currentSlideIndex = Math.max(0, Math.min(globalIndex, MENU_SLIDES.length - 1));

  setMenuIndexOpen(false);
  const modal = document.querySelector(SELECTORS.menuModal);
  const closeBtn = document.getElementById('closeMenuModalBtn');
  openModalElement(modal, closeBtn);
  renderCarouselSlide();
}

/** 写真帖モーダルを一意IDから開きます。 */
function openMenuCarouselById(menuId) {
  const foundIndex = MENU_SLIDES.findIndex((item) => item.id === menuId);
  openMenuCarousel(foundIndex >= 0 ? foundIndex : 0);
}

/** 写真帖モーダルを閉じます。 */
function closeMenuCarousel() {
  setMenuIndexOpen(false);
  const modal = document.querySelector(SELECTORS.menuModal);
  closeModalElement(modal);
}

/** お品書き一覧の開閉状態を反映します。 */
function setMenuIndexOpen(isOpen) {
  const overlay = document.getElementById('menuIndexOverlay');
  const toggle = document.getElementById('toggleMenuIndexBtn');
  if (!overlay || !toggle) return;

  overlay.classList.toggle('hidden', !isOpen);
  overlay.setAttribute('aria-hidden', String(!isOpen));
  toggle.setAttribute('aria-expanded', String(isOpen));
  toggle.setAttribute('aria-label', isOpen ? 'お品書き一覧を閉じる' : 'お品書き一覧を開く');
  const label = toggle.querySelector('.menu-index-toggle__label');
  if (label) {
    label.textContent = isOpen ? '閉じる' : '一覧';
  }
  if (isOpen) {
    const currentItem = overlay.querySelector('.menu-index-item.is-current');
    if (currentItem) currentItem.scrollIntoView({ block: 'nearest' });
  }
}

/** 一覧内の現在表示中メニューを強調します。 */
function syncMenuIndexCurrentItem() {
  document.querySelectorAll('#menuIndexList [data-slide-index]').forEach((button) => {
    const isCurrent = Number(button.dataset.slideIndex) === currentSlideIndex;
    button.classList.toggle('is-current', isCurrent);
    if (isCurrent) {
      button.setAttribute('aria-current', 'true');
    } else {
      button.removeAttribute('aria-current');
    }
  });
}

/** MENU_SLIDES からカテゴリー別のお品書き一覧を生成します。 */
function renderMenuIndex() {
  const menuIndexList = document.getElementById('menuIndexList');
  if (!menuIndexList) return;
  menuIndexList.innerHTML = '';

  Object.entries(MENU_CATEGORY_LABELS).forEach(([category, label]) => {
    const categorySlides = MENU_SLIDES
      .map((slide, index) => ({ slide, index }))
      .filter(({ slide }) => slide.category === category);
    if (!categorySlides.length) return;

    const section = document.createElement('section');
    section.className = 'menu-index-category';

    const heading = document.createElement('h4');
    heading.className = 'menu-index-category-title';
    heading.textContent = label;
    section.appendChild(heading);

    const items = document.createElement('div');
    items.className = 'menu-index-items';
    categorySlides.forEach(({ slide, index }) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'menu-index-item';
      button.dataset.slideIndex = String(index);
      button.textContent = slide.title;
      button.setAttribute('aria-label', `${slide.title}を表示`);
      button.addEventListener('click', () => {
        jumpCarousel(index);
        setMenuIndexOpen(false);
        document.getElementById('toggleMenuIndexBtn').focus();
      });
      items.appendChild(button);
    });

    section.appendChild(items);
    menuIndexList.appendChild(section);
  });

  syncMenuIndexCurrentItem();
}

/** 写真帖のサムネイル一覧を初回生成します。 */
function renderCarouselThumbs() {
  const thumbsWrap = document.getElementById('carouselThumbs');
  if (!thumbsWrap) return;
  thumbsWrap.innerHTML = '';

  MENU_SLIDES.forEach((mItem, idx) => {
    const hasImg = (mItem.img || '').trim() !== '';
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.dataset.thumbIndex = String(idx);
    btn.addEventListener('click', () => jumpCarousel(idx));
    btn.title = mItem.title;
    btn.setAttribute('aria-label', `${mItem.title} を表示`);
    btn.className = 'carousel-thumb';

    if (hasImg) {
      const thumbBlur = document.createElement('span');
      thumbBlur.className = 'carousel-thumb-blur';
      thumbBlur.setAttribute('aria-hidden', 'true');
      thumbBlur.style.backgroundImage = `url("${mItem.img.replace(/"/g, '\\"')}")`;
      btn.appendChild(thumbBlur);

      const thumbImg = document.createElement('img');
      thumbImg.src = mItem.img;
      thumbImg.alt = mItem.title;
      thumbImg.loading = 'lazy';
      thumbImg.decoding = 'async';

      const applyThumbRatio = () => {
        if (!thumbImg.naturalWidth || !thumbImg.naturalHeight) return;
        const imgRatio = thumbImg.naturalWidth / thumbImg.naturalHeight;
        btn.classList.toggle('is-narrow-thumb', imgRatio < 1.35);
      };

      thumbImg.addEventListener('load', applyThumbRatio, { once: true });
      if (thumbImg.complete) applyThumbRatio();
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

/** サムネイルの選択状態を同期します。 */
function syncCarouselThumbs() {
  const thumbsWrap = document.getElementById('carouselThumbs');
  if (!thumbsWrap) return;

  thumbsWrap.querySelectorAll('.carousel-thumb').forEach((btn, idx) => {
    const isCurrent = idx === currentSlideIndex;
    btn.classList.toggle('is-current', isCurrent);
    if (isCurrent) {
      btn.setAttribute('aria-current', 'true');
    } else {
      btn.removeAttribute('aria-current');
    }
  });

  const currentThumb = thumbsWrap.querySelector('.carousel-thumb.is-current');
  if (currentThumb && thumbsWrap.clientHeight > 0) {
    const thumbTop = currentThumb.offsetTop;
    const thumbBottom = thumbTop + currentThumb.offsetHeight;
    const viewTop = thumbsWrap.scrollTop;
    const viewBottom = viewTop + thumbsWrap.clientHeight;

    let targetScrollTop = null;
    if (thumbTop < viewTop) {
      targetScrollTop = Math.max(0, thumbTop - 4);
    } else if (thumbBottom > viewBottom) {
      targetScrollTop = thumbBottom - thumbsWrap.clientHeight + 4;
    }

    if (targetScrollTop !== null) {
      thumbsWrap.scrollTo({
        top: targetScrollTop,
        behavior: prefersReducedMotion() ? 'auto' : 'smooth'
      });
    }
  }
}

/** 写真帖を前後に移動します。 */
function stepCarousel(delta) {
  if (!MENU_SLIDES.length) return;
  currentSlideIndex = (currentSlideIndex + delta + MENU_SLIDES.length) % MENU_SLIDES.length;
  const dialogScrollArea = document.querySelector('#menuCarouselDialog .overflow-y-auto');
  if (dialogScrollArea && dialogScrollArea.scrollTop > 0) {
    dialogScrollArea.scrollTop = 0;
  }
  renderCarouselSlide();
}

/** ステージ要素に水平スワイプ操作をバインドします。 */
function bindHorizontalSwipe(stage, onStep) {
  if (!stage) return;

  let touchStart = null;
  stage.addEventListener('touchstart', (e) => {
    if (e.touches.length !== 1 || (e.target instanceof Element && e.target.closest('.carousel-nav-button'))) {
      touchStart = null;
      return;
    }

    const touch = e.touches[0];
    touchStart = { x: touch.clientX, y: touch.clientY };
  }, { passive: true });

  stage.addEventListener('touchend', (e) => {
    if (!touchStart) return;

    const start = touchStart;
    touchStart = null;
    if (e.changedTouches.length !== 1 || (e.target instanceof Element && e.target.closest('.carousel-nav-button'))) return;

    const touch = e.changedTouches[0];
    const deltaX = touch.clientX - start.x;
    const deltaY = touch.clientY - start.y;
    if (Math.abs(deltaX) < 40 || Math.abs(deltaX) <= Math.abs(deltaY)) return;

    onStep(deltaX < 0 ? 1 : -1);
  }, { passive: true });

  stage.addEventListener('touchcancel', () => {
    touchStart = null;
  }, { passive: true });
}

/** 写真帖のタッチ操作でスライドを切り替えます。 */
function initCarouselSwipe() {
  const stage = document.querySelector('#menuCarouselModal .carousel-stage');
  bindHorizontalSwipe(stage, stepCarousel);
}

/** 選択されたサムネイルの位置へ移動します。 */
function jumpCarousel(pos) {
  if (!Number.isInteger(pos) || pos < 0 || pos >= MENU_SLIDES.length) return;
  currentSlideIndex = pos;
  renderCarouselSlide();
}

/** 指定カテゴリーの最初のスライドへ移動します。 */
function jumpToCategory(category) {
  const foundIndex = MENU_SLIDES.findIndex((item) => item.category === category);
  if (foundIndex >= 0) jumpCarousel(foundIndex);
}

/** 現在のスライドカテゴリーに合わせてジャンプタブを同期します。 */
function syncCarouselCategoryTabs(category) {
  document.querySelectorAll('#carouselCategoryTabs [data-category]').forEach((tab) => {
    const isActive = tab.dataset.category === category;
    tab.classList.toggle('is-active', isActive);
    tab.setAttribute('aria-pressed', String(isActive));
  });
}

/** 現在の写真、説明、番号、サムネイル選択状態を反映します。 */
function renderCarouselSlide() {
  const item = MENU_SLIDES[currentSlideIndex];
  if (!item) return;

  const mainImg = document.getElementById('carouselMainImage');
  const mainBox = mainImg ? mainImg.closest('.asset-box') : null;
  const srcVal = (item.img || '').trim();

  if (mainImg) {
    if (srcVal) {
      mainImg.setAttribute('src', srcVal);
    } else {
      mainImg.removeAttribute('src');
    }
    mainImg.alt = item.title;
  }
  if (mainBox && mainImg) {
    mainBox.classList.toggle('has-image', srcVal !== '');
    updateBlurBackdropState(mainBox, mainImg, srcVal);
  }

  const titleEl = document.getElementById('carouselItemTitle');
  const descEl = document.getElementById('carouselItemDesc');
  const counterEl = document.getElementById('carouselSlideCounter');

  if (titleEl) titleEl.textContent = item.title;
  if (descEl) descEl.textContent = item.desc;
  if (counterEl) counterEl.textContent = `${currentSlideIndex + 1} / ${MENU_SLIDES.length}`;

  syncMenuIndexCurrentItem();
  syncCarouselThumbs();
  syncCarouselCategoryTabs(item.category);
}

/** 共通アコーディオン開閉初期化 */
function initAccordion(btnId, panelId, _iconId) {
  const btn = document.getElementById(btnId);
  const panel = document.getElementById(panelId);
  if (!btn || !panel) return;

  btn.addEventListener('click', () => {
    const isOpen = panel.classList.contains('is-open');
    const nextOpen = !isOpen;
    panel.classList.toggle('is-open', nextOpen);
    btn.setAttribute('aria-expanded', String(nextOpen));
    panel.setAttribute('aria-hidden', String(!nextOpen));
    if (nextOpen) {
      requestAnimationFrame(syncAssetBoxes);
    }
  });
}

/** メニュー写真カード・カルーセルモーダル操作を初期化します。 */
function initMenuCarouselControls() {
  document.querySelectorAll(SELECTORS.menuTriggers).forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const menuId = trigger.getAttribute('data-menu-id');
      if (menuId) openMenuCarouselById(menuId);
    });
  });

  document.querySelectorAll('[data-open-carousel]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const startIndex = Number(btn.getAttribute('data-open-carousel')) || 0;
      openMenuCarousel(startIndex);
    });
  });

  document.querySelectorAll('[data-carousel-step]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const delta = Number(btn.getAttribute('data-carousel-step')) || 0;
      if (delta !== 0) stepCarousel(delta);
    });
  });

  const modal = document.querySelector(SELECTORS.menuModal);
  const closeBtn = document.getElementById('closeMenuModalBtn');
  if (closeBtn) {
    closeBtn.addEventListener('click', closeMenuCarousel);
  }
  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeMenuCarousel();
    });
  }

  const toggleMenuIndexBtn = document.getElementById('toggleMenuIndexBtn');
  if (toggleMenuIndexBtn) {
    toggleMenuIndexBtn.addEventListener('click', () => {
      const isOpen = toggleMenuIndexBtn.getAttribute('aria-expanded') === 'true';
      setMenuIndexOpen(!isOpen);
    });
  }

  document.querySelectorAll('#carouselCategoryTabs [data-category]').forEach((tab) => {
    tab.addEventListener('click', () => jumpToCategory(tab.dataset.category));
  });
}

/** 行き方案内ステップ切替ボタン一覧を生成します。 */
function renderAccessStepThumbs() {
  const wrap = document.getElementById('accessStepThumbs');
  if (!wrap) return;
  wrap.innerHTML = '';

  ACCESS_SLIDES.forEach((slide, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'access-step-thumb';
    btn.dataset.accessThumbIndex = String(idx);
    btn.textContent = slide.title;
    btn.setAttribute('aria-label', `${slide.title} を表示`);
    btn.addEventListener('click', () => jumpAccessCarousel(idx));
    wrap.appendChild(btn);
  });
}

/** 行き方案内ステップ切替ボタンの選択状態を同期します。 */
function syncAccessStepThumbs() {
  const wrap = document.getElementById('accessStepThumbs');
  if (!wrap) return;

  wrap.querySelectorAll('.access-step-thumb').forEach((btn, idx) => {
    const isCurrent = idx === currentAccessIndex;
    btn.classList.toggle('is-current', isCurrent);
    if (isCurrent) {
      btn.setAttribute('aria-current', 'true');
    } else {
      btn.removeAttribute('aria-current');
    }
  });
}

/** 現在の行き方スライド内容を反映します。 */
function renderAccessSlide() {
  const item = ACCESS_SLIDES[currentAccessIndex];
  if (!item) return;

  const mainImg = document.getElementById('accessCarouselImage');
  const mainBox = mainImg ? mainImg.closest('.asset-box') : null;
  const srcVal = (item.img || '').trim();

  if (mainImg) {
    if (srcVal) {
      mainImg.setAttribute('src', srcVal);
    } else {
      mainImg.removeAttribute('src');
    }
    mainImg.alt = item.alt;
  }
  if (mainBox && mainImg) {
    mainBox.classList.toggle('has-image', srcVal !== '');
    updateBlurBackdropState(mainBox, mainImg, srcVal);
  }

  const titleEl = document.getElementById('accessItemTitle');
  const descEl = document.getElementById('accessItemDesc');
  const counterEl = document.getElementById('accessSlideCounter');

  if (titleEl) titleEl.textContent = item.title;
  if (descEl) descEl.textContent = item.desc;
  if (counterEl) counterEl.textContent = `${currentAccessIndex + 1} / ${ACCESS_SLIDES.length}`;

  syncAccessStepThumbs();
}

/** 行き方案内モーダルを指定インデックスから開きます。 */
function openAccessCarousel(index = 0) {
  if (!ACCESS_SLIDES.length) return;
  currentAccessIndex = Math.max(0, Math.min(index, ACCESS_SLIDES.length - 1));

  const modal = document.querySelector(SELECTORS.accessModal);
  const closeBtn = document.getElementById('closeAccessModalBtn');
  openModalElement(modal, closeBtn);
  renderAccessSlide();
}

/** 行き方案内モーダルを閉じます。 */
function closeAccessCarousel() {
  const modal = document.querySelector(SELECTORS.accessModal);
  closeModalElement(modal);
}

/** 行き方スライドを前後に移動します。 */
function stepAccessCarousel(delta) {
  if (!ACCESS_SLIDES.length) return;
  currentAccessIndex = (currentAccessIndex + delta + ACCESS_SLIDES.length) % ACCESS_SLIDES.length;
  renderAccessSlide();
}

/** 行き方スライドを指定位置へ移動します。 */
function jumpAccessCarousel(pos) {
  if (!Number.isInteger(pos) || pos < 0 || pos >= ACCESS_SLIDES.length) return;
  currentAccessIndex = pos;
  renderAccessSlide();
}

/** 行き方写真トリガー・スライドショーモーダル操作を初期化します。 */
function initAccessCarouselControls() {
  document.querySelectorAll(SELECTORS.accessTriggers).forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const idx = Number(trigger.getAttribute('data-access-index')) || 0;
      openAccessCarousel(idx);
    });
  });

  document.querySelectorAll('[data-access-step]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const delta = Number(btn.getAttribute('data-access-step')) || 0;
      if (delta !== 0) stepAccessCarousel(delta);
    });
  });

  const modal = document.querySelector(SELECTORS.accessModal);
  const closeBtn = document.getElementById('closeAccessModalBtn');
  if (closeBtn) {
    closeBtn.addEventListener('click', closeAccessCarousel);
  }
  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeAccessCarousel();
    });
  }

  const stage = document.getElementById('accessCarouselStage');
  bindHorizontalSwipe(stage, stepAccessCarousel);
}

/** 宴会コース切替ボタン一覧を生成します。 */
function renderCourseStepThumbs() {
  const wrap = document.getElementById('courseStepThumbs');
  if (!wrap) return;
  wrap.innerHTML = '';

  COURSE_SLIDES.forEach((slide, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'access-step-thumb';
    btn.dataset.courseThumbIndex = String(idx);
    btn.textContent = slide.title;
    btn.setAttribute('aria-label', `${slide.title} を表示`);
    btn.addEventListener('click', () => jumpCourseCarousel(idx));
    wrap.appendChild(btn);
  });
}

/** 宴会コース切替ボタンの選択状態を同期します。 */
function syncCourseStepThumbs() {
  const wrap = document.getElementById('courseStepThumbs');
  if (!wrap) return;

  wrap.querySelectorAll('.access-step-thumb').forEach((btn, idx) => {
    const isCurrent = idx === currentCourseIndex;
    btn.classList.toggle('is-current', isCurrent);
    if (isCurrent) {
      btn.setAttribute('aria-current', 'true');
    } else {
      btn.removeAttribute('aria-current');
    }
  });
}

/** 現在の宴会コース内容を反映します。 */
function renderCourseSlide() {
  const item = COURSE_SLIDES[currentCourseIndex];
  if (!item) return;

  const mainImg = document.getElementById('courseCarouselImage');
  const mainBox = mainImg ? mainImg.closest('.asset-box') : null;
  const srcVal = (item.img || '').trim();

  if (mainImg) {
    if (srcVal) {
      mainImg.setAttribute('src', srcVal);
    } else {
      mainImg.removeAttribute('src');
    }
    mainImg.alt = item.alt;
  }
  if (mainBox && mainImg) {
    mainBox.classList.toggle('has-image', srcVal !== '');
    updateBlurBackdropState(mainBox, mainImg, srcVal);
  }

  const titleEl = document.getElementById('courseItemTitle');
  const priceEl = document.getElementById('courseItemPrice');
  const descEl = document.getElementById('courseItemDesc');
  const menuHeadingEl = document.getElementById('courseItemMenuHeading');
  const menuListEl = document.getElementById('courseItemMenuList');
  const counterEl = document.getElementById('courseSlideCounter');

  if (titleEl) titleEl.textContent = item.title;
  if (priceEl) priceEl.textContent = item.price;
  if (descEl) descEl.textContent = item.desc;
  if (menuHeadingEl) menuHeadingEl.textContent = `【お料理内容・${item.dishCountLabel}】`;
  if (menuListEl) {
    menuListEl.innerHTML = '';
    const menuList = document.createElement('ol');
    menuList.className = 'course-modal-menu-list';
    item.menu.forEach((dish, idx) => {
      const listItem = document.createElement('li');
      if (typeof dish !== 'string') listItem.classList.add('is-highlight');
      const number = document.createElement('span');
      number.className = 'course-modal-menu-num';
      number.textContent = `${String(idx + 1).padStart(2, '0')}.`;
      listItem.appendChild(number);

      if (typeof dish === 'string') {
        const name = document.createElement('span');
        name.textContent = dish;
        listItem.appendChild(name);
      } else {
        const details = document.createElement('div');
        const heading = document.createElement('strong');
        heading.textContent = dish.title;
        details.appendChild(heading);
        if (dish.type === 'choice') {
          const options = document.createElement('ul');
          options.className = 'course-modal-menu-choice-list';
          dish.options.forEach((option) => {
            const optionItem = document.createElement('li');
            optionItem.textContent = `・${option}`;
            options.appendChild(optionItem);
          });
          details.appendChild(options);
        }
        listItem.appendChild(details);
      }
      menuList.appendChild(listItem);
    });
    menuListEl.appendChild(menuList);
  }
  if (counterEl) counterEl.textContent = `${currentCourseIndex + 1} / ${COURSE_SLIDES.length}`;

  syncCourseStepThumbs();
}

/** 宴会コースモーダルを指定インデックスから開きます。 */
function openCourseCarousel(index = 0) {
  if (!COURSE_SLIDES.length) return;
  currentCourseIndex = Math.max(0, Math.min(index, COURSE_SLIDES.length - 1));

  const modal = document.querySelector(SELECTORS.courseModal);
  const closeBtn = document.getElementById('closeCourseModalBtn');
  openModalElement(modal, closeBtn);
  renderCourseSlide();
}

/** 宴会コースモーダルを閉じます。 */
function closeCourseCarousel() {
  const modal = document.querySelector(SELECTORS.courseModal);
  closeModalElement(modal);
}

/** 宴会コースを前後に移動します。 */
function stepCourseCarousel(delta) {
  if (!COURSE_SLIDES.length) return;
  currentCourseIndex = (currentCourseIndex + delta + COURSE_SLIDES.length) % COURSE_SLIDES.length;
  renderCourseSlide();
}

/** 宴会コースを指定位置へ移動します。 */
function jumpCourseCarousel(pos) {
  if (!Number.isInteger(pos) || pos < 0 || pos >= COURSE_SLIDES.length) return;
  currentCourseIndex = pos;
  renderCourseSlide();
}

/** 宴会コース写真トリガー・スライドショーモーダル操作を初期化します。 */
function initCourseCarouselControls() {
  document.querySelectorAll(SELECTORS.courseTriggers).forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const idx = Number(trigger.getAttribute('data-course-index')) || 0;
      openCourseCarousel(idx);
    });
  });

  document.querySelectorAll('[data-course-step]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const delta = Number(btn.getAttribute('data-course-step')) || 0;
      if (delta !== 0) stepCourseCarousel(delta);
    });
  });

  const modal = document.querySelector(SELECTORS.courseModal);
  const closeBtn = document.getElementById('closeCourseModalBtn');
  if (closeBtn) {
    closeBtn.addEventListener('click', closeCourseCarousel);
  }
  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeCourseCarousel();
    });
  }

  const stage = document.getElementById('courseCarouselStage');
  bindHorizontalSwipe(stage, stepCourseCarousel);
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
    fbLink.href = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}&quote=${encodeURIComponent(messageBody)}`;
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
    if (e.key === 'Escape') {
      const menuIndexOverlay = document.getElementById('menuIndexOverlay');
      if (menuIndexOverlay && !menuIndexOverlay.classList.contains('hidden')) {
        setMenuIndexOpen(false);
        document.getElementById('toggleMenuIndexBtn').focus();
      } else {
        closeMenuCarousel();
      }
    }
    if (e.key === 'ArrowLeft') stepCarousel(-1);
    if (e.key === 'ArrowRight') stepCarousel(1);
    trapFocusInModal(e, menuModal);
    return;
  }

  const accessModal = document.querySelector(SELECTORS.accessModal);
  if (accessModal && !accessModal.classList.contains('hidden')) {
    if (e.key === 'Escape') closeAccessCarousel();
    if (e.key === 'ArrowLeft') stepAccessCarousel(-1);
    if (e.key === 'ArrowRight') stepAccessCarousel(1);
    trapFocusInModal(e, accessModal);
    return;
  }

  const courseModal = document.querySelector(SELECTORS.courseModal);
  if (courseModal && !courseModal.classList.contains('hidden')) {
    if (e.key === 'Escape') closeCourseCarousel();
    if (e.key === 'ArrowLeft') stepCourseCarousel(-1);
    if (e.key === 'ArrowRight') stepCourseCarousel(1);
    trapFocusInModal(e, courseModal);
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
  syncEqualRowHeights();
  initResponsiveAutoAdjust();
  initCarouselSwipe();
  renderMenuIndex();
  renderCarouselThumbs();
  renderCarouselSlide();
  initMenuCarouselControls();
  renderAccessStepThumbs();
  renderAccessSlide();
  initAccessCarouselControls();
  renderCourseStepThumbs();
  renderCourseSlide();
  initCourseCarouselControls();
  initAccordion('walkingAccordionBtn', 'walkingAccordionPanel', 'walkingAccordionIcon');
  initAccordion('drinksAccordionBtn', 'drinksAccordionPanel', 'drinksAccordionIcon');
  initInviteShareModal();
});