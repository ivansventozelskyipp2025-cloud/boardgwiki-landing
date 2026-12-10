/**
 * Клієнтська валідація форми зворотного зв'язку BoardGwiki
 * Лабораторна робота №9 — Vanilla JavaScript + RegEx + A11y
 */

document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('feedbackForm');
  if (!form) return;

  // Поля форми
  const usernameInput = document.getElementById('username');
  const emailInput = document.getElementById('email');
  const phoneInput = document.getElementById('phone');
  const subjectSelect = document.getElementById('subject');
  const messageInput = document.getElementById('message');
  const agreementCheckbox = document.getElementById('agreement');
  const submitBtn = document.getElementById('submitBtn');

  // UX-підказка для швидкого перетворення номера формату 0XXXXXXXXX -> +380XXXXXXXXX
  const phoneHelper = document.getElementById('phoneFormatHelper');
  const phoneFormatBtn = document.getElementById('applyPhoneFormatBtn');

  // Елементи модального вікна
  const successModal = document.getElementById('successModal');
  const closeModalBtn = document.getElementById('closeModalBtn');
  let lastFocusedElement = null;

  // Регулярні вирази (RegEx)
  const REGEX_NAME = /^[А-ЩЬЮЯҐЄІЇа-щьюяґєіїA-Za-z'’\- ]{2,50}$/;
  const REGEX_EMAIL = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  const REGEX_PHONE = /^\+380\d{9}$/;
  const REGEX_LOCAL_UA_PHONE = /^0\d{9}$/;

  // Відстеження полів, з якими користувач уже взаємодіяв
  const touchedFields = {
    username: false,
    email: false,
    phone: false,
    message: false,
    agreement: false,
  };

  // --- Керування UI-станами полів (Normal / Error / Success) ---

  function showError(input, errorId, message) {
    const errorEl = document.getElementById(errorId);
    const successIcon = document.getElementById(`${input.id}SuccessIcon`);

    input.classList.remove('border-slate-600', 'border-green-500');
    input.classList.add('border-red-500');
    input.setAttribute('aria-invalid', 'true');

    if (successIcon) {
      successIcon.classList.add('hidden');
    }
    if (errorEl) {
      errorEl.textContent = message;
      errorEl.classList.remove('hidden');
    }
  }

  function showSuccess(input, errorId) {
    const errorEl = document.getElementById(errorId);
    const successIcon = document.getElementById(`${input.id}SuccessIcon`);

    input.classList.remove('border-slate-600', 'border-red-500');
    input.classList.add('border-green-500');
    input.setAttribute('aria-invalid', 'false');

    if (errorEl) {
      errorEl.textContent = '';
      errorEl.classList.add('hidden');
    }
    if (successIcon) {
      successIcon.classList.remove('hidden');
    }
  }

  function clearFieldState(input, errorId) {
    const errorEl = document.getElementById(errorId);
    const successIcon = document.getElementById(`${input.id}SuccessIcon`);

    input.classList.remove('border-red-500', 'border-green-500');
    input.classList.add('border-slate-600');
    input.setAttribute('aria-invalid', 'false');

    if (errorEl) {
      errorEl.textContent = '';
      errorEl.classList.add('hidden');
    }
    if (successIcon) {
      successIcon.classList.add('hidden');
    }
  }

  // --- Функції валідації окремих полів ---

  function validateName() {
    const value = usernameInput.value.trim();
    if (value.length === 0) {
      showError(usernameInput, 'usernameError', "Поле «Ім'я» є обов'язковим для заповнення.");
      return false;
    }
    if (value.length < 2) {
      showError(usernameInput, 'usernameError', "Ім'я повинно містити щонайменше 2 символи.");
      return false;
    }
    if (!REGEX_NAME.test(value)) {
      showError(
        usernameInput,
        'usernameError',
        "Використовуйте лише літери української або латинської абетки, дефіс чи апостроф."
      );
      return false;
    }
    showSuccess(usernameInput, 'usernameError');
    return true;
  }

  function validateEmail() {
    const value = emailInput.value.trim();
    if (value.length === 0) {
      showError(emailInput, 'emailError', 'Введіть адресу електронної пошти.');
      return false;
    }
    if (!REGEX_EMAIL.test(value)) {
      showError(
        emailInput,
        'emailError',
        'Введіть коректну електронну адресу (наприклад, user@gmail.com).'
      );
      return false;
    }
    showSuccess(emailInput, 'emailError');
    return true;
  }

  function updatePhoneHelper() {
    const raw = phoneInput.value.trim();
    if (REGEX_LOCAL_UA_PHONE.test(raw) && phoneHelper && phoneFormatBtn) {
      const suggested = `+38${raw}`;
      phoneFormatBtn.dataset.suggested = suggested;
      phoneFormatBtn.textContent = `Перетворити на ${suggested}`;
      phoneHelper.classList.remove('hidden');
    } else if (phoneHelper) {
      phoneHelper.classList.add('hidden');
    }
  }

  function validatePhone() {
    const value = phoneInput.value.trim();
    updatePhoneHelper();

    if (value.length === 0) {
      showError(phoneInput, 'phoneError', 'Введіть номер телефону у форматі +380XXXXXXXXX.');
      return false;
    }
    if (!REGEX_PHONE.test(value)) {
      showError(
        phoneInput,
        'phoneError',
        'Номер має починатися з +380 та містити рівно 9 цифр без пробілів і дужок (наприклад, +380501234567).'
      );
      return false;
    }
    showSuccess(phoneInput, 'phoneError');
    return true;
  }

  function validateMessage() {
    const value = messageInput.value.trim();
    if (value.length === 0) {
      showError(messageInput, 'messageError', 'Напишіть текст вашого повідомлення або запиту.');
      return false;
    }
    if (value.length < 10) {
      showError(
        messageInput,
        'messageError',
        `Повідомлення занадто коротке (зараз ${value.length} із мінімальних 10 символів).`
      );
      return false;
    }
    showSuccess(messageInput, 'messageError');
    return true;
  }

  function validateAgreement() {
    const errorEl = document.getElementById('agreementError');
    if (!agreementCheckbox.checked) {
      agreementCheckbox.setAttribute('aria-invalid', 'true');
      if (errorEl) {
        errorEl.textContent = 'Необхідно погодитися з політикою конфіденційності для продовження.';
        errorEl.classList.remove('hidden');
      }
      return false;
    }
    agreementCheckbox.setAttribute('aria-invalid', 'false');
    if (errorEl) {
      errorEl.textContent = '';
      errorEl.classList.add('hidden');
    }
    return true;
  }

  // --- Безпечна UX-підказка для перетворення 0XXXXXXXXX у +380XXXXXXXXX ---

  if (phoneFormatBtn) {
    phoneFormatBtn.addEventListener('click', () => {
      const suggested = phoneFormatBtn.dataset.suggested;
      if (suggested) {
        phoneInput.value = suggested;
        touchedFields.phone = true;
        validatePhone();
        phoneInput.focus();
      }
    });
  }

  // --- Динамічна валідація (blur + input після першої взаємодії) ---

  const fieldValidators = [
    { el: usernameInput, key: 'username', fn: validateName, eventType: 'input' },
    { el: emailInput, key: 'email', fn: validateEmail, eventType: 'input' },
    { el: phoneInput, key: 'phone', fn: validatePhone, eventType: 'input' },
    { el: messageInput, key: 'message', fn: validateMessage, eventType: 'input' },
  ];

  fieldValidators.forEach(({ el, key, fn }) => {
    el.addEventListener('blur', () => {
      touchedFields[key] = true;
      fn();
    });

    el.addEventListener('input', () => {
      if (key === 'phone') updatePhoneHelper();
      if (touchedFields[key]) {
        fn();
      }
    });
  });

  agreementCheckbox.addEventListener('change', () => {
    touchedFields.agreement = true;
    validateAgreement();
  });

  // --- Модальне вікно успішної валідації (A11y + клавіатурне керування) ---

  function openSuccessModal() {
    lastFocusedElement = document.activeElement;
    successModal.classList.remove('hidden');
    successModal.classList.add('flex');
    document.body.classList.add('overflow-hidden');
    closeModalBtn.focus();
  }

  function closeSuccessModal() {
    successModal.classList.add('hidden');
    successModal.classList.remove('flex');
    document.body.classList.remove('overflow-hidden');
    if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') {
      lastFocusedElement.focus();
    }
  }

  closeModalBtn.addEventListener('click', closeSuccessModal);

  // Закриття лише при кліку на темний фон (оверлей), а не всередині картки
  successModal.addEventListener('click', (event) => {
    if (event.target === successModal) {
      closeSuccessModal();
    }
  });

  // Закриття клавішею Escape та утримання фокусу (Focus Trap) всередині модалки
  document.addEventListener('keydown', (event) => {
    if (successModal.classList.contains('hidden')) return;

    if (event.key === 'Escape') {
      closeSuccessModal();
    } else if (event.key === 'Tab') {
      event.preventDefault();
      closeModalBtn.focus();
    }
  });

  // --- Обробка події надсилання форми (Submit) ---

  form.addEventListener('submit', (event) => {
    event.preventDefault();

    // Позначаємо всі поля як перевірені
    Object.keys(touchedFields).forEach((key) => {
      touchedFields[key] = true;
    });

    const isNameValid = validateName();
    const isEmailValid = validateEmail();
    const isPhoneValid = validatePhone();
    const isMessageValid = validateMessage();
    const isAgreementValid = validateAgreement();

    const isFormValid =
      isNameValid && isEmailValid && isPhoneValid && isMessageValid && isAgreementValid;

    if (!isFormValid) {
      // Переводимо фокус на перше невалідне поле для зручності з клавіатури та скрінрідерів
      const firstInvalid = form.querySelector('[aria-invalid="true"]');
      if (firstInvalid) firstInvalid.focus();
      return;
    }

    // Блокуємо повторний клік під час скидання
    submitBtn.disabled = true;

    // Очищення форми та скидання візуальних станів
    form.reset();
    if (subjectSelect) subjectSelect.selectedIndex = 0;
    if (phoneHelper) phoneHelper.classList.add('hidden');

    clearFieldState(usernameInput, 'usernameError');
    clearFieldState(emailInput, 'emailError');
    clearFieldState(phoneInput, 'phoneError');
    clearFieldState(messageInput, 'messageError');
    agreementCheckbox.setAttribute('aria-invalid', 'false');

    Object.keys(touchedFields).forEach((key) => {
      touchedFields[key] = false;
    });

    submitBtn.disabled = false;
    openSuccessModal();
  });
});