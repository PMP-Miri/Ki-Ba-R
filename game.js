/* Kira/Rekod: label rekaan. Bakar: nilai sajian rujukan dan anggaran MET. */
'use strict';
const Game = (() => {
  const cases = Object.freeze([
    Object.freeze({ name:'Minuman Oat', art:'oat', alt:'Kotak minuman oat, segelas minuman oat dan bijirin oat.', kind:'MINUMAN', serving:200, unit:'ml', count:2, each:120 }),
    Object.freeze({ name:'Biskut Bijirin', art:'biskut', alt:'Biskut bijirin keemasan dengan pek biskut.', kind:'SNEK', serving:25, unit:'g', count:3, each:90 }),
    Object.freeze({ name:'Yogurt Beri', art:'yogurt', alt:'Bekas yogurt dengan buah beri dan sudu.', kind:'SNEK', serving:100, unit:'g', count:2, each:85 }),
    Object.freeze({ name:'Roti Bijirin', art:'roti', alt:'Hirisan roti bijirin di hadapan beg kertas.', kind:'MAKANAN', serving:35, unit:'g', count:4, each:70 })
  ]);
  const sources = Object.freeze({
    foods:{name:'Malaysian Food Composition Database (MyFCD, KKM)', url:'https://myfcd.moh.gov.my/'},
    album:{name:'Album Makanan Malaysia, Edisi Kedua (IKU, KKM, 2024)', url:'https://iku.moh.gov.my/images/teknikal-report/album-makanan-malaysia-edisi-kedua-2024-1.pdf'},
    bank:{name:'Bank Kalori Makanan (JKN Selangor, KKM)', url:'https://www.jknselangor.moh.gov.my/documents/pdf/2016/info/bank_kalori.pdf'},
    activity:{name:'2024 Adult Compendium of Physical Activities', url:'https://pacompendium.com/adult-compendium/'}
  });
  // Tile positions are zero-based, in reading order. New items cite the page of their example portion.
  const menu = Object.freeze([
    { id:'bubur-ayam', name:'Bubur ayam', kind:'Hidangan bubur', serving:'1 mangkuk (500 g)', kcal:190, art:'tempatan', tile:0, ref:'album', pdfPage:92 },
    { id:'mee-goreng', name:'Mee goreng', kind:'Hidangan mi', serving:'1 pinggan (170 g)', kcal:281, art:'tempatan', tile:1, ref:'album', pdfPage:78 },
    { id:'mi-kolok', name:'Mi kolok basah Sarawak', kind:'Hidangan mi', serving:'1 mangkuk (342 g)', kcal:614, art:'tempatan', tile:2, variant:'sup', ref:'album', pdfPage:79 },
    { id:'nasi-ambang', name:'Nasi ambang', kind:'Hidangan nasi', serving:'1 pinggan (300 g)', kcal:531, art:'tempatan', tile:3, ref:'album', pdfPage:92 },
    { id:'roti-jala', name:'Roti jala dengan kari ayam', kind:'Hidangan roti', serving:'1 set (120 g)', kcal:218, art:'tempatan', tile:4, ref:'album', pdfPage:93 },
    { id:'apam-balik', name:'Apam balik', kind:'Kuih', serving:'1 keping besar (120 g)', kcal:290, art:'tempatan', tile:5, ref:'bank', pdfPage:39 },
    { id:'kek-lapis', name:'Kek lapis Sarawak', kind:'Kek', serving:'1 potong kecil (15 g)', kcal:59, art:'tempatan', tile:6, ref:'album', pdfPage:99 },
    { id:'durian', name:'Durian kampung', kind:'Buah', serving:'3 ulas (54 g)', kcal:83, art:'tempatan', tile:7, ref:'bank', pdfPage:29 },
    { id:'cendol', name:'Cendol', kind:'Pencuci mulut', serving:'1 mangkuk (368 g)', kcal:385, art:'tempatan', tile:8, ref:'album', pdfPage:59 },
    // Original examples use illustrative portions and rounded game estimates.
    { id:'nasi-lemak', name:'Nasi lemak dengan telur goreng', kind:'Hidangan nasi', serving:'1 pinggan (260 g)', kcal:470, art:'asal', tile:0 },
    { id:'laksa-sarawak', name:'Laksa Sarawak', kind:'Hidangan mi', serving:'1 mangkuk (470 g)', kcal:600, art:'asal', tile:1 },
    { id:'roti-canai', name:'Roti canai dengan kuah dhal', kind:'Hidangan roti', serving:'1 set (170 g)', kcal:350, art:'asal', tile:2 },
    { id:'ayam-pansuh', name:'Ayam pansuh Sarawak', kind:'Lauk', serving:'1 hidangan (100 g)', kcal:140, art:'asal', tile:3 },
    { id:'kailan', name:'Kailan goreng', kind:'Sayur', serving:'1 senduk (60 g)', kcal:60, art:'asal', tile:4 },
    { id:'tembikai', name:'Tembikai', kind:'Buah', serving:'1 potong (250 g isi)', kcal:75, art:'asal', tile:5 },
    { id:'karipap', name:'Karipap', kind:'Snek', serving:'1 biji (48 g)', kcal:150, art:'asal', tile:6 },
    { id:'seri-muka', name:'Kuih seri muka', kind:'Kuih', serving:'1 potong (96 g)', kcal:190, art:'asal', tile:7 },
    { id:'teh-tarik', name:'Teh tarik', kind:'Minuman', serving:'1 gelas (250 ml)', kcal:125, art:'asal', tile:8 }
  ].map(Object.freeze));
  const weight = 70;
  const activities = Object.freeze([
    { id:0, art:'walk', name:'Jalan pantas', pace:'5.6 hingga 6.3 km/j, laluan rata', met:4.8 },
    { id:1, art:'bike', name:'Kayuh santai', pace:'berbasikal bawah 16 km/j', met:4 },
    { id:2, art:'dance', name:'Kelas Zumba', pace:'kelas berkumpulan', met:6.5 }
  ].map(Object.freeze));
  const missions = Object.freeze([{ name:'Kira', icon:'calc', color:'lime' },{ name:'Bakar', icon:'flame', color:'gold' },{ name:'Rekod', icon:'note', color:'mint' }]);
  const total = food => food.count * food.each;
  const calories = (met, minutes) => Math.round(met * weight * minutes / 60);
  const shuffle = (values, rng) => {
    const list = [...values];
    for (let i = list.length-1; i > 0; i--) {
      const j = Math.floor(rng() * (i+1));
      [list[i],list[j]] = [list[j],list[i]];
    }
    return list;
  };
  function menuOrder(previous=-1, rng=Math.random) {
    const order = shuffle(menu.map((_,i)=>i),rng);
    if (order[0]===previous) [order[0],order[1]] = [order[1],order[0]];
    return order;
  }
  function burnCards(dish, rng) {
    // A lower, matching and higher energy example, assigned to different activities.
    const factors = shuffle([0.74-rng()*.12,1,1.19+rng()*.14],rng);
    return shuffle(activities.map((a,i)=>{
      const minutes = Math.max(1,Math.round(dish.kcal * factors[i] * 60 / (a.met * weight)));
      return {...a, minutes, kcal:calories(a.met,minutes)};
    }),rng);
  }
  function start(previous=-1, rng=Math.random, menuIndex) {
    const pool = cases.map((_,i)=>i).filter(i=>i!==previous);
    const index = pool[Math.floor(rng()*pool.length)];
    const food = cases[index];
    const dish = menu[menuIndex] || menu[Math.floor(rng()*menu.length)];
    const cards = burnCards(dish,rng);
    const best = cards.reduce((a,b)=>Math.abs(b.kcal-dish.kcal)<Math.abs(a.kcal-dish.kcal)?b:a);
    return {
      index, food, dish, cards, best, stage:0, stamps:0, solved:false, wrong:null, feedback:'', parts:[null,null],
      options:[shuffle([food.each,total(food),food.each*(food.count+1)],rng),cards.map(a=>a.id)],
      record:[shuffle([food.count,food.count-1,food.count+1],rng),shuffle([total(food),food.each,food.each*(food.count+1)],rng)]
    };
  }
  function answer(s, value) {
    if (!s || s.solved || s.stage < 0 || s.stage > 1 || !s.options[s.stage].includes(value)) return null;
    const good = s.stage===0 ? value===total(s.food) : value===s.best.id;
    if (good) return seal(s);
    s.wrong = value;
    if (s.stage===0) s.feedback = 'Belum tepat. Darab tenaga setiap hidangan dengan bilangan hidangan dalam satu pek.';
    else {
      const given = s.cards.find(a=>a.id===value).kcal;
      const delta = given - s.dish.kcal;
      s.feedback = `${given} kcal ialah ${Math.abs(delta)} kcal ${delta<0?'kurang':'lebih'} daripada ${s.dish.kcal} kcal. Cari kad dengan beza paling kecil.`;
    }
    return false;
  }
  function choose(s, slot, value) {
    if (!s || s.stage!==2 || s.solved || !s.record[slot]?.includes(value)) return false;
    s.parts[slot] = value;
    s.feedback = '';
    return true;
  }
  function check(s) {
    if (!s || s.stage!==2 || s.solved || s.parts.some(v=>v===null)) return null;
    if (s.parts[0]===s.food.count && s.parts[1]===total(s.food)) return seal(s);
    s.feedback = s.parts[0]!==s.food.count ? 'Semak bilangan hidangan dalam pek. Satu pek tidak semestinya satu hidangan.' : 'Kuantiti betul. Untuk jumlah kalori, darabkan kalori setiap hidangan dengan bilangan hidangan.';
    return false;
  }
  function seal(s) {
    s.solved = true;
    s.stamps = s.stage+1;
    s.wrong = null;
    s.feedback = '';
    return true;
  }
  function next(s) {
    if (!s || !s.solved || s.stage>2) return false;
    s.stage++;
    s.solved = false;
    s.wrong = null;
    s.feedback = '';
    return true;
  }
  return Object.freeze({ cases, menu, menuOrder, sources, activities, weight, missions, calories, total, start, answer, choose, check, next });
})();
