/* Threadline v1.0 — an embeddable comment thread. MIT licensed.
 * Frontend only: caller supplies comments, actions live in localStorage.
 */
(function (global) {
  'use strict';

  var SVG_OPEN =
    '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" ' +
    'stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">';

  var ICONS = {
    up:
      SVG_OPEN +
      '<path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3z"/>' +
      '<path d="M7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3"/></svg>',
    reply:
      SVG_OPEN +
      '<polyline points="9 14 4 9 9 4"/>' +
      '<path d="M20 20v-7a4 4 0 0 0-4-4H4"/></svg>',
    more:
      '<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" stroke="none" ' +
      'aria-hidden="true" focusable="false">' +
      '<circle cx="12" cy="5" r="1.7"/><circle cx="12" cy="12" r="1.7"/><circle cx="12" cy="19" r="1.7"/></svg>',
    close:
      SVG_OPEN + '<path d="m6 6 12 12M18 6 6 18"/></svg>',
    sun:
      SVG_OPEN +
      '<circle cx="12" cy="12" r="4"/>' +
      '<path d="M12 2v2M12 20v2M4.93 4.93l1.42 1.42M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.42-1.42M17.66 6.34l1.41-1.41"/></svg>',
    moon:
      SVG_OPEN + '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>'
  };

  var AVATAR_COLORS = [
    '#3f6b56',
    '#5b6b8c',
    '#7a5b6b',
    '#6b6b4f',
    '#4f6f7a',
    '#7a614f',
    '#5d5b7a',
    '#4f7a69'
  ];

  var DEFAULT_STRINGS = {
    title: 'Comments',
    addComment: 'Add a comment…',
    post: 'Post',
    reply: 'Reply',
    cancel: 'Cancel',
    copyLink: 'Copy link',
    report: 'Report',
    delete: 'Delete',
    justNow: 'just now',
    viewReplies: 'View {n} {word}',
    hideReplies: 'Hide replies',
    showMoreReplies: 'Show {n} more {word}',
    moreComments: 'Show {n} more {word}',
    readMore: 'Read more',
    showLess: 'Show less',
    empty: 'No comments yet. Start the conversation.'
  };

  var DEFAULTS = {
    viewer: { id: 'viewer', name: 'You' },
    comments: [],
    persist: false,
    storageKey: 'threadline',
    pageSize: 5,
    maxLength: 1000,
    applyThemeToDocument: false,
    strings: {}
  };

  /* ---------- small helpers ---------- */

  function h(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  function button(cls, text) {
    var b = h('button', cls, text);
    b.type = 'button';
    return b;
  }

  function svg(name) {
    var s = document.createElement('span');
    s.className = 'tl-ic';
    s.innerHTML = ICONS[name];
    return s;
  }

  function clear(node) {
    while (node.firstChild) node.removeChild(node.firstChild);
  }

  function initials(name) {
    var words = String(name || '?').trim().split(/\s+/).slice(0, 2);
    return words
      .map(function (w) {
        return w.charAt(0);
      })
      .join('')
      .toUpperCase();
  }

  function hashColor(name) {
    var sum = 0;
    var str = String(name || '');
    for (var i = 0; i < str.length; i++) sum += str.charCodeAt(i);
    return AVATAR_COLORS[sum % AVATAR_COLORS.length];
  }

  function uid(prefix) {
    return (
      (prefix || 'n') +
      Date.now().toString(36) +
      Math.random().toString(36).slice(2, 6)
    );
  }

  function plural(n, one, many) {
    return n === 1 ? one : many;
  }

  function fmtCount(n) {
    if (n >= 1000) {
      var v = n / 1000;
      return (v >= 10 ? Math.round(v) : Math.round(v * 10) / 10).toString().replace('.0', '') + 'K';
    }
    return String(n);
  }

  function relTime(ts) {
    var then = new Date(ts).getTime();
    if (!isFinite(then)) return '';
    var diff = (Date.now() - then) / 1000;
    if (diff < 45) return DEFAULT_STRINGS.justNow;
    if (diff < 3600) return Math.max(1, Math.floor(diff / 60)) + 'm ago';
    if (diff < 86400) return Math.floor(diff / 3600) + 'h ago';
    if (diff < 604800) return Math.floor(diff / 86400) + 'd ago';
    if (diff < 2629800) return Math.floor(diff / 604800) + 'w ago';
    if (diff < 31557600) return Math.floor(diff / 2629800) + 'mo ago';
    return Math.floor(diff / 31557600) + 'y ago';
  }

  function fullDate(ts) {
    try {
      return new Date(ts).toLocaleString(undefined, {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch (e) {
      return '';
    }
  }

  function richText(text) {
    var frag = document.createDocumentFragment();
    var lines = String(text || '').split('\n');
    lines.forEach(function (line, index) {
      if (index) frag.appendChild(document.createElement('br'));
      var re = /https?:\/\/[^\s<>"')\]]+/g;
      var last = 0;
      var m;
      while ((m = re.exec(line))) {
        if (m.index > last) frag.appendChild(document.createTextNode(line.slice(last, m.index)));
        var a = document.createElement('a');
        a.className = 'tl-link';
        a.href = m[0];
        a.target = '_blank';
        a.rel = 'nofollow noopener ugc';
        a.textContent = m[0];
        frag.appendChild(a);
        last = m.index + m[0].length;
      }
      if (last < line.length) frag.appendChild(document.createTextNode(line.slice(last)));
    });
    return frag;
  }

  function clone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function esc(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function normalize(c) {
    if (!c || typeof c !== 'object') return null;
    c.id = c.id || uid('c');
    c.author = c.author && c.author.name ? c.author : { id: 'anon', name: 'Anonymous' };
    c.text = String(c.text == null ? '' : c.text);
    c.createdAt = c.createdAt || new Date().toISOString();
    c.likes = Number(c.likes) || 0;
    c.liked = !!c.liked;
    c.disliked = !!c.disliked;
    c.edited = !!c.edited;
    c.deleted = !!c.deleted;
    if (!Array.isArray(c.replies)) c.replies = [];
    c.replies = c.replies.map(normalize).filter(Boolean);
    return c;
  }

  function safeGet(key) {
    try {
      return global.localStorage.getItem(key);
    } catch (e) {
      return null;
    }
  }

  function safeSet(key, value) {
    try {
      global.localStorage.setItem(key, value);
    } catch (e) {
      /* storage may be disabled */
    }
  }

  function safeRemove(key) {
    try {
      global.localStorage.removeItem(key);
    } catch (e) {
      /* ignore */
    }
  }

  function copyText(text) {
    function fallback() {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.top = '-1000px';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand('copy');
      } catch (e) {
        /* ignore */
      }
      document.body.removeChild(ta);
    }
    if (global.navigator && navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).catch(fallback);
    } else {
      fallback();
    }
  }

  function trapFocus(event, dialog) {
    if (event.key !== 'Tab') return;
    var nodes = dialog.querySelectorAll(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    var focusable = [];
    for (var i = 0; i < nodes.length; i++) {
      if (nodes[i].offsetParent !== null && !nodes[i].disabled) focusable.push(nodes[i]);
    }
    if (!focusable.length) return;
    var first = focusable[0];
    var last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  /* ---------- component ---------- */

  function Threadline(root, options) {
    if (!root) throw new Error('Threadline: a root element is required.');

    this.root = root;
    this.opts = {};
    for (var k in DEFAULTS) {
      if (Object.prototype.hasOwnProperty.call(DEFAULTS, k)) this.opts[k] = DEFAULTS[k];
    }
    if (options) {
      for (var j in options) {
        if (Object.prototype.hasOwnProperty.call(options, j)) this.opts[j] = options[j];
      }
    }
    this.opts.strings = {};
    for (var s in DEFAULT_STRINGS) {
      if (Object.prototype.hasOwnProperty.call(DEFAULT_STRINGS, s)) this.opts.strings[s] = DEFAULT_STRINGS[s];
    }
    if (options && options.strings) {
      for (var t in options.strings) {
        if (Object.prototype.hasOwnProperty.call(options.strings, t)) this.opts.strings[t] = options.strings[t];
      }
    }

    this.viewer = this.opts.viewer || DEFAULTS.viewer;
    this.storageKey = this.opts.storageKey || 'threadline';
    this.themeKey = this.storageKey + '.theme';
    this.seed = this.opts.comments || [];

    this.state = {
      comments: [],
      sort: 'top',
      page: 1,
      expanded: {},
      expandedText: {},
      shown: {},
      hidden: {},
      theme: 'auto'
    };
    this.openReply = null;
    this.menuTrigger = null;
    this.dialogEl = null;

    this.load();
    this.buildShell();
    this.applyTheme();
    this.render();
    this.handleHash();
    this.bind();

    var self = this;
    this.timer = global.setInterval(function () {
      self.tick();
    }, 60000);
  }

  Threadline.prototype.load = function () {
    var stored = null;
    if (this.opts.persist) {
      var raw = safeGet(this.storageKey);
      if (raw) {
        try {
          var parsed = JSON.parse(raw);
          if (parsed && parsed.v === 1 && Array.isArray(parsed.comments)) stored = parsed;
        } catch (e) {
          stored = null;
        }
      }
      var theme = safeGet(this.themeKey);
      if (theme === 'light' || theme === 'dark' || theme === 'auto') this.state.theme = theme;
    }

    if (stored) {
      this.state.comments = stored.comments.map(normalize).filter(Boolean);
      this.state.sort = stored.sort === 'newest' ? 'newest' : 'top';
    } else {
      this.state.comments = clone(this.seed).map(normalize).filter(Boolean);
    }
  };

  Threadline.prototype.save = function () {
    if (!this.opts.persist) return;
    safeSet(
      this.storageKey,
      JSON.stringify({ v: 1, comments: this.state.comments, sort: this.state.sort })
    );
  };

  Threadline.prototype.buildShell = function () {
    var self = this;
    this.root.classList.add('tl-root');
    this.root.innerHTML =
      '<div class="tl-panel">' +
      '  <div class="tl-head">' +
      '    <h2 class="tl-title">' + esc(this.opts.strings.title) + ' <span class="tl-count" data-ref="count"></span></h2>' +
      '    <div class="tl-head-tools">' +
      '      <label class="tl-sort-wrap"><span class="tl-sr">Sort comments</span>' +
      '        <select class="tl-sort" data-ref="sort">' +
      '          <option value="top">Top</option>' +
      '          <option value="newest">Newest</option>' +
      '        </select></label>' +
      '      <button class="tl-theme" type="button" data-act="theme" data-ref="themeBtn"></button>' +
      '    </div>' +
      '  </div>' +
      '  <div class="tl-composer">' +
      '    <span class="tl-avatar" data-ref="myAvatar" aria-hidden="true"></span>' +
      '    <div class="tl-compose">' +
      '      <textarea class="tl-input" rows="1" data-ref="composer" aria-label="' +
      esc(this.opts.strings.addComment) +
      '" placeholder="' + esc(this.opts.strings.addComment) + '"></textarea>' +
      '      <div class="tl-compose-foot">' +
      '        <span class="tl-counter" data-ref="counter" hidden></span>' +
      '        <button class="tl-btn tl-primary" type="button" data-act="post" data-ref="post" disabled>' +
      this.opts.strings.post + '</button>' +
      '      </div>' +
      '    </div>' +
      '  </div>' +
      '  <ul class="tl-list" data-ref="list"></ul>' +
      '  <div class="tl-empty" data-ref="empty" hidden></div>' +
      '  <div class="tl-foot" data-ref="foot">' +
      '    <button class="tl-more" type="button" data-act="more-comments" data-ref="more"></button>' +
      '  </div>' +
      '</div>' +
      '<div class="tl-menu" role="menu" data-ref="menu" hidden></div>' +
      '<div class="tl-toast" role="status" aria-live="polite" data-ref="toast"></div>';

    this.refs = {};
    var nodes = this.root.querySelectorAll('[data-ref]');
    for (var i = 0; i < nodes.length; i++) this.refs[nodes[i].getAttribute('data-ref')] = nodes[i];

    this.refs.composer.maxLength = this.opts.maxLength;
    this.refs.sort.value = this.state.sort;
    this.refs.empty.textContent = this.opts.strings.empty;
    this.refs.myAvatar.textContent = initials(this.viewer.name);
    this.refs.myAvatar.style.setProperty('--av', hashColor(this.viewer.name));
  };

  Threadline.prototype.applyTheme = function () {
    var pref = this.state.theme;
    var dark =
      pref === 'dark' ||
      (pref === 'auto' &&
        global.matchMedia &&
        global.matchMedia('(prefers-color-scheme: dark)').matches);
    var resolved = dark ? 'dark' : 'light';

    this.root.setAttribute('data-theme', resolved);
    if (this.opts.applyThemeToDocument) document.documentElement.setAttribute('data-tl-theme', resolved);

    clear(this.refs.themeBtn);
    this.refs.themeBtn.appendChild(svg(dark ? 'sun' : 'moon'));
    this.refs.themeBtn.setAttribute(
      'aria-label',
      dark ? 'Switch to light theme' : 'Switch to dark theme'
    );

    try {
      this.root.dispatchEvent(
        new CustomEvent('threadline:theme', { detail: { theme: resolved }, bubbles: true })
      );
    } catch (e) {
      /* older browsers */
    }
  };

  Threadline.prototype.toggleTheme = function () {
    var next = this.root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    this.state.theme = next;
    if (this.opts.persist) safeSet(this.themeKey, next);
    this.applyTheme();
  };

  /* ---------- data ---------- */

  Threadline.prototype.findComment = function (id) {
    for (var i = 0; i < this.state.comments.length; i++) {
      var top = this.state.comments[i];
      if (top.id === id) return { c: top, parent: null };
      for (var r = 0; r < top.replies.length; r++) {
        if (top.replies[r].id === id) return { c: top.replies[r], parent: top };
      }
    }
    return null;
  };

  Threadline.prototype.sorted = function () {
    var list = this.state.comments.slice();
    if (this.state.sort === 'top') {
      list.sort(function (a, b) {
        return b.likes - a.likes || new Date(b.createdAt) - new Date(a.createdAt);
      });
    } else {
      list.sort(function (a, b) {
        return new Date(b.createdAt) - new Date(a.createdAt);
      });
    }
    return list;
  };

  Threadline.prototype.updateCount = function () {
    var total = 0;
    this.state.comments.forEach(function (c) {
      if (!c.deleted) total++;
      c.replies.forEach(function (r) {
        if (!r.deleted) total++;
      });
    });
    this.refs.count.textContent = total ? fmtCount(total) : '0';
  };

  /* ---------- rendering ---------- */

  Threadline.prototype.render = function () {
    var self = this;
    this.closeMenu(false);
    clear(this.refs.list);

    var all = this.sorted();
    var pageSize = Math.max(1, this.opts.pageSize);
    var visible = all.slice(0, this.state.page * pageSize);
    visible.forEach(function (c) {
      self.refs.list.appendChild(self.itemNode(c, true));
    });

    var remaining = all.length - visible.length;
    this.refs.foot.hidden = remaining <= 0;
    if (remaining > 0) {
      var n = Math.min(remaining, pageSize);
      this.refs.more.textContent = this.opts.strings.moreComments
        .replace('{n}', n)
        .replace('{word}', plural(n, 'comment', 'comments'));
    }

    this.refs.empty.hidden = all.length > 0;
    this.updateCount();
    this.scheduleClamp();
  };

  /* ---------- long-comment clamp ---------- */

  Threadline.prototype.scheduleClamp = function () {
    this.applyClamps(this.root);
    this.syncTrunks();
  };

  /* The thread line has to stop at the last reply's branch, and that corner
     sits at a height only layout knows. Measure it instead of guessing. */
  Threadline.prototype.syncTrunks = function () {
    var items = this.root.querySelectorAll('.tl-item.tl-threaded.is-open');
    for (var i = 0; i < items.length; i++) {
      var li = items[i];
      var replies = li.querySelector(':scope > .tl-body > .tl-replies');
      var list = replies ? replies.querySelectorAll(':scope > .tl-item') : [];
      if (!list.length) continue;
      var last = list[list.length - 1];
      var hook = global.getComputedStyle(last, '::before');
      var corner =
        last.getBoundingClientRect().top +
        (parseFloat(hook.top) || 0) +
        (parseFloat(hook.height) || 0);
      var end = li.getBoundingClientRect().bottom - corner;
      li.style.setProperty('--tl-trunk-end', Math.max(0, Math.round(end * 10) / 10) + 'px');
    }
  };

  Threadline.prototype.applyClamps = function (scope) {
    scope = scope || this.root;
    var items = scope.querySelectorAll('.tl-item[data-cid]');
    for (var i = 0; i < items.length; i++) this.clampItem(items[i]);
    if (scope !== this.root && scope.classList && scope.classList.contains('tl-item')) {
      this.clampItem(scope);
    }
  };

  Threadline.prototype.clampItem = function (li) {
    if (!li.getClientRects().length) return;
    var body = li.querySelector(':scope > .tl-body');
    if (!body) return;
    var text = body.querySelector(':scope > .tl-text');
    if (!text || text.classList.contains('tl-gone')) return;

    var id = li.getAttribute('data-cid');
    var btn = body.querySelector(':scope > .tl-readmore');

    /* measure unclamped */
    text.classList.remove('is-clamped');
    var lineHeight = parseFloat(global.getComputedStyle(text).lineHeight) || 23;
    var overflows = text.scrollHeight > Math.round(lineHeight * 4) + 2;

    if (!overflows) {
      if (btn && btn.parentNode) btn.parentNode.removeChild(btn);
      return;
    }

    if (!btn) {
      btn = button('tl-readmore');
      btn.setAttribute('data-act', 'readmore');
      text.parentNode.insertBefore(btn, text.nextSibling);
    }

    var expanded = !!this.state.expandedText[id];
    if (expanded) text.classList.remove('is-clamped');
    else text.classList.add('is-clamped');
    btn.textContent = expanded ? this.opts.strings.showLess : this.opts.strings.readMore;
    btn.setAttribute('aria-expanded', expanded ? 'true' : 'false');
  };

  Threadline.prototype.avatarNode = function (author, small) {
    var a = h('span', 'tl-avatar' + (small ? ' tl-avatar-sm' : ''), initials(author.name));
    a.style.setProperty('--av', author.color || hashColor(author.name));
    a.setAttribute('aria-hidden', 'true');
    return a;
  };

  Threadline.prototype.itemNode = function (c, top) {
    var li = h('li', 'tl-item');
    li.id = 'threadline-c-' + c.id;
    li.setAttribute('data-cid', c.id);
    if (this.state.hidden[c.id]) li.hidden = true;

    li.appendChild(this.avatarNode(c.author, !top));

    var body = h('div', 'tl-body');
    var meta = h('div', 'tl-meta');
    meta.appendChild(h('span', 'tl-name', c.author.name));
    var time = document.createElement('time');
    time.className = 'tl-time';
    time.dateTime = c.createdAt;
    time.setAttribute('data-ts', c.createdAt);
    time.textContent = relTime(c.createdAt);
    time.title = fullDate(c.createdAt);
    meta.appendChild(time);
    if (c.edited) meta.appendChild(h('span', 'tl-edited', '· edited'));
    body.appendChild(meta);

    if (c.replyToName && !c.deleted) {
      var to = h('p', 'tl-replying');
      to.appendChild(document.createTextNode('Replying to '));
      to.appendChild(h('b', null, c.replyToName));
      body.appendChild(to);
    }

    if (c.deleted) {
      li.classList.add('is-deleted');
      body.appendChild(h('p', 'tl-text tl-gone', 'Comment deleted'));
    } else {
      var text = h('p', 'tl-text');
      text.appendChild(richText(c.text));
      body.appendChild(text);
      body.appendChild(this.actionsNode(c));
    }

    li.appendChild(body);
    if (top) this.attachReplies(c, li, body);
    return li;
  };

  Threadline.prototype.actionsNode = function (c) {
    var row = h('div', 'tl-actions');

    var up = button('tl-act tl-like');
    up.setAttribute('data-act', 'like');
    up.setAttribute('aria-pressed', c.liked ? 'true' : 'false');
    up.setAttribute('aria-label', c.liked ? 'Remove like' : 'Like');
    up.appendChild(svg('up'));
    var count = h('span', 'tl-likecount', c.likes ? fmtCount(c.likes) : '');
    if (!c.likes) count.hidden = true;
    up.appendChild(count);
    row.appendChild(up);

    var down = button('tl-act tl-down');
    down.setAttribute('data-act', 'dislike');
    down.setAttribute('aria-pressed', c.disliked ? 'true' : 'false');
    down.setAttribute('aria-label', c.disliked ? 'Remove dislike' : 'Dislike');
    down.appendChild(svg('up'));
    row.appendChild(down);

    var reply = button('tl-act');
    reply.setAttribute('data-act', 'reply');
    reply.appendChild(svg('reply'));
    reply.appendChild(document.createTextNode(this.opts.strings.reply));
    row.appendChild(reply);

    row.appendChild(h('span', 'tl-spacer'));

    var more = button('tl-more-btn');
    more.setAttribute('data-act', 'more');
    more.setAttribute('aria-label', 'More actions');
    more.setAttribute('aria-haspopup', 'menu');
    more.appendChild(svg('more'));
    row.appendChild(more);

    return row;
  };

  Threadline.prototype.attachReplies = function (c, li, body) {
    var self = this;
    var count = c.replies.length;
    if (!count) return;

    li.classList.add('tl-threaded');

    var toggle = button('tl-toggle');
    toggle.setAttribute('data-act', 'toggle');
    body.appendChild(toggle);

    var ul = h('ul', 'tl-replies');
    ul.hidden = !this.state.expanded[c.id];
    body.appendChild(ul);
    if (this.state.expanded[c.id]) this.fillReplies(c, ul);

    this.syncToggle(c, li);
  };

  Threadline.prototype.syncToggle = function (c, li) {
    var toggle = li.querySelector(':scope > .tl-body > .tl-toggle');
    if (!toggle) return;
    var open = !!this.state.expanded[c.id];
    var n = c.replies.length;
    li.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    toggle.textContent = open
      ? this.opts.strings.hideReplies
      : this.opts.strings.viewReplies
          .replace('{n}', n)
          .replace('{word}', plural(n, 'reply', 'replies'));
  };

  Threadline.prototype.fillReplies = function (c, ul) {
    var self = this;
    clear(ul);
    var shown = this.state.shown[c.id] || 3;
    var visible = c.replies.slice(0, shown);
    visible.forEach(function (r) {
      ul.appendChild(self.itemNode(r, false));
    });
    var rest = c.replies.length - visible.length;
    if (rest > 0) {
      var li = h('li', 'tl-more-li');
      var btn = button(
        'tl-toggle',
        this.opts.strings.showMoreReplies
          .replace('{n}', rest)
          .replace('{word}', plural(rest, 'reply', 'replies'))
      );
      btn.setAttribute('data-act', 'show-more-replies');
      li.appendChild(btn);
      ul.appendChild(li);
    }
  };

  Threadline.prototype.setThreadOpen = function (c, li) {
    var ul = li.querySelector(':scope > .tl-body > .tl-replies');
    if (!ul) return;
    ul.hidden = !this.state.expanded[c.id];
    if (this.state.expanded[c.id]) this.fillReplies(c, ul);
    this.syncToggle(c, li);
    this.scheduleClamp();
  };

  Threadline.prototype.refreshThread = function (c) {
    var old = document.getElementById('threadline-c-' + c.id);
    if (!old) return;
    old.replaceWith(this.itemNode(c, true));
    this.scheduleClamp();
  };

  Threadline.prototype.updateVotes = function (c) {
    var li = document.getElementById('threadline-c-' + c.id);
    if (!li) return;
    var up = li.querySelector('[data-act="like"]');
    var down = li.querySelector('[data-act="dislike"]');
    if (up) {
      up.setAttribute('aria-pressed', c.liked ? 'true' : 'false');
      up.setAttribute('aria-label', c.liked ? 'Remove like' : 'Like');
      var n = up.querySelector('.tl-likecount');
      n.textContent = c.likes ? fmtCount(c.likes) : '';
      n.hidden = !c.likes;
    }
    if (down) {
      down.setAttribute('aria-pressed', c.disliked ? 'true' : 'false');
      down.setAttribute('aria-label', c.disliked ? 'Remove dislike' : 'Dislike');
    }
  };

  Threadline.prototype.vote = function (c, dir) {
    if (dir === 'up') {
      if (c.liked) {
        c.liked = false;
        c.likes = Math.max(0, c.likes - 1);
      } else {
        c.liked = true;
        c.likes++;
        c.disliked = false;
      }
    } else if (c.disliked) {
      c.disliked = false;
    } else {
      c.disliked = true;
      if (c.liked) {
        c.liked = false;
        c.likes = Math.max(0, c.likes - 1);
      }
    }
    this.updateVotes(c);
    this.save();
  };

  /* ---------- reply composer ---------- */

  Threadline.prototype.buildReplyBox = function (threadId, toName) {
    var wrap = h('div', 'tl-reply-box');
    wrap.setAttribute('data-thread', threadId);

    var chip = h('div', 'tl-reply-chip');
    chip.appendChild(document.createTextNode('Replying to '));
    chip.appendChild(h('b', null, toName || 'this comment'));
    var close = button('tl-action-close');
    close.setAttribute('data-act', 'cancel-reply');
    close.setAttribute('aria-label', 'Cancel reply');
    close.appendChild(svg('close'));
    chip.appendChild(close);
    wrap.appendChild(chip);

    var compose = h('div', 'tl-compose');
    var ta = document.createElement('textarea');
    ta.className = 'tl-input';
    ta.rows = 1;
    ta.maxLength = this.opts.maxLength;
    ta.placeholder = 'Write a reply…';
    ta.setAttribute('aria-label', 'Write a reply to ' + (toName || 'this comment'));
    compose.appendChild(ta);

    var foot = h('div', 'tl-compose-foot');
    var cancel = button('tl-btn tl-ghost', this.opts.strings.cancel);
    cancel.setAttribute('data-act', 'cancel-reply');
    var post = button('tl-btn tl-primary tl-post-reply', this.opts.strings.reply);
    post.setAttribute('data-act', 'post-reply');
    post.disabled = true;
    foot.appendChild(cancel);
    foot.appendChild(post);
    compose.appendChild(foot);
    wrap.appendChild(compose);

    return wrap;
  };

  Threadline.prototype.openReplyComposer = function (threadId, toName, replyToName) {
    this.closeReplyComposer();
    var thread = document.getElementById('threadline-c-' + threadId);
    if (!thread) return;
    var body = thread.querySelector(':scope > .tl-body');
    if (!body) return;

    var box = this.buildReplyBox(threadId, toName);
    body.appendChild(box);
    this.openReply = {
      threadId: threadId,
      toName: toName || null,
      replyToName: replyToName || null,
      box: box
    };
    var ta = box.querySelector('textarea');
    ta.focus();
  };

  Threadline.prototype.closeReplyComposer = function () {
    if (!this.openReply) return;
    if (this.openReply.box && this.openReply.box.parentNode) {
      this.openReply.box.parentNode.removeChild(this.openReply.box);
    }
    this.openReply = null;
  };

  /* ---------- posting / deleting ---------- */

  Threadline.prototype.newComment = function (text) {
    return normalize({
      id: uid('c'),
      author: { id: this.viewer.id, name: this.viewer.name, color: this.viewer.color },
      text: text,
      createdAt: new Date().toISOString(),
      likes: 0,
      liked: false,
      disliked: false,
      replies: [],
      edited: false,
      deleted: false
    });
  };

  Threadline.prototype.postTop = function () {
    var ta = this.refs.composer;
    var text = ta.value.trim();
    if (!text) return;
    if (text.length > this.opts.maxLength) text = text.slice(0, this.opts.maxLength);

    var c = this.newComment(text);
    this.state.comments.push(c);

    ta.value = '';
    ta.style.height = 'auto';
    this.refs.post.disabled = true;
    this.refs.counter.hidden = true;

    var index = this.sorted().findIndex(function (x) {
      return x.id === c.id;
    });
    this.state.page = Math.max(
      this.state.page,
      Math.ceil((index + 1) / Math.max(1, this.opts.pageSize))
    );

    this.render();
    this.save();
    this.toast('Comment posted');
    this.flash(c.id);
  };

  Threadline.prototype.postReply = function () {
    var open = this.openReply;
    if (!open) return;
    var ta = open.box.querySelector('textarea');
    var text = ta.value.trim();
    if (!text) return;

    var found = this.findComment(open.threadId);
    if (!found) return;

    var reply = normalize({
      id: uid('r'),
      author: { id: this.viewer.id, name: this.viewer.name, color: this.viewer.color },
      text: text,
      createdAt: new Date().toISOString(),
      likes: 0,
      liked: false,
      disliked: false,
      replies: [],
      replyToName: open.replyToName || undefined,
      edited: false,
      deleted: false
    });

    found.c.replies.push(reply);
    this.state.expanded[found.c.id] = true;
    this.state.shown[found.c.id] = found.c.replies.length;

    this.closeReplyComposer();
    this.refreshThread(found.c);
    this.save();
    this.updateCount();
    this.toast('Reply posted');
    this.flash(reply.id);
  };

  Threadline.prototype.openDelete = function (found) {
    var self = this;
    this.openDialog({
      title: 'Delete this comment?',
      copy: 'Replies stay. The comment will show as deleted.',
      confirm: 'Delete',
      danger: true,
      onConfirm: function () {
        found.c.deleted = true;
        found.c.text = '';
        if (found.parent) self.refreshThread(found.parent);
        else self.refreshThread(found.c);
        self.save();
        self.updateCount();
        self.toast('Comment deleted');
      }
    });
  };

  /* ---------- reporting ---------- */

  Threadline.prototype.openReport = function (c) {
    var self = this;
    var reasons = ['Harassment or hate', 'Spam or advertising', 'Misinformation', 'Something else'];
    var group = h('div', 'tl-reasons');
    group.setAttribute('role', 'radiogroup');
    group.setAttribute('aria-label', 'Reason for reporting');
    var name = uid('reason');

    reasons.forEach(function (label, index) {
      var row = h('label', 'tl-reason');
      var input = document.createElement('input');
      input.type = 'radio';
      input.name = name;
      input.value = label;
      if (index === 0) input.checked = true;
      row.appendChild(input);
      row.appendChild(h('span', null, label));
      group.appendChild(row);
    });

    this.openDialog({
      title: 'Report this comment',
      copy: 'It is hidden from you while it is reviewed.',
      body: group,
      confirm: 'Report',
      onConfirm: function () {
        self.state.hidden[c.id] = true;
        var li = document.getElementById('threadline-c-' + c.id);
        if (li) li.hidden = true;
        self.toast('Reported. Hidden for you while it is reviewed.', 'Undo', function () {
          delete self.state.hidden[c.id];
          var again = document.getElementById('threadline-c-' + c.id);
          if (again) again.hidden = false;
          self.scheduleClamp();
        });
      }
    });
  };

  /* ---------- menu ---------- */

  Threadline.prototype.openMenu = function (trigger, found) {
    var self = this;
    var menu = this.refs.menu;
    clear(menu);

    var item = function (label, danger, fn) {
      var b = button('tl-menu-item' + (danger ? ' tl-danger' : ''), label);
      b.setAttribute('role', 'menuitem');
      b.addEventListener('click', function () {
        self.closeMenu(false);
        fn();
      });
      menu.appendChild(b);
    };

    item(this.opts.strings.copyLink, false, function () {
      var url = location.href.split('#')[0] + '#threadline-c-' + found.c.id;
      copyText(url);
      self.toast('Link copied');
    });

    item(this.opts.strings.report, false, function () {
      self.openReport(found.c);
    });

    if (found.c.author.id === this.viewer.id && !found.c.deleted) {
      item(this.opts.strings.delete, true, function () {
        self.openDelete(found);
      });
    }

    this.menuTrigger = trigger;
    menu.hidden = false;
    menu.style.left = '0px';
    menu.style.top = '0px';

    var rootBox = this.root.getBoundingClientRect();
    var box = trigger.getBoundingClientRect();
    var width = menu.offsetWidth || 180;
    var left = box.right - rootBox.left - width;
    left = Math.max(8, Math.min(left, this.root.clientWidth - width - 8));
    menu.style.left = left + 'px';
    menu.style.top = box.bottom - rootBox.top + 6 + 'px';

    var first = menu.querySelector('button');
    if (first) first.focus();
  };

  Threadline.prototype.closeMenu = function (returnFocus) {
    if (this.refs.menu.hidden) return;
    this.refs.menu.hidden = true;
    if (returnFocus && this.menuTrigger && this.menuTrigger.isConnected) {
      this.menuTrigger.focus();
    }
  };

  /* ---------- dialog ---------- */

  Threadline.prototype.openDialog = function (o) {
    var self = this;
    this.closeDialog();

    var scrim = h('div', 'tl-scrim');
    var dialog = h('div', 'tl-dialog');
    dialog.setAttribute('role', 'dialog');
    dialog.setAttribute('aria-modal', 'true');
    var titleId = uid('title');
    dialog.setAttribute('aria-labelledby', titleId);

    var head = h('div', 'tl-dialog-head');
    var title = h('h3', 'tl-dialog-title', o.title);
    title.id = titleId;
    head.appendChild(title);
    if (o.copy) head.appendChild(h('p', 'tl-dialog-copy', o.copy));
    dialog.appendChild(head);
    if (o.body) dialog.appendChild(o.body);

    var foot = h('div', 'tl-dialog-foot');
    var cancel = button('tl-btn tl-ghost', this.opts.strings.cancel);
    cancel.addEventListener('click', function () {
      self.closeDialog();
    });
    var confirm = button(
      'tl-btn tl-primary' + (o.danger ? ' tl-danger-btn' : ''),
      o.confirm || 'Confirm'
    );
    confirm.addEventListener('click', function () {
      self.closeDialog();
      if (o.onConfirm) o.onConfirm();
    });
    foot.appendChild(cancel);
    foot.appendChild(confirm);
    dialog.appendChild(foot);

    scrim.appendChild(dialog);
    scrim.addEventListener('mousedown', function (e) {
      if (e.target === scrim) self.closeDialog();
    });
    scrim.addEventListener('keydown', function (e) {
      trapFocus(e, dialog);
    });

    this.lastFocus = document.activeElement;
    this.dialogEl = scrim;
    this.root.appendChild(scrim);
    (o.danger ? cancel : confirm).focus();
  };

  Threadline.prototype.closeDialog = function () {
    if (!this.dialogEl) return;
    var last = this.lastFocus;
    this.dialogEl.parentNode.removeChild(this.dialogEl);
    this.dialogEl = null;
    if (last && last.isConnected) last.focus();
  };

  /* ---------- toast / flash ---------- */

  Threadline.prototype.toast = function (message, actionLabel, action) {
    var self = this;
    var el = this.refs.toast;
    clear(el);
    el.appendChild(h('span', 'tl-toast-msg', message));
    if (actionLabel) {
      var b = button('tl-toast-action', actionLabel);
      b.addEventListener('click', function () {
        if (action) action();
        self.hideToast();
      });
      el.appendChild(b);
    }
    el.classList.add('is-on');
    if (this.toastTimer) global.clearTimeout(this.toastTimer);
    this.toastTimer = global.setTimeout(function () {
      self.hideToast();
    }, 6000);
  };

  Threadline.prototype.hideToast = function () {
    this.refs.toast.classList.remove('is-on');
    if (this.toastTimer) {
      global.clearTimeout(this.toastTimer);
      this.toastTimer = null;
    }
  };

  Threadline.prototype.flash = function (id) {
    var el = document.getElementById('threadline-c-' + id);
    if (!el) return;
    try {
      el.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    } catch (e) {
      el.scrollIntoView();
    }
    el.classList.add('tl-flash');
    global.setTimeout(function () {
      el.classList.remove('tl-flash');
    }, 1700);
  };

  Threadline.prototype.tick = function () {
    var times = this.root.querySelectorAll('time[data-ts]');
    for (var i = 0; i < times.length; i++) {
      times[i].textContent = relTime(times[i].getAttribute('data-ts'));
    }
  };

  /* ---------- deep links ---------- */

  Threadline.prototype.handleHash = function () {
    var prefix = '#threadline-c-';
    var hash = global.location && global.location.hash ? global.location.hash : '';
    if (hash.indexOf(prefix) !== 0) return;

    var id;
    try {
      id = decodeURIComponent(hash.slice(prefix.length));
    } catch (e) {
      return;
    }

    var found = this.findComment(id);
    if (!found) return;

    var top = found.parent || found.c;
    var index = this.sorted().findIndex(function (c) {
      return c.id === top.id;
    });
    if (index >= 0) {
      this.state.page = Math.max(
        this.state.page,
        Math.ceil((index + 1) / Math.max(1, this.opts.pageSize))
      );
    }

    this.state.expandedText[id] = true;
    if (found.parent) {
      this.state.expanded[top.id] = true;
      this.state.shown[top.id] = top.replies.length;
    }

    this.render();
    this.flash(id);
  };

  /* ---------- events ---------- */

  Threadline.prototype.bind = function () {
    var self = this;

    this.onRootClick = function (e) {
      var btn = e.target.closest('[data-act]');
      if (!btn || !self.root.contains(btn)) return;
      self.handleAction(btn.getAttribute('data-act'), btn);
    };
    this.root.addEventListener('click', this.onRootClick);

    this.onRootInput = function (e) {
      var ta = e.target;
      if (!ta || ta.tagName !== 'TEXTAREA' || !ta.classList.contains('tl-input')) return;
      ta.style.height = 'auto';
      ta.style.height = Math.min(ta.scrollHeight, 120) + 'px';

      var val = ta.value.trim();
      var post = ta.closest('.tl-reply-box')
        ? ta.closest('.tl-reply-box').querySelector('[data-act="post-reply"]')
        : self.refs.post;
      if (post) post.disabled = val.length === 0;

      if (ta === self.refs.composer) {
        var near = ta.value.length > self.opts.maxLength * 0.85;
        self.refs.counter.hidden = !near;
        self.refs.counter.textContent = ta.value.length + '/' + self.opts.maxLength;
      }
    };
    this.root.addEventListener('input', this.onRootInput);

    this.onRootKey = function (e) {
      if (e.key !== 'Enter' || !(e.metaKey || e.ctrlKey)) return;
      var ta = e.target;
      if (!ta || ta.tagName !== 'TEXTAREA') return;
      e.preventDefault();
      if (ta.closest('.tl-reply-box')) self.postReply();
      else self.postTop();
    };
    this.root.addEventListener('keydown', this.onRootKey);

    this.onSort = function () {
      self.state.sort = self.refs.sort.value;
      self.state.page = 1;
      self.closeReplyComposer();
      self.render();
      self.save();
    };
    this.refs.sort.addEventListener('change', this.onSort);

    this.onDocClick = function (e) {
      if (self.refs.menu.hidden) return;
      if (self.refs.menu.contains(e.target)) return;
      if (self.root.contains(e.target) && e.target.closest('[data-act="more"]')) return;
      self.closeMenu(false);
    };
    document.addEventListener('click', this.onDocClick);

    this.onDocKey = function (e) {
      if (e.key !== 'Escape') return;
      if (self.dialogEl) {
        e.preventDefault();
        self.closeDialog();
      } else if (!self.refs.menu.hidden) {
        e.preventDefault();
        self.closeMenu(true);
      }
    };
    document.addEventListener('keydown', this.onDocKey);

    this.onScroll = function () {
      if (!self.refs.menu.hidden) self.closeMenu(false);
    };
    global.addEventListener('scroll', this.onScroll, true);

    this.onResize = function () {
      if (!self.refs.menu.hidden) self.closeMenu(false);
      self.scheduleClamp();
    };
    global.addEventListener('resize', this.onResize);

    /* Text reflow, a webfont arriving or the embedder resizing the container
       all move the thread line's end without a window resize. */
    if (global.ResizeObserver) {
      this.observer = new global.ResizeObserver(function () {
        self.syncTrunks();
      });
      this.observer.observe(this.root);
    }

    this.onHash = function () {
      self.handleHash();
    };
    global.addEventListener('hashchange', this.onHash);
  };

  Threadline.prototype.handleAction = function (action, btn) {
    if (action === 'theme') {
      this.toggleTheme();
      return;
    }
    if (action === 'more-comments') {
      this.state.page++;
      this.render();
      if (!this.refs.foot.hidden) this.refs.more.focus();
      return;
    }
    if (action === 'post') {
      this.postTop();
      return;
    }
    if (action === 'post-reply') {
      this.postReply();
      return;
    }
    if (action === 'cancel-reply') {
      this.closeReplyComposer();
      return;
    }

    var li = btn.closest('[data-cid]');
    if (!li) return;
    var found = this.findComment(li.getAttribute('data-cid'));
    if (!found) return;
    var c = found.c;

    if (action === 'like') this.vote(c, 'up');
    else if (action === 'dislike') this.vote(c, 'down');
    else if (action === 'reply') {
      if (found.parent) {
        this.openReplyComposer(found.parent.id, c.author.name, c.author.name);
      } else {
        this.openReplyComposer(c.id, c.author.name, null);
      }
    } else if (action === 'readmore') {
      this.state.expandedText[c.id] = !this.state.expandedText[c.id];
      this.clampItem(li);
    } else if (action === 'toggle') {
      this.state.expanded[c.id] = !this.state.expanded[c.id];
      this.setThreadOpen(c, li);
    } else if (action === 'show-more-replies') {
      this.state.shown[c.id] = (this.state.shown[c.id] || 3) + 3;
      var ul = li.querySelector(':scope > .tl-body > .tl-replies');
      if (ul) this.fillReplies(c, ul);
      this.scheduleClamp();
    } else if (action === 'more') {
      this.openMenu(btn, found);
    }
  };

  Threadline.prototype.destroy = function () {
    global.clearInterval(this.timer);
    if (this.toastTimer) global.clearTimeout(this.toastTimer);
    this.closeReplyComposer();
    this.closeDialog();
    this.root.removeEventListener('click', this.onRootClick);
    this.root.removeEventListener('input', this.onRootInput);
    this.root.removeEventListener('keydown', this.onRootKey);
    this.refs.sort.removeEventListener('change', this.onSort);
    document.removeEventListener('click', this.onDocClick);
    document.removeEventListener('keydown', this.onDocKey);
    global.removeEventListener('scroll', this.onScroll, true);
    global.removeEventListener('resize', this.onResize);
    global.removeEventListener('hashchange', this.onHash);
    if (this.observer) {
      this.observer.disconnect();
      this.observer = null;
    }
    this.root.innerHTML = '';
    this.root.classList.remove('tl-root');
    this.root.removeAttribute('data-theme');
  };

  global.Threadline = {
    create: function (root, options) {
      return new Threadline(root, options);
    },
    version: '1.0.0'
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = global.Threadline;
})(typeof window !== 'undefined' ? window : this);
