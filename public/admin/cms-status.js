/**
 * Material Amounts — CMS list status indicators.
 *
 * Adds a status indicator to each row of the Sveltia CMS Blog collection list:
 *   published post  -> a green checkmark (tick) in the row's right-hand cell
 *   draft / hidden  -> the word "(Draft)" in the same cell
 *
 * How it decides (no tokens, no CMS internals, no manual status):
 *   The live blog index at /blog/ lists exactly the posts that are published
 *   and visible on the site (scheduled posts are hidden from it until their
 *   date, exactly like the sitemap). A row whose title appears in the blog
 *   index is published; any other row is a draft (or scheduled for the future).
 *   The blog index is fetched once per admin session and cached.
 *
 * Safety:
 *   - Runs only on collection list pages (hash #/collections/... without
 *     /entries/); never inside the entry editor.
 *   - Any failure (fetch error, unexpected DOM, Sveltia update) fails
 *     silently: no indicators are shown and the CMS works exactly as before.
 *   - It only appends a small <span> to list rows; it never edits, moves or
 *     deletes content, and it never touches the site, SEO, URLs, the repo or
 *     Cloudflare configuration.
 *   - A published post appears as published only after the site has rebuilt
 *     (usually within a few minutes of publishing); until then it still
 *     shows as a draft, which is honest — it is not live yet.
 */
(function () {
  'use strict';

  var BLOG_URL = (window.MA_STATUS_BLOG_URL || '/blog/');
  var SITEMAP_URL = (window.MA_STATUS_SITEMAP_URL || '/sitemap.xml');
  var CHECK_COLOR = '#1e7d46'; // green, success-style
  var DRAFT_COLOR = '#6b7a86'; // subtle steel grey

  var publishedTitles = null; // Set of normalised published titles, once fetched
  var publishedFetch = null; // in-flight fetch promise
  var scheduledRun = false;

  function normTitle(title) {
    return (title || '').replace(/\s+/g, ' ').trim().toLowerCase();
  }

  function slugify(title) {
    return normTitle(title)
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '');
  }

  /** Fetch the set of published post titles (from the live blog index). */
  function fetchPublished() {
    if (publishedFetch) return publishedFetch;
    publishedFetch = fetch(BLOG_URL, { credentials: 'same-origin' })
      .then(function (res) {
        if (!res.ok) throw new Error('blog index ' + res.status);
        return res.text();
      })
      .then(function (html) {
        var doc = new DOMParser().parseFromString(html, 'text/html');
        var titles = new Set();
        doc.querySelectorAll('a[href^="/blog/"]').forEach(function (a) {
          var text = normTitle(a.textContent);
          if (text) titles.add(text);
        });
        if (titles.size === 0) throw new Error('no post links parsed');
        return titles;
      })
      .catch(function () {
        // Fallback: the sitemap lists published post URLs (slugs, no titles).
        return fetch(SITEMAP_URL, { credentials: 'same-origin' })
          .then(function (res) {
            if (!res.ok) throw new Error('sitemap ' + res.status);
            return res.text();
          })
          .then(function (xml) {
            var doc = new DOMParser().parseFromString(xml, 'text/xml');
            var slugs = new Set();
            doc.querySelectorAll('loc').forEach(function (loc) {
              var m = /\/blog\/([^/]+)\//.exec(loc.textContent || '');
              if (m) slugs.add(m[1]);
            });
            // Mark the fallback by storing slugs under a special key.
            var out = new Set();
            out.__slugs = slugs;
            return out;
          })
          .catch(function () { return null; }); // total failure: status unknown, show no badge
      })
      .then(function (titles) {
        publishedTitles = titles;
        return titles;
      });
    return publishedFetch;
  }

  function isPublished(rowTitle) {
    if (!publishedTitles) return null; // not known yet, or could not be loaded: show no badge
    var title = normTitle(rowTitle);
    if (publishedTitles.has(title)) return true;
    if (publishedTitles.__slugs) {
      return publishedTitles.__slugs.has(slugify(rowTitle));
    }
    return false;
  }

  function makeBadge(published) {
    var span = document.createElement('span');
    span.setAttribute('data-ma-status', published ? 'published' : 'draft');
    if (published) {
      span.textContent = '\u2713'; // checkmark
      span.style.color = CHECK_COLOR;
      span.style.fontWeight = '700';
      span.style.fontSize = '16px';
      span.setAttribute('aria-label', 'Published');
      span.title = 'Published — live on the site';
    } else {
      span.textContent = '(Draft)';
      span.style.color = DRAFT_COLOR;
      span.style.fontSize = '13px';
      span.setAttribute('aria-label', 'Draft');
      span.title = 'Draft — not published on the live site';
    }
    return span;
  }

  /** The title text of a Sveltia list row (checkbox + empty cells carry no text). */
  function rowTitle(row) {
    var text = (row.textContent || '').replace(/\s+/g, ' ').trim();
    // Strip a badge we added on an earlier pass.
    return text.replace(/\s*\u2713\s*$/, '').replace(/\s*\(Draft\)\s*$/, '').trim();
  }

  function decorateRows() {
    if (!/^#\/collections\/blog\/?$/.test(window.location.hash || '')) return;
    var rows = document.querySelectorAll('[role="row"]');
    rows.forEach(function (row) {
      if (row.querySelector('[data-ma-status]')) return; // already done
      var title = rowTitle(row);
      if (!title) return;
      var status = isPublished(title);
      if (status === null) return; // published set not loaded yet
      var cells = row.querySelectorAll('[role="gridcell"]');
      var target = null;
      // Prefer the empty right-hand cell (the status area); fall back to the title cell.
      for (var i = cells.length - 1; i >= 0; i--) {
        if (!cells[i].textContent.trim() && !cells[i].querySelector('input')) {
          target = cells[i];
          break;
        }
      }
      if (!target) {
        for (var j = 0; j < cells.length; j++) {
          if (cells[j].textContent.trim()) { target = cells[j]; break; }
        }
      }
      if (!target) return;
      target.appendChild(makeBadge(status));
    });
  }

  function run() {
    fetchPublished().then(function () { decorateRows(); });
    decorateRows(); // rows already present get badges once the fetch resolves; no-op until then
  }

  function schedule() {
    if (scheduledRun) return;
    scheduledRun = true;
    setTimeout(function () {
      scheduledRun = false;
      run();
    }, 300);
  }

  // Sveltia renders lists asynchronously and re-renders on navigation/sort.
  var observer = new MutationObserver(schedule);
  observer.observe(document.body, { childList: true, subtree: true });
  window.addEventListener('hashchange', schedule);
  run();
})();
