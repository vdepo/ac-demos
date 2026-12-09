(() => {
  const state = {
    service: 'Плановое ТО',
    day: 'Сегодня',
    time: '13:00',
  };

  const form = document.getElementById('quick-booking-form');
  const bookingWidget = document.getElementById('booking-widget');
  const successBox = document.getElementById('booking-success');
  const errorEl = document.getElementById('widget-error');
  const resetBtn = document.getElementById('reset-widget-btn');

  const previewService = document.getElementById('preview-service');
  const previewDatetime = document.getElementById('preview-datetime');
  const summaryService = document.getElementById('summary-service');
  const summaryDatetime = document.getElementById('summary-datetime');
  const summaryCar = document.getElementById('summary-car');
  const summaryPhone = document.getElementById('summary-phone');

  const carInput = document.getElementById('car-input');
  const phoneInput = document.getElementById('phone-input');

  const serviceButtons = document.querySelectorAll('.option-btn[data-service]');
  const dayButtons = document.querySelectorAll('.day-btn[data-day]');
  const timeButtons = document.querySelectorAll('.slot-btn[data-time]');
  const bookServiceButtons = document.querySelectorAll('[data-book-service]');

  const modal = document.getElementById('callback-modal');
  const modalFormView = document.getElementById('modal-form-view');
  const modalSuccessView = document.getElementById('modal-success-view');
  const modalForm = document.getElementById('modal-callback-form');
  const modalError = document.getElementById('modal-error');
  const modalCar = document.getElementById('modal-car');
  const modalPhone = document.getElementById('modal-phone');

  function isValidPhone(value) {
    const digits = value.replace(/\D/g, '');
    return digits.length >= 10;
  }

  function updatePreview() {
    if (previewService) previewService.textContent = state.service;
    if (previewDatetime) previewDatetime.textContent = `${state.day}, ${state.time}`;
  }

  function selectService(serviceName) {
    serviceButtons.forEach((btn) => {
      const isMatch = btn.dataset.service === serviceName;
      btn.classList.toggle('active', isMatch);
    });
    state.service = serviceName;
    updatePreview();
  }

  serviceButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      if (btn.dataset.service) {
        selectService(btn.dataset.service);
      }
    });
  });

  dayButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      dayButtons.forEach((item) => item.classList.remove('active'));
      btn.classList.add('active');
      state.day = btn.dataset.day || 'Сегодня';
      updatePreview();
    });
  });

  timeButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      timeButtons.forEach((item) => item.classList.remove('active'));
      btn.classList.add('active');
      state.time = btn.dataset.time || '13:00';
      updatePreview();
    });
  });

  bookServiceButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetService = btn.dataset.bookService;
      if (targetService) {
        selectService(targetService);
      }
      if (successBox && form) {
        successBox.hidden = true;
        form.hidden = false;
      }
      if (errorEl) {
        errorEl.hidden = true;
      }
      if (bookingWidget) {
        bookingWidget.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      setTimeout(() => {
        if (carInput) carInput.focus();
      }, 300);
    });
  });

  if (form) {
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      errorEl.hidden = true;

      const car = carInput.value.trim();
      const phone = phoneInput.value.trim();

      if (car.length < 2) {
        errorEl.textContent = 'Укажите марку и модель автомобиля.';
        errorEl.hidden = false;
        carInput.focus();
        return;
      }

      if (!isValidPhone(phone)) {
        errorEl.textContent = 'Введите корректный номер телефона (минимум 10 цифр).';
        errorEl.hidden = false;
        phoneInput.focus();
        return;
      }

      summaryService.textContent = state.service;
      summaryDatetime.textContent = `${state.day}, ${state.time}`;
      summaryCar.textContent = car;
      summaryPhone.textContent = phone;

      form.hidden = true;
      successBox.hidden = false;
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      successBox.hidden = true;
      form.hidden = false;
      form.reset();
      errorEl.hidden = true;
    });
  }

  function openModal() {
    if (!modal) return;
    modalFormView.hidden = false;
    modalSuccessView.hidden = true;
    modalError.hidden = true;
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
    setTimeout(() => {
      if (modalCar) modalCar.focus();
    }, 50);
  }

  function closeModal() {
    if (!modal) return;
    modal.hidden = true;
    document.body.style.overflow = '';
  }

  document.querySelectorAll('[data-open-modal]').forEach((trigger) => {
    trigger.addEventListener('click', openModal);
  });

  document.querySelectorAll('[data-close-modal]').forEach((trigger) => {
    trigger.addEventListener('click', closeModal);
  });

  if (modal) {
    modal.addEventListener('click', (event) => {
      if (event.target === modal) closeModal();
    });
  }

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && modal && !modal.hidden) {
      closeModal();
    }
  });

  if (modalForm) {
    modalForm.addEventListener('submit', (event) => {
      event.preventDefault();
      modalError.hidden = true;

      if (modalCar.value.trim().length < 2) {
        modalError.textContent = 'Укажите марку авто или кратко опишите вопрос.';
        modalError.hidden = false;
        modalCar.focus();
        return;
      }

      if (!isValidPhone(modalPhone.value.trim())) {
        modalError.textContent = 'Введите корректный номер телефона.';
        modalError.hidden = false;
        modalPhone.focus();
        return;
      }

      modalForm.reset();
      modalFormView.hidden = true;
      modalSuccessView.hidden = false;
    });
  }

  updatePreview();
})();
