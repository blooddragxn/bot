(function() {
  'use strict';

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

  function openModal(modal) {
    if (!modal) return;
    modal.setAttribute('open', '');
    modal.removeAttribute('aria-hidden');
    document.body.style.overflow = 'hidden';
  }

  function closeModal(modal) {
    if (!modal) return;
    modal.removeAttribute('open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  function smoothScrollTo(hash) {
    const target = document.querySelector(hash);
    if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  document.addEventListener('DOMContentLoaded', () => {
    // Auth modal
    const authModal = $('#auth-modal');
    $('#open-login')?.addEventListener('click', () => openModal(authModal));
    $('#open-register')?.addEventListener('click', () => openModal(authModal));
    authModal?.addEventListener('click', (e) => {
      const target = e.target;
      if (target instanceof HTMLElement && (target.hasAttribute('data-close') || target.classList.contains('modal-backdrop'))) {
        closeModal(authModal);
      }
    });

    $('#auth-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const submitBtn = $('#auth-submit');
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Готово';
        setTimeout(() => {
          closeModal(authModal);
          submitBtn.disabled = false;
          submitBtn.textContent = 'Продолжить';
        }, 800);
      }
    });

    // Smooth scroll for main CTAs
    $$('a[href^="#"]').forEach((a) => {
      a.addEventListener('click', (e) => {
        const href = a.getAttribute('href');
        if (!href || href === '#') return;
        const target = document.querySelector(href);
        if (target) {
          e.preventDefault();
          smoothScrollTo(href);
        }
      });
    });

    // Demo Slot Logic
    const symbols = ['🍒', '🍋', '⭐', '🔔', '🍀', '7️⃣'];
    const reels = $$('#slot-reels .reel');
    const statusEl = $('#slot-status');
    const spinBtn = $('#spin-btn');
    const resetBtn = $('#slot-reset');
    const betSelect = $('#bet-select');
    const balanceEl = $('#demo-balance');

    let balance = 1000;
    let spinning = false;

    function setStatus(text, tone = 'muted') {
      if (!statusEl) return;
      statusEl.textContent = text;
      statusEl.style.color = tone === 'win' ? '#9CFF7A' : tone === 'lose' ? '#ff9aa8' : '#a9b1c7';
    }

    function updateBalance(delta) {
      balance = Math.max(0, balance + delta);
      if (balanceEl) balanceEl.textContent = String(balance);
    }

    function randomSymbol() {
      return symbols[Math.floor(Math.random() * symbols.length)];
    }

    function animateReel(reel, finalSymbol, duration) {
      return new Promise((resolve) => {
        const symbolEl = $('.symbol', reel);
        let time = 0;
        const interval = 60;
        const tick = () => {
          time += interval;
          symbolEl.textContent = randomSymbol();
          if (time >= duration) {
            symbolEl.textContent = finalSymbol;
            resolve();
          } else {
            setTimeout(tick, interval);
          }
        };
        tick();
      });
    }

    async function spin() {
      if (spinning || !reels.length) return;
      const bet = Number(betSelect?.value || 10);
      if (bet > balance) {
        setStatus('Недостаточно средств (демо)', 'lose');
        return;
      }
      spinning = true;
      spinBtn.disabled = true;
      setStatus('Крутим…');
      updateBalance(-bet);

      const results = [randomSymbol(), randomSymbol(), randomSymbol()];

      // Staggered animation
      await animateReel(reels[0], results[0], 900);
      await animateReel(reels[1], results[1], 1100);
      await animateReel(reels[2], results[2], 1300);

      // Evaluate win
      const [a, b, c] = results;
      let payout = 0;
      if (a === b && b === c) {
        // Triple
        const multiplier = a === '7️⃣' ? 20 : 10;
        payout = bet * multiplier;
        setStatus(`Джекпот! ${a}${b}${c} ×${multiplier}. Выигрыш: +${payout}`, 'win');
      } else if (a === b || b === c || a === c) {
        // Pair
        payout = Math.round(bet * 2.5);
        setStatus(`Пара! Выигрыш: +${payout}`, 'win');
      } else {
        setStatus('Повезет в следующий раз!', 'lose');
      }
      if (payout > 0) updateBalance(payout);

      spinBtn.disabled = false;
      spinning = false;
    }

    spinBtn?.addEventListener('click', spin);
    resetBtn?.addEventListener('click', () => {
      balance = 1000;
      updateBalance(0);
      setStatus('Баланс обновлен. Удачи!');
    });
  });
})();