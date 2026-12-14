// Keyboard shortcuts for the DOS-style resume:
//   C  copy the resume as Markdown        (resume only)
//   D  download the resume, then 1 for .docx or 2 for .pdf (resume only)
//   B  list blog posts from posts/ in this repo (posts/index.json, made by the build)
//   W  list my works (WORKS below, screenshots in images/works/)
//   E  the games I've played, from records.csv, as a table to filter and sort
//   R  back to the resume
//   T  toggle 繁體中文 (default) / English  (resume only)
// Esc steps back (post -> list -> resume, works or played -> resume) or cancels the D prompt;
// in the blog list 1-9 / arrows / Enter pick a post, in works arrows / Enter open one.
(() => {
  'use strict';

  const BLOG_EXCLUDE = ['Local-LLM-benchmark.md'];
  const FILE_NAME = { 'zh-TW': 'Tony-Pai-Resume-zh-TW', en: 'Tony-Pai-Resume' };
  // Vendored in vendor/ and fonts/ (licenses next to them): marked 15.0.12, DOMPurify 3.2.6,
  // docx 9.5.1, pdf-lib 1.17.1, @pdf-lib/fontkit 1.1.1, Noto Sans TC and Noto Sans.
  const LIBS = {
    marked: 'vendor/marked.min.js',
    purify: 'vendor/purify.min.js',
    docx: 'vendor/docx.iife.js',
    pdflib: 'vendor/pdf-lib.min.js',
    fontkit: 'vendor/fontkit.umd.min.js',
  };
  // pdf-lib's subsetting garbles Noto Sans, so the small Latin fonts are embedded whole.
  const PDF_FONTS = {
    'zh-TW': { subset: true, regular: 'fonts/NotoSansTC-Regular.ttf' },
    en: { subset: false, regular: 'fonts/NotoSans-Regular.ttf', bold: 'fonts/NotoSans-Bold.ttf' },
  };

  // Shown by W, in this order; screenshots live at images/works/<slug>.jpg (640x400).
  const WORKS = [
    {
      slug: 'games',
      url: 'https://tonypa.in/games/',
      title: { 'zh-TW': '我玩過的遊戲', en: 'Games I played' },
      desc: {
        'zh-TW': '我玩過的遊戲紀錄，橫跨 Steam、Switch、PlayStation 與 Quest，可依完成狀態、平台、類型與工作室篩選。',
        en: 'My record of the games I have played on Steam, Switch, PlayStation and Quest, filterable by completion, platform, genre and studio.',
      },
    },
    {
      slug: 'itch',
      url: 'https://tonypai.itch.io/',
      title: { 'zh-TW': '我做的遊戲', en: 'Games I made' },
      desc: {
        'zh-TW': '我在 itch.io 上的遊戲，多是 Game Jam 作品，例如 Ludum Dare 31 的 Mobile Life、Global Game Jam 的 Choose，以及 Reverse Tetris，大多能直接在瀏覽器遊玩。',
        en: 'My games on itch.io, mostly game jam entries such as Mobile Life (Ludum Dare 31), Choose (Global Game Jam) and Reverse Tetris. Most of them play in the browser.',
      },
    },
    {
      slug: 'dogedeck',
      url: 'https://www.tonypa.in/dogedeck/',
      title: { 'zh-TW': 'Doge Deck', en: 'Doge Deck' },
      desc: {
        'zh-TW': '蒐集迷因圖的小工具，圖片皆為遊戲王卡片風格並充滿柴犬，讓喜愛迷因的人更方便搜尋與投稿。上線一週即爆紅，累計吸引 13 萬名不重複訪客。',
        en: 'Doge memes as Yu-Gi-Oh! cards, searchable by card type, with a way for fans to submit their own. It went viral within a week and drew 130,000 unique visitors.',
      },
    },
    {
      slug: 'idiomthon',
      url: 'https://idiomthon.tonypa.in',
      title: { 'zh-TW': 'Idiomthon', en: 'Idiomthon' },
      desc: {
        'zh-TW': '多人即時搶答的成語填空遊戲：每個成語缺一個字，最先答對的人得分並登上排行榜。',
        en: 'A real-time multiplayer idiom quiz: each Chinese idiom is missing a character, and the fastest correct answer scores and climbs the leaderboard.',
      },
    },
    {
      slug: 'turtle-soup',
      url: 'https://turtle-soup.tonypa.in',
      title: { 'zh-TW': '大家來喝海龜湯', en: 'Turtle Soup' },
      desc: {
        'zh-TW': '靈感源自 PTT Turtlesoup 版的網頁版海龜湯：湯主出題，玩家在聊天室以是非題推理出完整故事，電腦與手機都能玩。',
        en: 'Lateral-thinking "turtle soup" puzzles online, inspired by PTT\'s Turtlesoup board: the host sets a riddle and players ask yes-or-no questions in a chat room until they piece the story together.',
      },
    },
    {
      slug: 'throw-and-hit',
      url: 'https://throw-and-hit.tonypa.in',
      title: { 'zh-TW': 'Throw and Hit', en: 'Throw and Hit' },
      desc: {
        'zh-TW': '用 Node.js 做的雙人連線棒球對決：一人投球、一人打擊，出手時機決定是好球、安打還是全壘打。',
        en: 'A two-player online baseball duel built with Node.js: one pitches, one bats, and timing decides between a strike, a base hit and a home run.',
      },
    },
    {
      slug: 'travel',
      url: 'https://travel.tonypa.in/',
      title: { 'zh-TW': '制縣等級台灣版', en: 'Taiwan Travel Level' },
      desc: {
        'zh-TW': '日本知名工具 KKN 的台灣版：標記你在各縣市居住、短居或旅遊過，產生地圖與分數。以原生 JS 製作，兩週內爆紅，吸引 70 萬名不重複訪客。',
        en: 'A Taiwan take on the Japanese KKN tool: mark where you have lived, stayed or travelled to get a map and a score. Built with vanilla JS, it drew 700,000 unique visitors in two weeks.',
      },
    },
    {
      slug: 'keyboard-generator',
      url: 'https://keyboard-generator.tonypa.in/',
      title: { 'zh-TW': '鍵盤發電機', en: 'Keyboard Generator' },
      desc: {
        'zh-TW': '與 steveice、vansteki 在百度黑客松做的無用發明：連打方向鍵或點擊燈泡就能「發電」，提醒大家電力得來不易。',
        en: 'A useless invention from a Baidu hackathon with steveice and vansteki: mash the arrow keys or click the bulb to "generate power", a reminder that electricity is not free.',
      },
    },
    {
      slug: 'a-wei',
      url: 'https://a-wei.tonypa.in/',
      title: { 'zh-TW': '如果早知道，男生也會被登大人之平行宇宙', en: '如果早知道，男生也會被登大人之平行宇宙' },
      desc: {
        'zh-TW': '用 Twine 做的互動選擇故事：如果你是阿偉，你會怎麼選擇？每個選項都通往平行宇宙裡不同的結局。',
        en: 'A branching Twine story: you are A-Wei of Taiwanese meme fame, and every choice leads to a different ending in a parallel universe.',
      },
    },
    {
      slug: 'inukshuk',
      url: 'https://tonypa.in/inukshuk/',
      title: { 'zh-TW': 'Inukshuk', en: 'Inukshuk' },
      desc: {
        'zh-TW': '一顆一顆疊出獨一無二的石堆人，讓它佇立在你所在地的季節裡，隨時間風化並引來動物。',
        en: 'Stack unique stones into an inukshuk and let it stand through the seasons where you are, weathering and gathering animals over time.',
      },
    },
    {
      slug: 'mirror-dimension',
      url: 'https://tonypa.in/claude-build-day/',
      title: { 'zh-TW': '鏡像維度', en: 'Mirror Dimension' },
      desc: {
        'zh-TW': '奇異博士風格的城市模擬器：以 OpenStreetMap 真實建築與空拍影像，用 Three.js 把台北、東京、紐約、巴黎與香港折成不停旋轉的鏡像隧道，整個作品是一個離線 HTML 檔。',
        en: 'A Doctor Strange-style city simulator: real OpenStreetMap buildings and aerial imagery of Taipei, Tokyo, New York, Paris and Hong Kong, folded into an endlessly turning mirror tunnel with Three.js, all in one offline HTML file.',
      },
    },
  ];

  const $ = (id) => document.getElementById(id);
  const resumeView = $('resume');
  const blogView = $('blog');
  const worksView = $('works');
  const playedView = $('played');
  const command = $('command');
  const mode = $('mode');
  const msg = $('msg');
  const STRINGS = {
    'zh-TW': {
      htmlLang: 'zh-Hant-TW',
      copy: '複製', copyLong: ' Markdown', download: '下載', blog: '文章', works: '作品', played: '玩過', resume: '履歷', toggle: 'English',
      bar: '快速鍵',
      switched: '已切換為繁體中文',
      copied: '已將履歷複製為 Markdown',
      copyFailed: (m) => `無法複製：${m}`,
      building: (f) => `正在產生 ${f} ...`,
      downloaded: (f) => `已下載 ${f}`,
      buildFailed: (f, m) => `無法產生 ${f}：${m}`,
      reading: '讀取 C:\\BLOG 中 ...',
      listHint: (n, keys) => `共 ${n} 篇文章。按 ${keys} 或 Enter 閱讀，Esc 返回履歷。`,
      postHint: '按 Esc 返回文章列表。',
      notFound: (slug) => `找不到檔案：BLOG\\${slug}.md`,
      notFoundHint: '按 B 列出所有文章。',
      blogFailed: (m) => `無法讀取文章：${m}。`,
      retry: '按 B 重試。',
      worksHint: (n) => `共 ${n} 項作品。按 ↑↓ 選擇、Enter 開啟，Esc 返回履歷。`,
      gamesReading: '讀取 C:\\RECORDS.CSV 中 ...',
      gamesFailed: (m) => `無法讀取遊戲紀錄：${m}。`,
      gamesRetry: '按 E 重試。',
      search: '搜尋', platform: '平台', genre: '類型', status: '狀態', all: '全部', clear: '清除',
      finished: '已破關', unfinished: '未破關',
      col: { id: '#', title: '遊戲', company: '開發商', platform: '平台', done: '破關' },
      yes: '是', no: '否',
      noGames: '找不到符合條件的遊戲。',
      gamesHint: (shown, total, done) => `顯示 ${shown} / ${total} 款遊戲，其中 ${done} 款已破關。點欄位標題排序，點遊戲或開發商以 Google 搜尋，Esc 返回履歷。`,
    },
    en: {
      htmlLang: 'en',
      copy: 'Copy', copyLong: ' Markdown', download: 'Download', blog: 'Blog', works: 'Works', played: 'Played', resume: 'Resume', toggle: '中文',
      bar: 'Keyboard shortcuts',
      switched: 'Switched to English',
      copied: 'Copied resume as Markdown',
      copyFailed: (m) => `Couldn't copy: ${m}`,
      building: (f) => `Building ${f} ...`,
      downloaded: (f) => `Downloaded ${f}`,
      buildFailed: (f, m) => `Couldn't build ${f}: ${m}`,
      reading: 'Reading C:\\BLOG ...',
      listHint: (n, keys) => `${n} posts. Press ${keys} or Enter to read one, Esc to go back.`,
      postHint: 'Esc back to the list.',
      notFound: (slug) => `File not found: BLOG\\${slug}.md`,
      notFoundHint: 'Press B to list the posts.',
      blogFailed: (m) => `Couldn't read the blog: ${m}.`,
      retry: 'Press B to try again.',
      worksHint: (n) => `${n} works. Press ↑↓ to pick one, Enter to open it, Esc to go back.`,
      gamesReading: 'Reading C:\\RECORDS.CSV ...',
      gamesFailed: (m) => `Couldn't read the game records: ${m}.`,
      gamesRetry: 'Press E to try again.',
      search: 'Search', platform: 'Platform', genre: 'Genre', status: 'Status', all: 'All', clear: 'Clear',
      finished: 'Finished', unfinished: 'Unfinished',
      col: { id: '#', title: 'Game', company: 'Studio', platform: 'Platform', done: 'Done' },
      yes: 'yes', no: 'no',
      noGames: 'No games match.',
      gamesHint: (shown, total, done) => `Showing ${shown} of ${total} games, ${done} finished. Click a heading to sort, a game or studio to search Google, Esc to go back.`,
    },
  };

  let lang = document.documentElement.getAttribute('data-lang') === 'en' ? 'en' : 'zh-TW';
  const t = () => STRINGS[lang];

  let currentPost = null;
  let routeToken = 0;
  let msgTimer;
  // True while the key bar asks D's question: 1 .docx, 2 .pdf.
  let picking = false;
  // Re-renders the language-dependent text of the current blog view after T.
  let localizeView = () => {};

  // ---------- small helpers ----------

  function say(text, persist) {
    clearTimeout(msgTimer);
    picking = false;
    msg.textContent = text;
    if (!persist) msgTimer = setTimeout(() => { msg.textContent = ''; }, 4000);
  }

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

  const loaded = {};
  function loadScript(src) {
    if (!loaded[src]) {
      loaded[src] = new Promise((resolve, reject) => {
        const s = document.createElement('script');
        s.src = src;
        s.onload = resolve;
        s.onerror = () => {
          delete loaded[src];
          reject(new Error('could not load ' + src));
        };
        document.head.appendChild(s);
      });
    }
    return loaded[src];
  }

  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
    } catch (err) {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      ta.remove();
      if (!ok) throw new Error('the browser blocked clipboard access');
    }
  }

  // ---------- language ----------

  const activeResume = () => document.querySelector(`.resume[lang="${t().htmlLang}"]`);

  function resumeTitle() {
    const resume = activeResume();
    return `${resume.querySelector('h1').textContent.trim()} | ${resume.querySelector('h2').textContent.trim()}`;
  }

  function applyLang() {
    const root = document.documentElement;
    root.lang = t().htmlLang;
    if (lang === 'en') root.setAttribute('data-lang', 'en');
    else root.removeAttribute('data-lang');
    document.querySelectorAll('[data-i18n]').forEach((node) => {
      node.textContent = t()[node.dataset.i18n];
    });
    document.querySelector('.key-bar').setAttribute('aria-label', t().bar);
    document.title = currentPost ? `${currentPost.title} | Tony Pai` : resumeTitle();
    localizeView();
  }

  function toggleLang() {
    lang = lang === 'en' ? 'zh-TW' : 'en';
    try {
      localStorage.setItem('lang', lang);
    } catch (err) {
      // Private mode or blocked storage: the toggle still works for this visit.
    }
    applyLang();
    say(t().switched);
  }

  // ---------- resume DOM -> block model ----------
  // The rendered resume is the single source for Markdown, .docx and .pdf.

  function collect(node, fmt, lines) {
    node.childNodes.forEach((child) => {
      if (child.nodeType === Node.TEXT_NODE) {
        lines[lines.length - 1].push({ ...fmt, text: child.nodeValue });
      } else if (child.nodeName === 'BR') {
        lines.push([]);
      } else if (child.nodeType === Node.ELEMENT_NODE) {
        const f = { ...fmt };
        if (child.nodeName === 'B' || child.nodeName === 'STRONG') f.b = true;
        if (child.nodeName === 'EM' || child.nodeName === 'I') f.i = true;
        if (child.nodeName === 'A') f.href = child.href;
        collect(child, f, lines);
      }
    });
  }

  function linesOf(node) {
    const lines = [[]];
    collect(node, {}, lines);
    return lines
      .map((runs) => {
        runs = runs.map((r) => ({ ...r, text: r.text.replace(/\s+/g, ' ') }));
        if (runs.length) {
          runs[0].text = runs[0].text.trimStart();
          runs[runs.length - 1].text = runs[runs.length - 1].text.trimEnd();
        }
        return runs.filter((r) => r.text);
      })
      .filter((runs) => runs.length);
  }

  const textOf = (runs) => runs.map((r) => r.text).join('');

  function classify(runs, index) {
    if (index === 0 && runs.some((r) => r.b)) return { kind: 'title', runs };
    if (textOf(runs).startsWith('・')) {
      const rest = runs.map((r) => ({ ...r }));
      rest[0].text = rest[0].text.replace(/^・\s*/, '');
      return { kind: 'bullet', runs: rest.filter((r) => r.text) };
    }
    if (runs.every((r) => r.b)) return { kind: 'label', runs };
    return { kind: 'text', runs };
  }

  function resumeBlocks() {
    const blocks = [];
    for (const node of activeResume().children) {
      switch (node.nodeName) {
        case 'H1': blocks.push({ type: 'name', text: node.textContent.trim() }); break;
        case 'H2': blocks.push({ type: 'role', text: node.textContent.trim() }); break;
        case 'H3': blocks.push({ type: 'heading', text: node.textContent.trim() }); break;
        case 'BLOCKQUOTE': blocks.push({ type: 'contact', lines: linesOf(node) }); break;
        case 'P': blocks.push({ type: 'entry', lines: linesOf(node).map(classify) }); break;
        case 'UL':
          node.querySelectorAll(':scope > li').forEach((li) => {
            blocks.push({ type: 'item', lines: linesOf(li) });
          });
          break;
      }
    }
    return blocks;
  }

  // ---------- Markdown ----------

  function mdRuns(runs) {
    return runs.map((r) => {
      const [, lead, core, trail] = r.text.match(/^(\s*)(.*?)(\s*)$/);
      if (!core) return r.text;
      let out = r.href ? `[${core}](${r.href})` : core;
      if (r.i) out = `*${out}*`;
      else if (r.b) out = `**${out}**`;
      return lead + out + trail;
    }).join('');
  }

  function resumeMarkdown() {
    const out = [];
    let lastType = null;
    for (const block of resumeBlocks()) {
      switch (block.type) {
        case 'name': out.push('# ' + block.text); break;
        case 'role': out.push('## ' + block.text); break;
        case 'heading': out.push('### ' + block.text); break;
        case 'contact': out.push(block.lines.map(mdRuns).join(' | ')); break;
        case 'entry': {
          let para = [];
          let list = [];
          const flushPara = () => { if (para.length) out.push(para.join('  \n')); para = []; };
          const flushList = () => { if (list.length) out.push(list.join('\n')); list = []; };
          for (const line of block.lines) {
            if (line.kind === 'bullet') {
              flushPara();
              list.push('- ' + mdRuns(line.runs));
            } else {
              flushList();
              para.push(mdRuns(line.runs));
            }
          }
          flushPara();
          flushList();
          break;
        }
        case 'item': {
          const item = '- ' + block.lines.map(mdRuns).join('  \n  ');
          if (lastType === 'item') out[out.length - 1] += '\n' + item;
          else out.push(item);
          break;
        }
      }
      lastType = block.type;
    }
    return out.join('\n\n') + '\n';
  }

  // ---------- .docx ----------

  async function resumeDocx() {
    await loadScript(LIBS.docx);
    const D = window.docx;

    const runs = (list, bold) => list.map((r) => {
      if (r.href) {
        return new D.ExternalHyperlink({
          link: r.href,
          children: [new D.TextRun({ text: r.text, style: 'Hyperlink', bold: bold || r.b })],
        });
      }
      return new D.TextRun({ text: r.text, bold: bold || r.b, italics: r.i });
    });

    const children = [];
    for (const block of resumeBlocks()) {
      switch (block.type) {
        case 'name':
          children.push(new D.Paragraph({ heading: D.HeadingLevel.TITLE, children: [new D.TextRun(block.text)] }));
          break;
        case 'role':
          children.push(new D.Paragraph({
            spacing: { after: 120 },
            children: [new D.TextRun({ text: block.text, size: 28, color: '444444' })],
          }));
          break;
        case 'contact': {
          const parts = [];
          block.lines.forEach((line, i) => {
            if (i) parts.push(new D.TextRun({ text: '  |  ', color: '888888' }));
            parts.push(...runs(line));
          });
          children.push(new D.Paragraph({ spacing: { after: 240 }, children: parts }));
          break;
        }
        case 'heading':
          children.push(new D.Paragraph({
            heading: D.HeadingLevel.HEADING_1,
            spacing: { before: 360, after: 120 },
            children: [new D.TextRun(block.text)],
          }));
          break;
        case 'entry':
          block.lines.forEach((line, i) => {
            const last = i === block.lines.length - 1;
            const spacing = { after: last ? 200 : 40 };
            if (line.kind === 'title') {
              const name = line.runs.filter((r) => !r.i);
              const date = textOf(line.runs.filter((r) => r.i)).trim();
              children.push(new D.Paragraph({
                spacing: { before: 120, after: 40 },
                keepNext: true,
                tabStops: [{ type: D.TabStopType.RIGHT, position: D.TabStopPosition.MAX }],
                children: [
                  ...runs(name.map((r) => ({ ...r, text: r.text.trimEnd() })), true),
                  ...(date ? [new D.TextRun({ children: [new D.Tab(), date], color: '555555' })] : []),
                ],
              }));
            } else if (line.kind === 'bullet') {
              children.push(new D.Paragraph({ bullet: { level: 0 }, spacing, children: runs(line.runs) }));
            } else if (line.kind === 'label') {
              children.push(new D.Paragraph({ spacing: { before: 80, after: 40 }, keepNext: true, children: runs(line.runs, true) }));
            } else {
              children.push(new D.Paragraph({ spacing, children: runs(line.runs) }));
            }
          });
          break;
        case 'item':
          block.lines.forEach((line, i) => {
            children.push(new D.Paragraph({
              spacing: { after: i === block.lines.length - 1 ? 160 : 20 },
              keepNext: i < block.lines.length - 1,
              children: runs(line, i === 0),
            }));
          });
          break;
      }
    }

    const doc = new D.Document({
      creator: 'Tony Pai',
      title: resumeTitle(),
      styles: {
        default: {
          document: {
            run: { font: { ascii: 'Calibri', hAnsi: 'Calibri', cs: 'Calibri', eastAsia: 'Microsoft JhengHei' }, size: 21 },
          },
        },
      },
      sections: [{
        properties: { page: { margin: { top: 720, bottom: 720, left: 900, right: 900 } } },
        children,
      }],
    });
    return D.Packer.toBlob(doc);
  }

  // ---------- .pdf ----------
  // Drawn in the page like the .docx so every link becomes a real link annotation;
  // browsers' print-to-PDF can drop them. Noto Sans TC is ~7 MB, so fonts load only
  // when asked for, and zh-TW bold is regular filled and stroked to skip a second one.

  const fetched = {};
  function fetchBytes(url) {
    if (!fetched[url]) {
      fetched[url] = fetch(url)
        .then((res) => {
          if (!res.ok) throw new Error(`could not load ${url.split('/').pop()} (${res.status})`);
          return res.arrayBuffer();
        })
        .catch((err) => {
          delete fetched[url];
          throw err;
        });
    }
    return fetched[url];
  }

  async function resumePdf() {
    // Read the page before awaiting, so pressing T mid-build can't mix languages.
    const blocks = resumeBlocks();
    const title = resumeTitle();
    const fonts = PDF_FONTS[lang];
    const htmlLang = t().htmlLang;
    const [regularBytes, boldBytes] = await Promise.all([
      fetchBytes(fonts.regular),
      fonts.bold ? fetchBytes(fonts.bold) : null,
      loadScript(LIBS.pdflib),
      loadScript(LIBS.fontkit),
    ]);
    const P = window.PDFLib;

    const pdf = await P.PDFDocument.create();
    pdf.registerFontkit(window.fontkit);
    pdf.setTitle(title);
    pdf.setAuthor('Tony Pai');
    pdf.setLanguage(htmlLang);
    const regular = await pdf.embedFont(regularBytes, { subset: fonts.subset });
    const bold = boldBytes ? await pdf.embedFont(boldBytes, { subset: fonts.subset }) : regular;
    const fauxBold = !boldBytes;

    // A4 in points, with the .docx margins.
    const [PW, PH] = [595.28, 841.89];
    const MX = 45;
    const MY = 36;
    const BODY = 10;
    const LEAD = 1.45;
    const TEXT = P.rgb(0.13, 0.13, 0.13);
    const MUTED = P.rgb(0.33, 0.33, 0.33);
    const RULE = P.rgb(0.6, 0.6, 0.6);
    const LINK = P.rgb(0.06, 0.3, 0.6);

    // Breaks between CJK characters and at spaces; no line starts with closing punctuation.
    const C = '\\u2e80-\\u9fff\\uf900-\\ufaff\\uff00-\\uffef\\u3000-\\u303f';
    const TOKEN = new RegExp(`[${C}]|[^\\s${C}]+|\\s+`, 'g');
    const NO_START = /^[，。、；：！？）」』》,.;:!?)]/;

    let page;
    let y;
    const newPage = () => {
      page = pdf.addPage([PW, PH]);
      y = MY;
    };
    const room = (h) => {
      if (y + h > PH - MY) newPage();
    };
    newPage();

    const trimEnd = (line) => {
      while (line.length && !line[line.length - 1].text.trim()) line.pop();
    };

    function wrap(runs, size, width) {
      const lines = [[]];
      let x = 0;
      for (const r of runs) {
        const font = r.b ? bold : regular;
        for (const text of r.text.match(TOKEN) || []) {
          const w = font.widthOfTextAtSize(text, size);
          let line = lines[lines.length - 1];
          if (!text.trim() && !line.length) continue;
          if (x + w > width && line.length && text.trim() && !NO_START.test(text)) {
            trimEnd(line);
            line = [];
            lines.push(line);
            x = 0;
          }
          line.push({ r, font, text, w });
          x += w;
        }
      }
      lines.forEach(trimEnd);
      return lines.filter((line) => line.length);
    }

    const lineWidth = (line) => line.reduce((sum, p) => sum + p.w, 0);

    function addLink(href, x1, x2, base, size) {
      page.drawLine({ start: { x: x1, y: base - 1.5 }, end: { x: x2, y: base - 1.5 }, thickness: 0.5, color: LINK });
      const annot = pdf.context.obj({
        Type: 'Annot',
        Subtype: 'Link',
        Rect: [x1, base - size * 0.3, x2, base + size * 0.9],
        Border: [0, 0, 0],
        A: { Type: 'Action', S: 'URI', URI: P.PDFString.of(href) },
      });
      page.node.addAnnot(pdf.context.register(annot));
    }

    function drawLine(line, x, size, color) {
      const base = PH - y - size;
      let span = null;
      const flush = () => {
        if (span) addLink(span.href, span.x1, span.x2, base, size);
        span = null;
      };
      for (const p of line) {
        const c = p.r.href ? LINK : p.r.color || color;
        const faux = fauxBold && p.r.b;
        if (faux) {
          page.pushOperators(
            P.setTextRenderingMode(P.TextRenderingMode.FillAndOutline),
            P.setLineWidth(size / 30),
            P.setStrokingColor(c),
          );
        }
        page.drawText(p.text, { x, y: base, size, font: p.font, color: c });
        if (faux) page.pushOperators(P.setTextRenderingMode(P.TextRenderingMode.Fill));
        if (span && span.href !== p.r.href) flush();
        if (p.r.href) {
          if (!span) span = { href: p.r.href, x1: x };
          span.x2 = x + p.w;
        }
        x += p.w;
      }
      flush();
      return base;
    }

    // One wrapped paragraph; `keep` reserves room for what must follow on the same page.
    function para(runs, opts = {}) {
      const { size = BODY, indent = 0, color = TEXT, before = 0, after = 0, keep = 0, center, marker, right } = opts;
      const x0 = MX + indent;
      const rightW = right ? regular.widthOfTextAtSize(right, size) + 12 : 0;
      const lines = wrap(runs, size, PW - MX - x0 - rightW);
      const lh = size * LEAD;
      if (y > MY) y += before;
      room(lh + keep);
      lines.forEach((line, i) => {
        room(lh);
        const x = center ? (PW - lineWidth(line)) / 2 : x0;
        const base = drawLine(line, x, size, color);
        if (i === 0 && marker) page.drawText(marker, { x: MX + 2, y: base, size, font: regular, color });
        if (i === 0 && right) {
          page.drawText(right, { x: PW - MX - rightW + 12, y: base, size, font: regular, color: MUTED });
        }
        y += lh;
      });
      y += after;
    }

    for (const block of blocks) {
      switch (block.type) {
        case 'name':
          para([{ text: block.text, b: true }], { size: 24, center: true, after: 2 });
          break;
        case 'role':
          para([{ text: block.text }], { size: 13, color: MUTED, center: true, after: 4 });
          break;
        case 'contact': {
          const runs = [];
          block.lines.forEach((line, i) => {
            if (i) runs.push({ text: '  |  ', color: RULE });
            runs.push(...line);
          });
          para(runs, { center: true, after: 6 });
          break;
        }
        case 'heading': {
          para([{ text: block.text, b: true }], { size: 12, before: 14, keep: BODY * LEAD * 2 });
          const ruleY = PH - y + 2;
          page.drawLine({ start: { x: MX, y: ruleY }, end: { x: PW - MX, y: ruleY }, thickness: 0.6, color: RULE });
          y += 6;
          break;
        }
        case 'entry':
          block.lines.forEach((line, i) => {
            const after = i === block.lines.length - 1 ? 8 : 1;
            if (line.kind === 'title') {
              const name = line.runs.filter((r) => !r.i).map((r) => ({ ...r, b: true }));
              const date = textOf(line.runs.filter((r) => r.i)).trim();
              para(name, { before: 4, after: 1, keep: BODY * LEAD, right: date });
            } else if (line.kind === 'bullet') {
              para(line.runs, { indent: 12, marker: '•', after });
            } else if (line.kind === 'label') {
              para(line.runs.map((r) => ({ ...r, b: true })), { before: 3, after: 1, keep: BODY * LEAD });
            } else {
              para(line.runs, { after });
            }
          });
          break;
        case 'item':
          block.lines.forEach((line, i) => {
            const last = i === block.lines.length - 1;
            const runs = i === 0 ? line.map((r) => ({ ...r, b: true })) : line;
            para(runs, { after: last ? 6 : 1, keep: last ? 0 : BODY * LEAD });
          });
          break;
      }
    }

    return new Blob([await pdf.save()], { type: 'application/pdf' });
  }

  async function download(ext, build) {
    const name = `${FILE_NAME[lang]}.${ext}`;
    say(t().building(name), true);
    try {
      const blob = await build();
      const url = URL.createObjectURL(blob);
      const a = el('a');
      a.href = url;
      a.download = name;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      say(t().downloaded(name));
    } catch (err) {
      say(t().buildFailed(name, err.message));
    }
  }

  function askFormat() {
    say('', true);
    picking = true;
    const choice = (key, label) => {
      const button = el('button');
      button.type = 'button';
      button.dataset.key = key;
      button.append(el('kbd', null, key), ' ' + label);
      return button;
    };
    msg.replaceChildren(choice('1', '.docx'), ' ', choice('2', '.pdf'));
  }

  // ---------- blog ----------

  let postsPromise = null;
  function fetchPosts() {
    if (!postsPromise) {
      postsPromise = loadPosts().catch((err) => {
        postsPromise = null;
        throw err;
      });
    }
    return postsPromise;
  }

  // GitHub Pages can't list a directory, so the build writes posts/index.json (posts-index.js).
  // .nojekyll stops Pages turning posts with front matter into .html, which 404s the .md.
  async function listPostFiles() {
    const res = await fetch('posts/index.json');
    if (!res.ok) throw new Error(`posts/index.json returned ${res.status}`);
    return (await res.json()).map((name) => ({ name, url: 'posts/' + encodeURIComponent(name) }));
  }

  async function loadPosts() {
    const files = (await listPostFiles())
      .filter((f) => /\.md$/i.test(f.name) && !BLOG_EXCLUDE.includes(f.name));
    const posts = await Promise.all(files.map(async (f) => {
      const res = await fetch(f.url);
      if (!res.ok) throw new Error(`${f.name} returned ${res.status}`);
      return parsePost(f.name, await res.text());
    }));
    return posts.sort((a, b) => b.date.localeCompare(a.date));
  }

  function parsePost(name, text) {
    let body = text.replace(/\r\n/g, '\n');
    let date = '';
    const front = body.match(/^---\n([\s\S]*?)\n---\n?/);
    if (front) {
      body = body.slice(front[0].length);
      const d = front[1].match(/^publishedDate:\s*["']?([^"'\n]+)/m);
      if (d) date = d[1].trim();
    }
    const slug = name.replace(/\.md$/i, '');
    const heading = body.match(/^#\s+(.+)$/m);
    return {
      slug,
      date,
      title: heading ? heading[1].trim() : slug.replace(/-/g, ' '),
      body: body.trim() + '\n',
    };
  }

  function renderList(posts) {
    const list = el('ol', 'dir');
    posts.forEach((post, i) => {
      const a = el('a');
      a.href = '#blog/' + encodeURIComponent(post.slug);
      a.append(el('span', 'n', i < 9 ? `${i + 1}.` : ''), el('span', 't', post.title), el('span', 'd', post.date));
      const li = el('li');
      li.append(a);
      list.append(li);
    });
    const keys = posts.length > 1 ? `1-${Math.min(9, posts.length)}` : '1';
    const hint = el('p', 'dim');
    localizeView = () => { hint.textContent = t().listHint(posts.length, keys); };
    localizeView();
    blogView.replaceChildren(list, hint);
  }

  function renderPost(post) {
    const article = el('article', 'post');
    article.innerHTML = window.DOMPurify.sanitize(window.marked.parse(post.body));
    article.querySelectorAll('img').forEach((img) => {
      img.loading = 'lazy';
    });
    article.querySelectorAll('a[href^="http"]').forEach((a) => {
      a.target = '_blank';
      a.rel = 'noopener';
    });
    const hint = el('p', 'dim');
    localizeView = () => { hint.textContent = t().postHint; };
    localizeView();
    blogView.replaceChildren(article, hint);
    currentPost = post;
    document.title = `${post.title} | Tony Pai`;
  }

  // ---------- works: a TREE of links, each with a screenshot ----------

  function renderWorks() {
    const tree = el('ul', 'tree');
    WORKS.forEach((work) => {
      const title = el('a', 'title');
      title.href = work.url;
      title.target = '_blank';
      title.rel = 'noopener';
      const host = work.url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');
      title.append(el('span', 't', work.title[lang]), el('span', 'host', host));

      // The title link is the one to tab to; the screenshot is a bigger click target.
      const shotLink = el('a', 'shot');
      shotLink.href = work.url;
      shotLink.target = '_blank';
      shotLink.rel = 'noopener';
      shotLink.tabIndex = -1;
      shotLink.setAttribute('aria-hidden', 'true');
      const img = el('img');
      img.src = `images/works/${work.slug}.jpg`;
      img.alt = '';
      img.width = 640;
      img.height = 400;
      img.loading = 'lazy';
      shotLink.append(img);

      const body = el('div', 'body');
      body.append(shotLink, el('p', null, work.desc[lang]));
      const li = el('li', 'work');
      li.append(title, body);
      tree.append(li);
    });
    worksView.replaceChildren(tree, el('p', 'dim', t().worksHint(WORKS.length)));
  }

  // ---------- played: records.csv as a table to filter and sort ----------

  // Kept across visits, so E brings back the last filters and sort.
  const played = { q: '', platform: '', genre: '', done: '', sort: 'id', desc: false };
  // Table columns; csv is the field's position in records.csv, shown in the SORT command.
  const PLAYED_COLUMNS = [
    { key: 'id', csv: 1 },
    { key: 'title', csv: 2 },
    { key: 'company', csv: 3 },
    { key: 'platform', csv: 6 },
    { key: 'done', csv: 5 },
  ];
  const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' });
  const PLAYED_ORDER = {
    id: (a, b) => a.id - b.id,
    title: (a, b) => collator.compare(a.title, b.title),
    company: (a, b) => collator.compare(a.company, b.company),
    platform: (a, b) => collator.compare(a.platform, b.platform),
    done: (a, b) => b.done - a.done,
  };

  let gamesPromise = null;
  function fetchGames() {
    if (!gamesPromise) {
      gamesPromise = loadGames().catch((err) => {
        gamesPromise = null;
        throw err;
      });
    }
    return gamesPromise;
  }

  // RFC 4180: quoted fields may hold commas, "" and line breaks.
  function parseCsv(text) {
    const rows = [];
    let row = [];
    let field = '';
    let quoted = false;
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (quoted) {
        if (c !== '"') field += c;
        else if (text[i + 1] === '"') field += text[++i];
        else quoted = false;
      } else if (c === '"') {
        quoted = true;
      } else if (c === ',') {
        row.push(field);
        field = '';
      } else if (c === '\n' || c === '\r') {
        if (c === '\r' && text[i + 1] === '\n') i++;
        row.push(field);
        rows.push(row);
        row = [];
        field = '';
      } else {
        field += c;
      }
    }
    if (field || row.length) rows.push([...row, field]);
    return rows.filter((r) => r.some((f) => f.trim()));
  }

  async function loadGames() {
    const res = await fetch('records.csv');
    if (!res.ok) throw new Error(`records.csv returned ${res.status}`);
    const [head, ...rows] = parseCsv(await res.text());
    const col = (row, name) => (row[head.indexOf(name)] || '').trim();
    return rows.map((row) => ({
      id: Number(col(row, 'id')),
      title: col(row, 'title'),
      company: col(row, 'company'),
      genres: col(row, 'genres').split(';').map((g) => g.trim()).filter(Boolean),
      done: col(row, 'done').toLowerCase() === 'true',
      platform: col(row, 'platform'),
    }));
  }

  // Values with how many games have them, most common first.
  function tally(values) {
    const counts = new Map();
    values.forEach((v) => counts.set(v, (counts.get(v) || 0) + 1));
    return [...counts].sort((a, b) => b[1] - a[1] || collator.compare(a[0], b[0]));
  }

  // The view's command line spells out the filters and sort as a DOS pipeline.
  function playedCommand() {
    const finds = [played.q.trim(), played.platform, played.genre];
    if (played.done) finds.push(`,${played.done},`);
    let cmd = 'C:\\> TYPE RECORDS.CSV';
    finds.filter(Boolean).forEach((f) => { cmd += ` | FIND /I "${f}"`; });
    if (played.sort !== 'id' || played.desc) {
      const { csv } = PLAYED_COLUMNS.find((c) => c.key === played.sort);
      cmd += ` | SORT /+${csv}${played.desc ? ' /R' : ''}`;
    }
    return cmd;
  }

  function filteredGames(games) {
    const q = played.q.trim().toLowerCase();
    const dir = played.desc ? -1 : 1;
    return games
      .filter((g) => (!played.platform || g.platform === played.platform)
        && (!played.genre || g.genres.includes(played.genre))
        && (!played.done || String(g.done) === played.done)
        && (!q || [g.title, g.company, ...g.genres].some((s) => s.toLowerCase().includes(q))))
      .sort((a, b) => PLAYED_ORDER[played.sort](a, b) * dir || a.id - b.id);
  }

  function picker(label, value, options, onChange) {
    const select = el('select');
    select.append(new Option(t().all, ''));
    options.forEach(([v, text]) => select.append(new Option(text, v)));
    select.value = value;
    select.addEventListener('change', () => onChange(select.value));
    const field = el('label', 'field pick');
    field.append(el('span', null, label), select);
    return field;
  }

  function renderPlayed(games) {
    const s = t();
    const search = el('input');
    search.type = 'search';
    search.value = played.q;
    search.autocomplete = 'off';
    search.spellcheck = false;
    search.addEventListener('input', () => {
      played.q = search.value;
      update();
    });
    const searchField = el('label', 'field');
    searchField.append(el('span', null, s.search), search);

    const platformPick = picker(s.platform, played.platform,
      tally(games.map((g) => g.platform)).map(([v, n]) => [v, `${v} (${n})`]),
      (v) => { played.platform = v; update(); });
    const genrePick = picker(s.genre, played.genre,
      tally(games.flatMap((g) => g.genres)).map(([v, n]) => [v, `${v} (${n})`]),
      (v) => { played.genre = v; update(); });
    const statusPick = picker(s.status, played.done,
      [['true', s.finished], ['false', s.unfinished]],
      (v) => { played.done = v; update(); });

    const clear = el('button', 'clear', s.clear);
    clear.type = 'button';
    clear.addEventListener('click', () => {
      Object.assign(played, { q: '', platform: '', genre: '', done: '' });
      search.value = '';
      [platformPick, genrePick, statusPick].forEach((f) => { f.querySelector('select').value = ''; });
      update();
    });

    const filters = el('div', 'filters');
    filters.setAttribute('role', 'search');
    filters.append(searchField, platformPick, genrePick, statusPick, clear);

    const headRow = el('tr');
    const heads = PLAYED_COLUMNS.map((column) => {
      const th = el('th', column.key);
      th.scope = 'col';
      const button = el('button');
      button.type = 'button';
      button.addEventListener('click', () => {
        played.desc = played.sort === column.key ? !played.desc : false;
        played.sort = column.key;
        update();
      });
      th.append(button);
      headRow.append(th);
      return { column, th, button };
    });
    const thead = el('thead');
    thead.append(headRow);
    const tbody = el('tbody');
    const table = el('table', 'games');
    table.append(thead, tbody);
    const wrap = el('div', 'table-wrap');
    wrap.append(table);
    const hint = el('p', 'dim');

    // Game and studio names open a Google search in a new tab.
    function googleLink(className, text) {
      const a = el('a', className, text);
      a.href = 'https://www.google.com/search?q=' + encodeURIComponent(text);
      a.target = '_blank';
      a.rel = 'noopener';
      return a;
    }

    function row(g) {
      const title = el('td', 'title');
      title.append(googleLink('name', g.title));
      const company = el('td', 'company');
      company.append(googleLink('studio', g.company));

      const done = el('td', g.done ? 'done yes' : 'done');
      done.append(el('span', null, g.done ? '[x]' : '[ ]'), el('span', 'sr', g.done ? s.yes : s.no));
      done.firstChild.setAttribute('aria-hidden', 'true');

      const tr = el('tr');
      tr.append(el('td', 'id', String(g.id)), title, company, el('td', 'platform', g.platform), done);
      return tr;
    }

    function update() {
      const shown = filteredGames(games);
      heads.forEach(({ column, th, button }) => {
        const on = played.sort === column.key;
        const arrow = on ? (played.desc ? ' ▼' : ' ▲') : '';
        button.textContent = s.col[column.key] + arrow;
        if (on) th.setAttribute('aria-sort', played.desc ? 'descending' : 'ascending');
        else th.removeAttribute('aria-sort');
      });
      if (shown.length) {
        tbody.replaceChildren(...shown.map(row));
      } else {
        const td = el('td', 'empty', s.noGames);
        td.colSpan = PLAYED_COLUMNS.length;
        const tr = el('tr');
        tr.append(td);
        tbody.replaceChildren(tr);
      }
      clear.hidden = !(played.q || played.platform || played.genre || played.done);
      command.textContent = playedCommand();
      hint.textContent = s.gamesHint(shown.length, games.length, shown.filter((g) => g.done).length);
    }

    update();
    playedView.replaceChildren(filters, wrap, hint);
  }

  // ---------- routing: #blog, #blog/<slug>, #works, #played, anything else is the resume ----------

  async function route(moveFocus) {
    const token = ++routeToken;
    const hash = decodeURIComponent(location.hash.slice(1));
    currentPost = null;
    localizeView = () => {};
    document.title = resumeTitle();
    if (picking) say('');

    const view = hash === 'blog' || hash.startsWith('blog/') ? 'blog'
      : hash === 'works' || hash === 'played' ? hash : 'resume';
    document.documentElement.dataset.view = view;
    document.querySelectorAll('[data-key="t"], [data-key="c"], [data-key="d"]').forEach((button) => {
      button.hidden = view !== 'resume';
    });
    resumeView.hidden = view !== 'resume';
    blogView.hidden = view !== 'blog';
    worksView.hidden = view !== 'works';
    playedView.hidden = view !== 'played';

    if (view === 'resume') {
      mode.textContent = '【履歷】';
      command.textContent = 'C:\\> TYPE RESUME.TXT';
      if (moveFocus) settle(resumeView);
      return;
    }

    if (view === 'works') {
      mode.textContent = '【作品】';
      command.textContent = 'C:\\> TREE WORKS';
      renderWorks();
      if (moveFocus) {
        settle(worksView);
        worksView.querySelector('.title').focus({ preventScroll: true });
      }
      return;
    }

    if (view === 'played') {
      mode.textContent = '【玩過】';
      command.textContent = 'C:\\> TYPE RECORDS.CSV';
      playedView.replaceChildren(el('p', null, t().gamesReading));
      if (moveFocus) settle(playedView);
      try {
        const games = await fetchGames();
        if (token !== routeToken) return;
        renderPlayed(games);
      } catch (err) {
        if (token !== routeToken) return;
        playedView.replaceChildren(el('p', null, t().gamesFailed(err.message)), el('p', 'dim', t().gamesRetry));
      }
      return;
    }

    const slug = hash.slice('blog/'.length);
    mode.textContent = '【文章】';
    command.textContent = slug ? `C:\\> TYPE BLOG\\${slug}.md` : 'C:\\> DIR BLOG';
    const loading = el('p');
    localizeView = () => { loading.textContent = t().reading; };
    localizeView();
    blogView.replaceChildren(loading);
    if (moveFocus) settle(blogView);

    try {
      const [posts] = await Promise.all([
        fetchPosts(),
        slug ? Promise.all([loadScript(LIBS.marked), loadScript(LIBS.purify)]) : null,
      ]);
      if (token !== routeToken) return;
      if (!slug) {
        renderList(posts);
        if (moveFocus) blogView.querySelector('.dir a')?.focus({ preventScroll: true });
        return;
      }
      const post = posts.find((p) => p.slug === slug);
      if (post) {
        renderPost(post);
      } else {
        showError(() => t().notFound(slug), () => t().notFoundHint);
      }
    } catch (err) {
      if (token !== routeToken) return;
      showError(() => t().blogFailed(err.message), () => t().retry);
    }
  }

  function showError(message, hint) {
    const line = el('p');
    const help = el('p', 'dim');
    localizeView = () => {
      line.textContent = message();
      help.textContent = hint();
    };
    localizeView();
    blogView.replaceChildren(line, help);
  }

  function settle(view) {
    window.scrollTo(0, 0);
    view.focus({ preventScroll: true });
  }

  function go(hash) {
    const target = hash ? '#' + hash : '';
    if (location.hash === target) {
      route(true);
    } else if (hash) {
      location.hash = hash;
    } else {
      history.pushState(null, '', location.pathname + location.search);
      route(true);
    }
  }

  window.addEventListener('hashchange', () => route(true));
  window.addEventListener('popstate', () => route(true));

  // ---------- actions ----------

  const inBlog = () => !blogView.hidden;
  const inResume = () => !resumeView.hidden;

  async function run(key) {
    switch (key) {
      case 'c':
        if (!inResume()) break;
        try {
          await copyText(resumeMarkdown());
          say(t().copied);
        } catch (err) {
          say(t().copyFailed(err.message));
        }
        break;
      case 'd':
        if (!inResume()) break;
        askFormat();
        break;
      case '1':
        if (picking) await download('docx', resumeDocx);
        break;
      case '2':
        if (picking) await download('pdf', resumePdf);
        break;
      case 't':
        if (!inResume()) break;
        toggleLang();
        break;
      case 'b':
        go('blog');
        break;
      case 'w':
        go('works');
        break;
      case 'e':
        go('played');
        break;
      case 'r':
        go('');
        break;
    }
  }

  document.querySelector('.key-bar').addEventListener('click', (e) => {
    const button = e.target.closest('button[data-key]');
    if (button) run(button.dataset.key);
  });

  document.addEventListener('keydown', (e) => {
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey || e.isComposing) return;
    const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    if (e.target.closest && e.target.closest('input, textarea, select, [contenteditable]')) {
      // In the played filters Esc first empties the search, then leaves the field,
      // so the next Esc goes back.
      if (key === 'Escape') {
        e.preventDefault();
        if (e.target.type === 'search' && e.target.value) {
          e.target.value = '';
          e.target.dispatchEvent(new Event('input'));
        } else {
          e.target.blur();
        }
      }
      return;
    }

    if (picking && (key === '1' || key === '2' || key === 'Escape')) {
      e.preventDefault();
      if (key === 'Escape') say('');
      else run(key);
      return;
    }

    if (['c', 'd', 'b', 'w', 'e', 'r', 't'].includes(key)) {
      e.preventDefault();
      run(key);
      return;
    }

    if (key === 'Escape' && !inResume()) {
      e.preventDefault();
      go(currentPost || location.hash.startsWith('#blog/') ? 'blog' : '');
      return;
    }

    const links = inBlog() ? [...blogView.querySelectorAll('.dir a')]
      : worksView.hidden ? [] : [...worksView.querySelectorAll('.work .title')];
    if (!links.length) return;

    if (/^[1-9]$/.test(key) && inBlog() && links[key - 1]) {
      e.preventDefault();
      links[key - 1].click();
    } else if (key === 'ArrowDown' || key === 'ArrowUp') {
      e.preventDefault();
      const at = links.indexOf(document.activeElement);
      const next = key === 'ArrowDown' ? Math.min(at + 1, links.length - 1) : Math.max(at - 1, 0);
      links[next].focus();
    }
  });

  applyLang();
  route(false);
})();
