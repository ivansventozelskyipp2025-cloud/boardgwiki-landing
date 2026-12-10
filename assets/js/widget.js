/**
 * Інтерактивний віджет: Калькулятор вартості ігротеки BoardGwiki
 * Лабораторна робота №11 — Defensive Programming & Edge Cases Handling
 */
(() => {
  'use strict';

  const CONFIG = Object.freeze({
    PRICE_PER_PLAYER: 150,
    PRICE_PER_HOUR: 200,
    PLAYERS_MIN: 2,
    PLAYERS_MAX: 30,
    HOURS_MIN: 1,
    HOURS_MAX: 12,
    DISCOUNT_THRESHOLD: 12,
    DISCOUNT_RATE: 0.1,
    PACK_PRICES: Object.freeze({
      party: 0,
      strategy: 300,
      campaign: 600,
    }),
    GAMEMASTER_PRICE: 450,
    DELIVERY_PRICE: 180,
    DEFAULTS: Object.freeze({
      players: '4',
      hours: '3',
      pack: 'party',
      gamemaster: false,
      delivery: false,
    }),
  });

  const STRICT_INTEGER_REGEX = /^-?\d+$/;

  function formatCurrency(amount) {
    if (!Number.isFinite(amount) || amount < 0) {
      return '0 грн';
    }
    return `${Math.round(amount).toLocaleString('uk-UA')} грн`;
  }

  function setFieldError(inputEl, errorEl, message) {
    if (!inputEl || !errorEl) return;
    if (message) {
      inputEl.classList.remove('border-slate-600', 'focus-visible:ring-amber-400');
      inputEl.classList.add('border-red-500', 'focus-visible:ring-red-400');
      inputEl.setAttribute('aria-invalid', 'true');
      errorEl.textContent = message;
      errorEl.classList.remove('hidden');
    } else {
      inputEl.classList.remove('border-red-500', 'focus-visible:ring-red-400');
      inputEl.classList.add('border-slate-600', 'focus-visible:ring-amber-400');
      inputEl.setAttribute('aria-invalid', 'false');
      errorEl.textContent = '';
      errorEl.classList.add('hidden');
    }
  }

  function validateIntegerField(rawValue, min, max, fieldLabel) {
    const trimmed = String(rawValue ?? '').trim();

    if (trimmed === '') {
      return {
        valid: false,
        value: null,
        error: `Поле «${fieldLabel}» не може бути порожнім. Введіть ціле число від ${min} до ${max}.`,
      };
    }

    if (!STRICT_INTEGER_REGEX.test(trimmed)) {
      return {
        valid: false,
        value: null,
        error: `Допускаються лише цілі числа без дробової частини або літер (від ${min} до ${max}).`,
      };
    }

    const parsed = Number(trimmed);

    if (!Number.isSafeInteger(parsed) || Number.isNaN(parsed) || !Number.isFinite(parsed)) {
      return {
        valid: false,
        value: null,
        error: `Значення виходить за межі допустимого діапазону (${min}–${max}).`,
      };
    }

    if (parsed < min) {
      return {
        valid: false,
        value: null,
        error: `Мінімальне значення для поля «${fieldLabel}» — ${min}.`,
      };
    }

    if (parsed > max) {
      return {
        valid: false,
        value: null,
        error: `Максимальне значення для поля «${fieldLabel}» — ${max}.`,
      };
    }

    return { valid: true, value: parsed, error: '' };
  }

  function initCalculatorWidget() {
    const playersInput = document.getElementById('players-count');
    const hoursInput = document.getElementById('hours-count');
    const packSelect = document.getElementById('pack-type');
    const gamemasterCheckbox = document.getElementById('gamemaster-opt');
    const deliveryCheckbox = document.getElementById('delivery-opt');
    const resetBtn = document.getElementById('reset-widget-btn');

    const errorPlayersEl = document.getElementById('error-players');
    const errorHoursEl = document.getElementById('error-hours');
    const errorPackEl = document.getElementById('error-pack');

    const baseSubtotalEl = document.getElementById('base-subtotal');
    const extrasSubtotalEl = document.getElementById('extras-subtotal');
    const discountRowEl = document.getElementById('discount-row');
    const discountAmountEl = document.getElementById('discount-amount');
    const totalPriceEl = document.getElementById('total-price');
    const statusNoteEl = document.getElementById('calc-status-note');

    // Захист від відсутності DOM-елементів
    if (
      !playersInput ||
      !hoursInput ||
      !packSelect ||
      !gamemasterCheckbox ||
      !deliveryCheckbox ||
      !totalPriceEl
    ) {
      return;
    }

    function recalculate() {
      const playersRes = validateIntegerField(
        playersInput.value,
        CONFIG.PLAYERS_MIN,
        CONFIG.PLAYERS_MAX,
        'Кількість гравців'
      );
      const hoursRes = validateIntegerField(
        hoursInput.value,
        CONFIG.HOURS_MIN,
        CONFIG.HOURS_MAX,
        'Тривалість гри'
      );

      setFieldError(playersInput, errorPlayersEl, playersRes.error);
      setFieldError(hoursInput, errorHoursEl, hoursRes.error);

      // Перевірка допустимого значення select (Whitelist)
      const selectedPack = packSelect.value;
      const isPackValid = Object.prototype.hasOwnProperty.call(CONFIG.PACK_PRICES, selectedPack);
      const packPrice = isPackValid ? CONFIG.PACK_PRICES[selectedPack] : 0;

      if (!isPackValid) {
        setFieldError(packSelect, errorPackEl, 'Обрано невідомий формат добірки. Застосовано базовий тариф.');
      } else {
        setFieldError(packSelect, errorPackEl, '');
      }

      // Fail-Safe: якщо є помилка введення, не показуємо NaN чи від'ємну суму
      if (!playersRes.valid || !hoursRes.valid) {
        if (baseSubtotalEl) baseSubtotalEl.textContent = '—';
        if (extrasSubtotalEl) extrasSubtotalEl.textContent = '—';
        if (discountRowEl) discountRowEl.classList.add('hidden');
        totalPriceEl.textContent = 'Уточніть параметри';
        totalPriceEl.classList.remove('text-amber-400');
        totalPriceEl.classList.add('text-red-400', 'text-2xl', 'sm:text-3xl');
        if (statusNoteEl) {
          statusNoteEl.textContent = 'Виправте підсвічені поля вище для миттєвого перерахунку.';
        }
        return;
      }

      const baseSum =
        playersRes.value * CONFIG.PRICE_PER_PLAYER +
        hoursRes.value * CONFIG.PRICE_PER_HOUR;

      const extrasSum =
        packPrice +
        (gamemasterCheckbox.checked ? CONFIG.GAMEMASTER_PRICE : 0) +
        (deliveryCheckbox.checked ? CONFIG.DELIVERY_PRICE : 0);

      const rawTotal = baseSum + extrasSum;
      const discount =
        playersRes.value >= CONFIG.DISCOUNT_THRESHOLD
          ? Math.round(rawTotal * CONFIG.DISCOUNT_RATE)
          : 0;

      const finalTotal = Math.max(0, rawTotal - discount);

      if (baseSubtotalEl) baseSubtotalEl.textContent = formatCurrency(baseSum);
      if (extrasSubtotalEl) extrasSubtotalEl.textContent = formatCurrency(extrasSum);

      if (discountRowEl && discountAmountEl) {
        if (discount > 0) {
          discountRowEl.classList.remove('hidden');
          discountAmountEl.textContent = `-${formatCurrency(discount)}`;
        } else {
          discountRowEl.classList.add('hidden');
        }
      }

      totalPriceEl.classList.remove('text-red-400', 'text-2xl', 'sm:text-3xl');
      totalPriceEl.classList.add('text-amber-400');
      totalPriceEl.textContent = formatCurrency(finalTotal);

      if (statusNoteEl) {
        statusNoteEl.textContent =
          discount > 0
            ? 'Застосовано групову знижку 10% для компанії від 12 учасників.'
            : 'Розрахунок виконано за актуальними тарифами BoardGwiki.';
      }
    }

    playersInput.addEventListener('input', recalculate);
    hoursInput.addEventListener('input', recalculate);
    packSelect.addEventListener('change', recalculate);
    gamemasterCheckbox.addEventListener('change', recalculate);
    deliveryCheckbox.addEventListener('change', recalculate);

    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        playersInput.value = CONFIG.DEFAULTS.players;
        hoursInput.value = CONFIG.DEFAULTS.hours;
        packSelect.value = CONFIG.DEFAULTS.pack;
        gamemasterCheckbox.checked = CONFIG.DEFAULTS.gamemaster;
        deliveryCheckbox.checked = CONFIG.DEFAULTS.delivery;
        recalculate();
      });
    }

    recalculate();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initCalculatorWidget);
  } else {
    initCalculatorWidget();
  }
})();