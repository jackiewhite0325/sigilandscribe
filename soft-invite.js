/* Sigil and Scribe soft invitation pilot shell. Live on the free shelf only, December 26, 2026. Jackie named featured item Love, Mom, December 26, 2026. Contribution still unknown, named in decision file.
   Memory lives in visitor local storage only. Nothing is sent anywhere. */
(function () {
  "use strict";
  var cfg = Object.assign({
    itemId: "love-mom",
    delayMs: 45000,          /* at least 45 seconds on page */
    scrollFraction: 0.5,     /* and scrolled at least halfway */
    sameItemDays: 7,         /* same item at most once in 7 days */
    closeSilenceDays: 30,    /* closing silences that item 30 days */
    allSilenceDays: 90,      /* three closes silence all corner cards 90 days */
    closesForAllSilence: 3,
    shopHref: document.documentElement.lang === "es" ? "gift-shop-es.html?from=soft-invite-free-shelf" : "gift-shop.html?from=soft-invite-free-shelf"
  }, window.SS_INVITE_CONFIG || {});

  var DAY = 86400000;
  var now = function () { return Date.now(); };
  function read(key) { try { return JSON.parse(localStorage.getItem(key)); } catch (e) { return null; } }
  function write(key, val) { try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) {} }

  function capsAllow() {
    if (sessionStorage.getItem("ss-invite-shown-this-visit")) return false;
    var all = read("ss-invite-all-silenced-until");
    if (all && all > now()) return false;
    var closed = read("ss-invite-closed-" + cfg.itemId);
    if (closed && closed > now()) return false;
    var shown = read("ss-invite-shown-" + cfg.itemId);
    if (shown && now() - shown < cfg.sameItemDays * DAY) return false;
    return true;
  }

  var start = now(), shown = false, card = null, lastFocus = null;

  function scrollFraction() {
    var doc = document.documentElement;
    var max = doc.scrollHeight - window.innerHeight;
    return max <= 0 ? 1 : (window.scrollY || doc.scrollTop) / max;
  }
  function otherInviteVisible() {
    return !!document.querySelector("[data-ss-invite-visible], .ss-ribbon:not([hidden])");
  }
  function typing() {
    var el = document.activeElement;
    return el && (el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.isContentEditable);
  }
  function eligible() {
    return !shown && document.visibilityState === "visible" && !typing() &&
      now() - start >= cfg.delayMs &&
      scrollFraction() >= cfg.scrollFraction &&
      !otherInviteVisible() && capsAllow();
  }

  function closeCard() {
    if (!card) return;
    write("ss-invite-closed-" + cfg.itemId, now() + cfg.closeSilenceDays * DAY);
    var closes = read("ss-invite-closes") || [];
    closes = closes.filter(function (c) { return now() - c.at < cfg.allSilenceDays * DAY; });
    if (!closes.some(function (c) { return c.id === cfg.itemId; })) {
      closes.push({ id: cfg.itemId, at: now() });
    }
    write("ss-invite-closes", closes);
    if (closes.length >= cfg.closesForAllSilence) {
      write("ss-invite-all-silenced-until", now() + cfg.allSilenceDays * DAY);
    }
    card.remove(); card = null;
    if (lastFocus && document.contains(lastFocus)) lastFocus.focus();
  }

  function show() {
    shown = true;
    sessionStorage.setItem("ss-invite-shown-this-visit", cfg.itemId);
    write("ss-invite-shown-" + cfg.itemId, now());
    lastFocus = document.activeElement;
    card = document.createElement("section");
    card.className = "ss-soft-invite";
    var es = document.documentElement.lang === "es";
    card.setAttribute("aria-label", es ? "Invitación de Sigil and Scribe" : "Invitation from Sigil and Scribe");
    card.setAttribute("data-ss-invite-visible", "1");
    card.innerHTML =
      '<p class="ss-soft-invite-kicker" role="status">' + (es ? "De nuestra Tienda de regalos" : "From our Gift Shop") + '</p>' +
      '<div class="ss-soft-invite-row">' +
      '<img class="ss-soft-invite-cover" src="images/love-mom-cover-soft-invite.jpg" alt="' + (es ? "Portada de Love, Mom, de J. White" : "Cover of Love, Mom by J. White") + '" width="72" height="108">' +
      '<div><h2 class="ss-soft-invite-title">Love, Mom</h2>' +
      '<p class="ss-soft-invite-body">' + (es ? "Un diario sobre la vida, de J. White. Kindle $9.99, tapa blanda $16.99, se vende en Amazon. Empieza en nuestra Tienda de regalos y la compra se completa en Amazon." : "A journal on life, by J. White. Kindle $9.99, paperback $16.99, sold on Amazon. Start in our Gift Shop and checkout happens on Amazon.") + '</p></div></div>' +
      '<p class="ss-soft-invite-actions"><a class="ss-soft-invite-link" href="' + cfg.shopHref + '">' + (es ? "Verlo en la Tienda de regalos" : "See it in the Gift Shop") + '</a></p>' +
      '<p class="ss-soft-invite-note">' + (es ? "Sin prisa. Si lo cierras, no vuelve por un tiempo." : "No hurry. Closing this keeps it away.") + '</p>' +
      '<button type="button" class="ss-soft-invite-close" aria-label="' + (es ? "Cerrar esta invitación" : "Close this invitation") + '">&times;</button>';
    document.body.appendChild(card);
    card.querySelector(".ss-soft-invite-close").addEventListener("click", closeCard);
    card.addEventListener("keydown", function (e) { if (e.key === "Escape") closeCard(); });
    /* Focus is never stolen. Screen readers get the polite status line. */
  }

  function tick() { if (eligible()) show(); }
  window.addEventListener("scroll", tick, { passive: true });
  document.addEventListener("visibilitychange", tick);
  setInterval(tick, 1000); tick();
})();
