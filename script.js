const TELEGRAM_BOT_TOKEN = 'YOUR_BOT_TOKEN';
const TELEGRAM_CHAT_ID = 'YOUR_CHAT_ID';

document.addEventListener('DOMContentLoaded', () => {
  initPhotoFallbacks();
  initMobileMenu();
  initCalculator();
  initServiceQuickSelect();
  initBookingForm();
  initYear();
});

function initYear() {
  const yearEl = document.getElementById('currentYear');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
}

function initPhotoFallbacks() {
  const images = document.querySelectorAll('img.photo-img');
  images.forEach((img) => {
    const applyFallback = () => {
      const parent = img.parentElement;
      if (!parent || parent.querySelector('.photo-fallback')) return;

      const label = img.dataset.fallbackLabel || 'Автосервис «Моторс Некст»';
      img.style.display = 'none';

      const fallback = document.createElement('div');
      fallback.className = 'photo-fallback';
      fallback.innerHTML = `
        <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#FACC15" stroke-width="1.8" aria-hidden="true">
          <circle cx="12" cy="12" r="9"></circle>
          <circle cx="12" cy="12" r="3"></circle>
          <path d="M12 3v6M12 15v6M3 12h6M15 12h6"></path>
        </svg>
        <span>${label}</span>
      `;
      parent.appendChild(fallback);
    };

    img.addEventListener('error', applyFallback);
    if (img.complete && img.naturalWidth === 0) {
      applyFallback();
    }
  });
}

function initMobileMenu() {
  const burgerBtn = document.getElementById('burgerBtn');
  const mobileMenu = document.getElementById('mobileMenu');
  if (!burgerBtn || !mobileMenu) return;

  const toggleMenu = (open) => {
    const isOpen = typeof open === 'boolean' ? open : mobileMenu.hasAttribute('hidden');
    if (isOpen) {
      mobileMenu.removeAttribute('hidden');
      burgerBtn.setAttribute('aria-expanded', 'true');
    } else {
      mobileMenu.setAttribute('hidden', '');
      burgerBtn.setAttribute('aria-expanded', 'false');
    }
  };

  burgerBtn.addEventListener('click', () => toggleMenu());

  mobileMenu.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => toggleMenu(false));
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !mobileMenu.hasAttribute('hidden')) {
      toggleMenu(false);
    }
  });
}

function initCalculator() {
  const radiusChips = document.querySelectorAll('.radius-chip');
  const vehicleBtns = document.querySelectorAll('.vehicle-btn');
  const optBalancing = document.getElementById('optBalancing');
  const optStorage = document.getElementById('optStorage');
  const optSealing = document.getElementById('optSealing');

  const totalValueEl = document.getElementById('calcTotalValue');
  const btnPriceEl = document.getElementById('calcBtnPrice');
  const breakdownEl = document.getElementById('calcBreakdown');
  const balancingStatusEl = document.getElementById('summaryBalancingStatus');
  const calcBookBtn = document.getElementById('calcBookBtn');

  if (!radiusChips.length || !totalValueEl || !calcBookBtn) return;

  const state = {
    radius: 'R16',
    basePrice: 42,
    vehicle: 'Легковой',
    multiplier: 1,
    total: 42,
  };

  const calculate = () => {
    const baseWithVehicle = Math.round(state.basePrice * state.multiplier);
    let addons = 0;
    const parts = [state.radius, state.vehicle];

    if (optBalancing && optBalancing.checked) {
      parts.push('Балансировка включена');
      if (balancingStatusEl) {
        balancingStatusEl.textContent = 'Включено';
        balancingStatusEl.className = 'text-green';
      }
    } else if (balancingStatusEl) {
      balancingStatusEl.textContent = 'Без балансировки';
      balancingStatusEl.className = 'text-muted';
    }

    if (optStorage && optStorage.checked) {
      addons += Number(optStorage.dataset.addon || 25);
      parts.push('Хранение шин (+25 BYN)');
    }

    if (optSealing && optSealing.checked) {
      addons += Number(optSealing.dataset.addon || 10);
      parts.push('Герметизация / вентили (+10 BYN)');
    }

    state.total = baseWithVehicle + addons;
    totalValueEl.textContent = String(state.total);
    if (btnPriceEl) btnPriceEl.textContent = String(state.total);
    if (breakdownEl) breakdownEl.textContent = parts.join(' • ');
  };

  radiusChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      radiusChips.forEach((item) => item.classList.remove('is-active'));
      chip.classList.add('is-active');
      state.radius = chip.dataset.radius || 'R16';
      state.basePrice = Number(chip.dataset.price || 42);
      calculate();
    });
  });

  vehicleBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      vehicleBtns.forEach((item) => item.classList.remove('is-active'));
      btn.classList.add('is-active');
      state.vehicle = btn.dataset.vehicle || 'Легковой';
      state.multiplier = Number(btn.dataset.multiplier || 1);
      calculate();
    });
  });

  [optBalancing, optStorage, optSealing].forEach((checkbox) => {
    if (checkbox) {
      checkbox.addEventListener('change', calculate);
    }
  });

  calcBookBtn.addEventListener('click', () => {
    const options = [];
    if (optBalancing && optBalancing.checked) options.push('балансировка включена');
    if (optStorage && optStorage.checked) options.push('сезонное хранение шин');
    if (optSealing && optSealing.checked) options.push('герметизация борта / замена вентилей');

    const optionsText = options.length ? ` (${options.join(', ')})` : '';
    const summaryText = `Шиномонтаж ${state.radius}, ${state.vehicle}${optionsText} — ориентировочная стоимость ${state.total} BYN.`;

    transferToBookingForm(summaryText);
  });

  calculate();
}

function initServiceQuickSelect() {
  const buttons = document.querySelectorAll('.service-select-btn');
  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const serviceText = btn.dataset.service;
      if (serviceText) {
        transferToBookingForm(`Интересует услуга: ${serviceText}`);
      }
    });
  });
}

function transferToBookingForm(commentText) {
  const commentField = document.getElementById('clientComment');
  const bookingSection = document.getElementById('booking');
  const form = document.getElementById('bookingForm');
  const successBox = document.getElementById('formSuccess');

  if (form && successBox && !successBox.hasAttribute('hidden')) {
    successBox.setAttribute('hidden', '');
    form.removeAttribute('hidden');
  }

  if (commentField) {
    commentField.value = commentText;
  }

  if (bookingSection) {
    bookingSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  const nameField = document.getElementById('clientName');
  if (nameField) {
    setTimeout(() => nameField.focus({ preventScroll: true }), 450);
  }
}

function initBookingForm() {
  const form = document.getElementById('bookingForm');
  const errorBox = document.getElementById('formError');
  const successBox = document.getElementById('formSuccess');
  const submitBtn = document.getElementById('submitBtn');
  const resetBtn = document.getElementById('resetFormBtn');

  if (!form || !errorBox || !successBox || !submitBtn) return;

  const showError = (message) => {
    errorBox.textContent = message;
    errorBox.removeAttribute('hidden');
  };

  const clearError = () => {
    errorBox.textContent = '';
    errorBox.setAttribute('hidden', '');
  };

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    clearError();

    const name = form.name.value.trim();
    const phone = form.phone.value.trim();
    const car = form.car.value.trim();
    const comment = form.comment.value.trim();

    if (name.length < 2) {
      showError('Пожалуйста, укажите ваше имя.');
      form.name.focus();
      return;
    }

    const digitsCount = phone.replace(/\D/g, '').length;
    if (digitsCount < 7) {
      showError('Пожалуйста, введите корректный номер телефона.');
      form.phone.focus();
      return;
    }

    const isDemoMode =
      !TELEGRAM_BOT_TOKEN ||
      TELEGRAM_BOT_TOKEN === 'YOUR_BOT_TOKEN' ||
      !TELEGRAM_CHAT_ID ||
      TELEGRAM_CHAT_ID === 'YOUR_CHAT_ID';

    submitBtn.disabled = true;
    const originalBtnText = submitBtn.textContent;
    submitBtn.textContent = 'Отправка...';

    try {
      if (!isDemoMode) {
        const messageLines = [
          '🔧 Новая заявка с сайта «Моторс Некст»',
          `👤 Имя: ${name}`,
          `📞 Телефон: ${phone}`,
          `🚗 Авто: ${car || 'Не указано'}`,
          `💬 Услуга / комментарий: ${comment || 'Не указано'}`,
        ];

        const response = await fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            chat_id: TELEGRAM_CHAT_ID,
            text: messageLines.join('\n'),
          }),
        });

        if (!response.ok) {
          throw new Error(`Telegram API error: ${response.status}`);
        }
      }

      form.reset();
      form.setAttribute('hidden', '');
      successBox.removeAttribute('hidden');
    } catch (err) {
      showError('Не удалось отправить заявку. Позвоните нам по телефону +375 (29) 113-76-89.');
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = originalBtnText;
    }
  });

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      successBox.setAttribute('hidden', '');
      form.removeAttribute('hidden');
      clearError();
    });
  }
}
