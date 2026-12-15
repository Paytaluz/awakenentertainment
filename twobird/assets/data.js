/* Two Birds: products, brands and Burmese text.
   Edit this file to change a product or a translation. */
(function () {
  var SRC = 'https://www.twobirdsmanufacturing.com';

  // Photos are served (resized) by the current Two Birds site.
  // To host them here instead, save them as assets/products/<slug>.jpg and set LOCAL to true.
  var LOCAL = false;

  var root = document.documentElement.getAttribute('data-root') || './';

  function remote(path, w) {
    return SRC + '/_next/image?url=' + encodeURIComponent(SRC + path) + '&w=' + w + '&q=75';
  }
  function photo(p, w) {
    if (!p.file) return '';
    return LOCAL ? root + 'assets/products/' + p.slug + '.jpg' : remote('/uploads/img-' + p.file, w);
  }

  // [pieces per pack, grams per pack, packs per box]
  var P = [
    ['ximi-jelly', 'ximi', 'jelly', 'Ximi Jelly, Strawberry', 'ရှိမည် ဂျယ်လီ စတော်ဘယ်ရီ အရသာ', '1790322334186-359592000.jpg', [[20, 420, 24]], '#e56d50'],
    ['ximi-jelly-grape-flavour', 'ximi', 'jelly', 'Ximi Jelly, Grape', 'ရှိမည် ဂျယ်လီ စပျစ် အရသာ', '1790325531877-779973378.jpg', [[20, 420, 24]], '#926bbe'],
    ['ximi-jelly-lychee-flavour', 'ximi', 'jelly', 'Ximi Jelly, Lychee', 'ရှိမည် ဂျယ်လီ လိုင်ချီးအရသာ', '1790325193512-808016362.jpg', [[20, 420, 24]], '#e7bfb6'],
    ['ximi-jelly-apple-flavour', 'ximi', 'jelly', 'Ximi Jelly, Apple', 'ရှိမည် ဂျယ်လီ ပန်းသီးစိမ်း အရသာ', '1790324914926-706128004.jpg', [[20, 420, 24]], '#9dbd88'],
    ['ximi-jelly-passion-flavour', 'ximi', 'jelly', 'Ximi Jelly, Passion Fruit', 'ရှိမည် ဂျယ်လီ ပင်မှည့် အရသာ', '1790325759423-271242243.jpg', [[20, 420, 24]], '#eeb569'],

    ['kido-strawberry-flavour', 'kido', 'wafer', 'Kido Wafer, Strawberry', 'ကီဒိုဝေဖာ စတော်ဘယ်ရီအရသာ', '1790393493335-697396203.jpg', [[35, 340, 12]], '#e89ca0'],
    ['kido-cheese-flavour', 'kido', 'wafer', 'Kido Wafer, Cheese', 'ကီဒို ချိစ်အရသာ ဝေဖာ', '1790393711321-993489058.jpg', [[35, 340, 12]], '#e6bc6f'],
    ['kido-egg-yolk-flavour', 'kido', 'wafer', 'Kido Wafer, Egg Yolk', 'ကီဒို ကြက်ဥအနှစ်အရသာ ဝေဖာ', '1790394132914-699809528.jpg', [[35, 340, 12]], '#e7cc72'],
    ['kido-lollipop-100pcs', 'kido', 'lollipop', 'Kido Lollipop, 100 pieces', 'ကီဒို ၁၀၀ပါ သီးစုံ ဒုတ်ထုပ်', '1790399988623-144667629.jpg', [[100, 955, 16]], '#d98675'],
    ['kido-lollipop-', 'kido', 'lollipop', 'Kido Lollipop, Shiny Wrap', 'ကီဒို ဒုတ်ထုပ် (ရောင်ပြန်)', '1790565057118-559783860.png', [[100, 1080, 12]], '#edcecc'],
    ['kido-assorted-fruits-lollipop-candy-', 'kido', 'lollipop', 'Kido Lollipop, Assorted Fruits', 'ကီဒို ဒုတ်ထုပ် (သီးစုံ)', '1790568914192-789231139.png', [[100, 1080, 12]], '#e4a391'],
    ['kido-lollipop180g', 'kido', 'lollipop', 'Kido Lollipop, 20 pieces', 'ကီဒို ၂၀ပါ ဒုတ်ထုပ်', '1790566509306-436629563.png', [[20, 180, 16]], '#b05c36'],
    ['kido-lippo-lollipop-candy', 'kido', 'lollipop', 'Kido Lippo Lollipop', 'ကီဒို Lippo ဒုတ်ထုပ်', '', [[100, 1080, 12]], '#f3d9d6'],
    ['kido-fruits-candy', 'kido', 'candy', 'Kido Fruits Candy', 'ကီဒို သစ်သီးသကြားလုံး', '1790576896001-450134022.jfif', [[100, 420, 24]], '#919065'],
    ['kido-candy-250', 'kido', 'candy', 'Kido Assorted Candy, 250 pieces', 'ကီဒို သကြားလုံး ၂၅၀ပါ သီးစုံ', '1790577445619-419715394.jfif', [[250, 885, 12]], '#dededc'],
    ['kido-peanut-crispy-candy', 'kido', 'candy', 'Kido Peanut Crispy Candy', 'ကီဒိုမြေပဲသကြားလုံး', '1790577940064-512575085.jfif', [[35, 320, 40]], '#d6d7d5'],
    ['kido-milk-ball-fruity-candy-320g', 'kido', 'candy', 'Kido Milk Ball, 80 pieces', 'ကီဒို နို့မွှေးလုံး သီးစုံသကြားလုံး (၈၀ပါ)', '1790579108295-469963798.jfif', [[80, 320, 24]], '#bfc0b1'],
    ['kido-milk-ball-fruity-candy160g', 'kido', 'candy', 'Kido Milk Ball, 35 pieces', 'ကီဒို နို့မွှေးလုံး သီးစုံသကြားလုံး (၃၅ပါ)', '1790578771552-588240674.jfif', [[35, 160, 48]], '#e6e2d9'],

    ['kiki-soft-candy-orange-flavour', 'kiki', 'soft', 'KiKi Soft Candy, Orange', 'KiKi သကြားလုံးအပျော့ လိမ္မော်သီးအရသာ', '1790584368428-989312068.jfif', [[50, 320, 24], [20, 120, 60]], '#9f8b78'],
    ['kiki-soft-candy-strawberry-flavour', 'kiki', 'soft', 'KiKi Soft Candy, Strawberry', 'KiKi သကြားလုံးအပျော့ စတော်ဘယ်ရီအရသာ', '1790582933399-16033970.jfif', [[50, 320, 24], [20, 120, 60]], '#bdbaa8'],
    ['kiki-soft-candy-mango-flavour', 'kiki', 'soft', 'KiKi Soft Candy, Mango', 'KiKi သကြားလုံးအပျော့ သရက်သီးအရသာ', '1790584926834-839953919.jfif', [[50, 320, 24], [20, 120, 60]], '#a18c78'],
    ['kiki-soft-candy-corn-flavour', 'kiki', 'soft', 'KiKi Soft Candy, Corn', 'KiKi သကြားလုံးအပျော့ ပြောင်းဖူးအရသာ', '1790584562037-788824198.jfif', [[50, 320, 24], [20, 120, 60]], '#948471'],
    ['kiki-fruit-soft-candy', 'kiki', 'soft', 'KiKi Soft Candy, Fruit', 'KiKi သကြားလုံးအပျော့ သစ်သီးအရသာ', '1790737588321-446166447.png', [[50, 250, 28]], '#d19cb3'],
    ['kiki-heart-candy', 'kiki', 'candy', 'KiKi Heart Candy', 'KiKi အသည်းပုံသကြားလုံး', '1790740455847-619994834.jfif', [[30, 330, 28]], '#c4b8b0'],
    ['kiki-assorted-fruit-lollipop-candy', 'kiki', 'lollipop', 'KiKi Lollipop, Assorted Fruit', 'KiKi ဒုတ်ထုပ် (သီးစုံ)', '1790585318975-45464928.jfif', [[35, 340, 12]], '#d1b693'],
    ['kiki-peanut-crispy-candy', 'kiki', 'candy', 'KiKi Peanut Crispy Candy', 'KiKi မြေပဲသကြားလုံး', '1790580707601-866462357.jfif', [[30, 160, 60]], '#9e8973'],
    ['kiki-cheese-corn-puff', 'kiki', 'puff', 'KiKi Corn Puff, Cheese', 'KiKi ပြောင်းဖူးပွ ချိစ်အရသာ', '1790580061731-214492210.jfif', [[20, 185, 20]], '#7b5a37'],
    ['kiki-chocolate-puff', 'kiki', 'puff', 'KiKi Puff, Chocolate', 'KiKi ပွမုန့် ချောကလက်အရသာ', '1790580318528-504175063.jfif', [[20, 185, 20]], '#e3e2dd'],
    ['kiki-corn-puff', 'kiki', 'puff', 'KiKi Corn Puff', 'KiKi ပြောင်းဖူးပွ', '1790580500368-652919862.jfif', [[20, 185, 20]], '#7d705d'],

    ['ardi-masala-mango-candy', 'ardi', 'candy', 'Ardi Masala Mango, 200 pieces', 'မဆလာအရသာ သရက်ချိုချဉ် (၂၀၀ပါ)', '1790743589700-755073049.jfif', [[200, 715, 16]], '#c8dac8'],
    ['ardi-masala-tamarind-candy', 'ardi', 'candy', 'Ardi Masala Tamarind, 200 pieces', 'မန်ကျည်းအရသာ မဆလာ သကြားလုံး (၂၀၀ပါ)', '1790749316983-532980146.jfif', [[200, 715, 16]], '#ede4cf'],
    ['ardi-masala-mango-candy175g', 'ardi', 'candy', 'Ardi Masala Mango, 50 pieces', 'မဆလာအရသာ သရက်ချိုချဉ် (၅၀ပါ)', '1790750075900-524344641.jfif', [[50, 175, 48]], '#432c19'],
    ['ardi-masala-tamarind-candy175g', 'ardi', 'candy', 'Ardi Masala Tamarind, 50 pieces', 'မန်ကျည်းအရသာ မဆလာ သကြားလုံး (၅၀ပါ)', '1790749693088-495226204.jfif', [[50, 175, 48]], '#35261c'],
    ['ardi-mango-masala-candybottle', 'ardi', 'candy', 'Ardi Masala Mango, Bottle', 'မဆလာအရသာ သရက်ချိုချဉ် (ပုလင်း)', '1789291727854-349291809.jpg', [[200, 700, 12]], '#383231'],
    ['ardi-tamarind-masala-candybottle', 'ardi', 'candy', 'Ardi Masala Tamarind, Bottle', 'မန်ကျည်းအရသာ မဆလာ သကြားလုံး (ပုလင်း)', '1789291773568-317555825.jpg', [[200, 700, 12]], '#393332'],

    ['guava-flavour-candy', 'two-birds', 'candy', 'Guava Candy', 'မာလကာသီးအရသာ သကြားလုံး', '1790751029914-197691378.jfif', [[100, 320, 24]], '#181912'],
    ['lemon-flavour-candy', 'two-birds', 'candy', 'Lemon Candy', 'သံပုရာသီးအရသာ သကြားလုံး', '1790751384696-284203687.jfif', [[100, 275, 55]], '#45423a'],
    ['k-bull', 'two-birds', 'candy', 'K-Bull', 'K-Bull သကြားလုံး', '1790751278003-567373832.jfif', [[100, 320, 24]], '#f1f3f5'],

    ['shwe-nan-taw-mayway', 'mayway', 'mayway', 'Shwe Nan Taw Ma-Yway', 'ရွှေနန်းတော် မရွေး', '1790742726452-954204736.jfif', [[10, 270, 30]], '#b1987a']
  ].map(function (r) {
    return { slug: r[0], brand: r[1], type: r[2], en: r[3], my: r[4], file: r[5], packs: r[6], tint: r[7] };
  });

  var BRANDS = [
    { id: 'ximi', name: 'Ximi', logo: root + 'assets/img/ximi.png' },
    { id: 'kido', name: 'Kido', logo: root + 'assets/img/kido.png' },
    { id: 'kiki', name: 'KiKi', logo: remote('/uploads/img-1789664069775-342668252.png', 384) },
    { id: 'ardi', name: 'Ardi', logo: remote('/uploads/img-1789664038025-923924626.png', 384) },
    { id: 'two-birds', name: 'Two Birds', logo: root + 'assets/img/mark.png' },
    { id: 'mayway', name: 'Ma-Yway', logo: '', word: 'မရွေး' }
  ];

  var TYPES = [
    ['jelly', 'Jelly', 'ဂျယ်လီ'],
    ['wafer', 'Wafers', 'ဝေဖာ'],
    ['lollipop', 'Lollipops', 'ဒုတ်ထုပ်'],
    ['soft', 'Soft candy', 'သကြားလုံးအပျော့'],
    ['candy', 'Candy', 'သကြားလုံး'],
    ['puff', 'Puffs', 'ပွမုန့်'],
    ['mayway', 'Puffed rice', 'မရွေး']
  ];

  // Text that scripts write. [English, Burmese]
  var UI = {
    piecesPerPack: ['pieces per pack', 'ခု တစ်ထုပ်လျှင်'],
    netWeight: ['Net weight', 'အသားတင်အလေးချိန်'],
    perBox: ['Packs in a box', 'တစ်ဖာပါ အထုပ်ရေ'],
    inPack: ['Pieces in a pack', 'တစ်ထုပ်ပါ အရေအတွက်'],
    shelf: ['Shelf life', 'သက်တမ်း'],
    months: ['12 months', '၁၂ လ'],
    brand: ['Brand', 'အမှတ်တံဆိပ်'],
    kind: ['Kind', 'အမျိုးအစား'],
    pcs: ['{n} pieces', '{n} ခု'],
    g: ['{n} g', '{n} ဂရမ်'],
    kg: ['{n} kg', '{n} ကီလို'],
    packs: ['{n} packs', '{n} ထုပ်'],
    box1: ['{n} box', '{n} ဖာ'],
    box: ['{n} boxes', '{n} ဖာ'],
    add: ['Add to box list', 'မှာယူစာရင်းထဲ ထည့်ရန်'],
    added: ['Added to your box list', 'မှာယူစာရင်းထဲ ထည့်ပြီးပါပြီ'],
    remove: ['Remove', 'ဖယ်ရန်'],
    size: ['Pack size', 'အထုပ်အရွယ်အစား'],
    boxes: ['Boxes', 'ဖာအရေအတွက်'],
    fewer: ['One box fewer', 'တစ်ဖာ လျှော့ရန်'],
    more: ['One box more', 'တစ်ဖာ တိုးရန်'],
    close: ['Close', 'ပိတ်ရန်'],
    next: ['Next product', 'နောက်တစ်ခု'],
    prev: ['Previous product', 'ရှေ့တစ်ခု'],
    count: ['{n} products', 'ကုန်ပစ္စည်း {n} မျိုး'],
    count1: ['{n} product', 'ကုန်ပစ္စည်း {n} မျိုး'],
    seeAll: ['See all {n}', '{n} အားလုံး ကြည့်ရန်'],
    kinds: ['{n} products', '{n} မျိုး'],
    kinds1: ['{n} product', '{n} မျိုး'],
    all: ['All', 'အားလုံး'],
    none: ['Nothing matches that. Try another word, or clear the filters to see all {n}.', 'ရှာဖွေမှုနှင့် ကိုက်ညီသော ပစ္စည်းမရှိပါ။ အခြားစကားလုံးဖြင့် ရှာပါ သို့မဟုတ် ရွေးချယ်မှုများကို ဖျက်ပြီး {n} မျိုးလုံး ကြည့်ပါ။'],
    noPhoto: ['Photo coming', 'ဓာတ်ပုံ မကြာမီ'],
    pileOne: ['Each carton drawn is one box.', 'ပုံတွင် သေတ္တာတစ်လုံးသည် တစ်ဖာ ဖြစ်သည်။'],
    pileTen: ['Each carton drawn is ten boxes.', 'ပုံတွင် သေတ္တာတစ်လုံးသည် ဆယ်ဖာ ဖြစ်သည်။'],
    empty: ['Your box list is empty. Add products and they will show up here, ready to send.', 'မှာယူစာရင်း ဗလာဖြစ်နေပါသည်။ ကုန်ပစ္စည်းများ ထည့်ပါက ဤနေရာတွင် ပေါ်လာမည်။'],
    total: ['Total: {b}, {p}, {k} net', 'စုစုပေါင်း {b}၊ {p}၊ အသားတင် {k}'],
    copied: ['Copied. Paste it into Messenger, Viber or an email.', 'ကူးယူပြီးပါပြီ။ Messenger၊ Viber သို့မဟုတ် အီးမေးလ်တွင် ထည့်ပို့နိုင်ပါသည်။'],
    opened: ['Your email app should be open with the message filled in. If not, use Copy message.', 'အီးမေးလ်တွင် စာအသင့်ပေါ်လာပါမည်။ မပေါ်ပါက “စာကို ကူးယူရန်” ကို သုံးပါ။'],
    needName: ['Add your name and phone number so the sales team can reply.', 'အရောင်းဌာနမှ ပြန်လည်ဆက်သွယ်နိုင်ရန် အမည်နှင့် ဖုန်းနံပါတ် ထည့်ပေးပါ။'],
    subject: ['Order enquiry from {n}', '{n} ထံမှ ကုန်ပစ္စည်း စုံစမ်းမှု'],
    msgName: ['Name', 'အမည်'],
    msgShop: ['Shop or company', 'ဆိုင် သို့မဟုတ် ကုမ္ပဏီ'],
    msgPhone: ['Phone', 'ဖုန်း'],
    msgList: ['Box list', 'မှာယူစာရင်း'],
    photoOf: ['{n} pack', '{n}']
  };

  // Burmese for text written in the HTML files (data-t keys).
  var MY = {
    'nav.products': 'ကုန်ပစ္စည်းများ',
    'nav.about': 'ကျွန်ုပ်တို့အကြောင်း',
    'nav.contact': 'ဆက်သွယ်ရန်',
    'nav.list': 'မှာယူစာရင်း',
    'nav.menu': 'မီနူး',
    'nav.skip': 'အဓိကအကြောင်းအရာသို့',

    'home.h1a': 'ငှက်နှစ်ကောင်',
    'home.h1b': 'မုန့် ၃၉ မျိုး',
    'home.sub1': '၁၉၉၇ ခုနှစ်ကတည်းက မြန်မာနိုင်ငံတွင် ထုတ်လုပ်လာသော သကြားလုံး၊ ဂျယ်လီ၊ ဝေဖာနှင့် ပြောင်းဖူးပွမုန့်များ။',
    'home.sub2': 'ဆိုင်များ၊ လက်ကားနှင့် ဖြန့်ချိသူများအတွက် ဖာလိုက် ရောင်းချပေးပါသည်။',
    'home.browse': 'ကုန်ပစ္စည်းများ ကြည့်ရန်',
    'home.b': 'မြန်မာတစ်နိုင်ငံလုံး အနှံ့ ဖွင့်စားနေကြသည်',
    'home.c': 'ဆိုင်စင် အပြည့်တင်ပါ',
    'home.c.p': 'ဂျယ်လီ၊ ဒုတ်ထုပ်၊ သကြားလုံးအပျော့၊ ဝေဖာ၊ ပွမုန့်နှင့် မဆလာသကြားလုံးများ။ ပစ္စည်းတိုင်းတွင် အရေအတွက်၊ အလေးချိန်နှင့် တစ်ဖာပါ အထုပ်ရေကို ဖော်ပြထားသည်။',
    'home.c.a': '၃၉ မျိုးလုံး ကြည့်ရန်',
    'home.d': 'အမှတ်တံဆိပ် ၆ မျိုး၊ ထုတ်လုပ်သူ တစ်ဦးတည်း',
    'home.box': 'ဖာလိုက် တွက်ကြည့်ပါ',
    'home.box.p': 'ပစ္စည်းတစ်ခုနှင့် ဖာအရေအတွက်ကို ရွေးပါ။ ဆိုင်စင်ပေါ် မည်မျှရောက်မည်ကို တွက်ပြပါမည်။',
    'home.box.pick': 'ကုန်ပစ္စည်း ရွေးရန်',
    'home.j': 'စိတ်ကူးမှ စားသုံးသူလက်ထဲသို့',
    'home.j1': 'ကုန်ပစ္စည်းသစ် ဖန်တီးခြင်း',
    'home.j1p': 'အရသာသစ်အတွက် စိတ်ကူးတစ်ခုမှ စတင်သည်။',
    'home.j2': 'ထုတ်လုပ်ခြင်း',
    'home.j2p': 'သန့်ရှင်းလတ်ဆတ်သော ကုန်ကြမ်းများကို အဆင့်မြင့်စက်များဖြင့် ထုတ်လုပ်ပါသည်။',
    'home.j3': 'အရည်အသွေး စစ်ဆေးခြင်း',
    'home.j3p': 'သတ်မှတ်ထားသော စံချိန်စံနှုန်းများနှင့်အညီ စဉ်ဆက်မပြတ် စစ်ဆေးပါသည်။',
    'home.j4': 'ဖြန့်ဖြူးရန် အသင့်',
    'home.j4p': 'ဖာလိုက်ထုပ်ပိုးပြီး မြန်မာနိုင်ငံအနှံ့ မြို့များသို့ ပို့ဆောင်ပါသည်။',
    'home.j5': 'ဆိုင်စင်ပေါ်သို့',
    'home.j5p': 'စားသုံးသူများ၏ လက်ထဲသို့ ရောက်ရှိပါသည်။',
    'home.ximi': 'နေရာတိုင်းမှာ ရှိမည်',
    'home.ximi.p': 'ဂျယ်လီချောင်း အရသာ ၅ မျိုး၊ တစ်ထုပ်လျှင် ၂၀ ချောင်း။ ဂျယ်လီချောင်းကို နှိပ်၍ အရသာပြောင်းကြည့်ပါ။',
    'home.ximi.a': 'Ximi အားလုံး ကြည့်ရန်',
    'home.people': 'ကားတစ်စီးမှ လူ ၄၀၀ အထိ',
    'home.people.p': '၂၀၀၁ ခုနှစ်တွင် ကားတစ်စီးဖြင့် စတင်ဖြန့်ဖြူးခဲ့သည်။ ယနေ့ ဝန်ထမ်းအင်အား ၄၀၀ ခန့်ဖြင့် လည်ပတ်နေပါသည်။',
    'home.people.a': 'ကျွန်ုပ်တို့ သမိုင်းကြောင်း ဖတ်ရန်',

    'cta.h': 'သင့်ဆိုင်စင်ပေါ် တင်လိုက်ပါ',
    'cta.p': 'လိုချင်သော ဖာအရေအတွက်ကို ပြောပါ။ အရောင်းဌာနမှ ပြန်လည်ဆက်သွယ်ပါမည်။',
    'cta.a': 'မှာယူစာရင်း စတင်ရန်',
    'cta.call': '09 797 299 991 သို့ ခေါ်ဆိုရန်',

    'foot.p': 'ရန်ကုန်မြို့၊ ရွှေလင်ဗန်းစက်မှုဇုန်ရှိ သကြားလုံးနှင့် ဂျယ်လီ ထုတ်လုပ်သူ။',
    'foot.pages': 'စာမျက်နှာများ',
    'foot.follow': 'စောင့်ကြည့်ရန်',
    'foot.reach': 'ဆက်သွယ်ရန်',
    'foot.home': 'ပင်မစာမျက်နှာ',

    'prod.h': 'ကုန်ပစ္စည်းများ',
    'prod.search': 'အမည် သို့မဟုတ် အရသာ ရှာရန်',
    'prod.brand': 'အမှတ်တံဆိပ်',
    'prod.type': 'အမျိုးအစား',
    'prod.clear': 'ရွေးချယ်မှု ဖျက်ရန်',

    'about.h': 'မန္တလေးက အိမ်လေးတစ်လုံးမှ စတင်ခဲ့သည်',
    'about.p': 'ငှက်နှစ်ကောင်တံဆိပ်ကို လုပ်ငန်းစတင်ချိန်မှစ၍ ယနေ့တိုင် အသုံးပြုနေဆဲဖြစ်ပါသည်။',
    'about.time': 'တစ်နှစ်ပြီးတစ်နှစ်',
    'y1997': 'မန္တလေးမြို့၊ ချမ်းမြသာစည်မြို့နယ်၊ ကံသာယာမြို့သစ်တွင် အိမ်တွင်းမှုလုပ်ငန်းလေးအဖြစ် စတင်ခဲ့သည်။',
    'y1999': 'အိမ်တွင်းမှုမှ စက်ရုံလုပ်ငန်းအသွင်သို့ ပြောင်းလဲခဲ့သည်။ လုပ်သားအင်အား ၆၀ မှ ၇၀ ခန့်ဖြင့် စတင်ခဲ့သည်။',
    'y2001': 'အရောင်းပိုင်းကို ကားတစ်စီးဖြင့် စတင်ဖြန့်ဖြူးခဲ့သည်။',
    'y2003': 'ရုံးခန်းဖွင့်လှစ်ပြီး ဖုန်းအော်ဒါနှင့် ခရီးစဉ်အရောင်း စတင်ခဲ့သည်။',
    'y2004': 'ကုန်ပစ္စည်းအမှတ်တံဆိပ် မှတ်ပုံတင်ပြီး ကုမ္ပဏီလိုင်စင် ရယူခဲ့သည်။',
    'y2008': 'ဂိုဒေါင် တိုးချဲ့ဆောက်လုပ်ခဲ့သည်။',
    'y2010': 'နေ့ညဆိုင်းများဖြင့် ဝန်ထမ်းအင်အား ၂၀၀ ခန့် ရှိလာခဲ့သည်။',
    'y2011': 'ရန်ကုန်အရောင်းရုံးခွဲကို ဘုရင့်နောင်ပွဲတန်းတွင် ဝန်ထမ်း ၆ ယောက်၊ အရောင်းကား ၂ စီးဖြင့် ဖွင့်လှစ်ခဲ့သည်။',
    'y2012': 'ရန်ကုန်၊ ယခုရုံးနေရာကို စတင်တည်ဆောက်ခဲ့သည်။',
    'y2014': 'စက်တင်ဘာလတွင် ဝန်ထမ်း ၁၀၀ ကျော်ဖြင့် ရန်ကုန်စက်ရုံ စမ်းသပ်လည်ပတ်ခဲ့သည်။',
    'ynow.l': 'ယနေ့',
    'ynow': 'ဝန်ထမ်းအင်အား ၄၀၀ ခန့်ဖြင့် အောင်မြင်စွာ လည်ပတ်နေပါသည်။',
    'about.prev': 'ရှေ့နှစ်များ',
    'about.next': 'နောက်နှစ်များ',
    'about.md.q': '“အတူလုပ်၊ အတူအောင်မြင်။ ထူးချွန်သော ဝန်ထမ်းများကြောင့် လုပ်ငန်းအများစုကို ဆက်လက်လည်ပတ်နိုင်ခဲ့ပါသည်။ သူတို့အတွက် အထူးဂုဏ်ယူပါသည်။”',
    'about.md.n': 'ဦးသိန်းအောင်',
    'about.md.r': 'အုပ်ချုပ်မှုဒါရိုက်တာ',
    'about.dir.q': '“Two Birds ၏ အကြီးမားဆုံး အားသာချက်များမှာ နည်းပညာနှင့် အရင်းအမြစ်များ ဖြစ်ပါသည်။ အနာဂတ်တိုးတက်မှုသည် ဝန်ထမ်းများ၏ စွမ်းဆောင်ရည်ပေါ်တွင် မူတည်ပါသည်။”',
    'about.dir.n': 'ဒေါ်ခိုင်ခိုင်သင်း',
    'about.dir.r': 'ဒါရိုက်တာ',
    'about.h7': 'ကျွန်ုပ်တို့၏ တန်ဖိုး ၇ ရပ်',
    'h1': 'ခေတ်မီဆန်းသစ်မှု', 'h2': 'အပေးအယူမျှတမှု', 'h3': 'ကျန်းမာရှင်သန်မှု', 'h4': 'ပျော်ရွှင်လန်းဆန်းမှု',
    'h5': 'ကူညီလုပ်ဆောင်တတ်မှု', 'h6': 'လူသားဆန်မှု၊ စာနာကရုဏာထားမှု', 'h7': 'ရိုးသားဖြောင့်မတ်မှု',
    'about.mission': 'ရည်မှန်းချက်',
    'about.mission.p': 'ကောင်းမွန်မှန်ကန်သော အရည်အသွေးပြည့် ကုန်စည်များကို စားသုံးသူလက်ဝယ်သို့ စနစ်တကျ ဆန်းသစ်ထုတ်လုပ် ဖြန့်ချီသွားရန်။ ရိုးသား၊ ပျော်ရွှင်၊ ကောင်းမွန်သော အဖွဲ့အစည်းတစ်ရပ် တည်ထောင်သွားရန်။',
    'about.vision': 'မျှော်မှန်းချက်',
    'about.vision.p': 'ကျွန်ုပ်တို့၏ အာမခံအရည်အသွေးကောင်းဖြင့် စားသုံးသူများကို ပိုမိုကျေနပ်ပျော်ရွှင်စေပြီး ကမ္ဘာ့ဈေးကွက်သို့ ထိုးဖောက်နိုင်ရမည်။',
    'about.safe': 'အစားအသောက် ဘေးကင်းရေး',
    'about.safe.p': 'ကျန်းမာရေးဝန်ကြီးဌာနမှ အသိအမှတ်ပြုလက်မှတ်ဖြစ်သော FDA ထောက်ခံချက်ကို ရရှိထားပါသည်။ ကုန်ကြမ်းများကို သန့်ရှင်းလတ်ဆတ်စွာ ရွေးချယ်ပြီး အရည်အသွေးကို စဉ်ဆက်မပြတ် စစ်ဆေးပါသည်။',
    'about.sell': 'ရောင်းချမှု ပုံစံ ၄ မျိုး',
    'about.sell.p': 'ရန်ကုန်နှင့် မန္တလေး ရုံးခန်းများမှ မြန်မာနိုင်ငံအနှံ့ မြို့နယ်များသို့ ဖြန့်ဖြူးပါသည်။ မန္တလေးအဖွဲ့တွင် အောက်ပါ အရောင်းပုံစံများ ခွဲခြားထားပါသည်။',
    's1': 'လက်လီ', 's2': 'လက်ကား', 's3': 'ခေတ်မီကုန်တိုက်', 's4': 'ဒေသအလိုက်',

    'con.h': 'ဖာဘယ်နှစ်ဖာ လိုပါသလဲ။',
    'con.list': 'သင့်မှာယူစာရင်း',
    'con.addmore': 'ကုန်ပစ္စည်း ထပ်ထည့်ရန်',
    'con.form': 'အရောင်းဌာနသို့ ပို့ရန်',
    'con.name': 'အမည်',
    'con.shop': 'ဆိုင် သို့မဟုတ် ကုမ္ပဏီ (မဖြည့်လည်းရသည်)',
    'con.phone': 'ဖုန်းနံပါတ်',
    'con.msg': 'အခြား ပြောလိုသည်များ (မဖြည့်လည်းရသည်)',
    'con.send': 'အီးမေးလ် ဖွင့်ရန်',
    'con.copy': 'စာကို ကူးယူရန်',
    'con.direct': 'တိုက်ရိုက် ဆက်သွယ်ရန်',
    'con.phones': 'ဖုန်း',
    'con.email': 'အီးမေးလ်',
    'con.hours': 'ရုံးချိန်',
    'con.hours.v': 'မနက် ၈:၀၀ မှ ညနေ ၄:၃၀',
    'con.addr': 'စက်ရုံလိပ်စာ',
    'con.addr.v': 'အမှတ် (၄၇၀/၄၇၁)၊ မြဝတီမင်းကြီးလမ်း၊ ရွှေလင်ဗန်းစက်မှုဇုန်၊ လှိုင်သာယာ (အရှေ့ပိုင်း) မြို့နယ်၊ ရန်ကုန်တိုင်းဒေသကြီး။',
    'con.map': 'Google Maps တွင် ဖွင့်ရန်'
  };

  window.TB = { products: P, brands: BRANDS, types: TYPES, ui: UI, my: MY, photo: photo, remote: remote, root: root };
})();
