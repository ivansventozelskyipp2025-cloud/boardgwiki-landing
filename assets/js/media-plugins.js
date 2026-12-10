/**
 * Ініціалізація медіакомпонентів та JS-бібліотек (Swiper.js v11, Fancybox v5, Typed.js)
 * Лабораторна робота №10 — Проєкт BoardGwiki
 */

document.addEventListener('DOMContentLoaded', () => {
  // 1. Ініціалізація адаптивного слайдера відгуків Swiper.js
  if (typeof Swiper !== 'undefined' && document.querySelector('.reviews-swiper')) {
    new Swiper('.reviews-swiper', {
      loop: true,
      spaceBetween: 24,
      grabCursor: true,
      autoplay: {
        delay: 3500,
        disableOnInteraction: false,
        pauseOnMouseEnter: true,
      },
      pagination: {
        el: '.swiper-pagination',
        clickable: true,
      },
      navigation: {
        nextEl: '.swiper-button-next',
        prevEl: '.swiper-button-prev',
      },
      breakpoints: {
        320: { slidesPerView: 1 },
        768: { slidesPerView: 2 },
        1024: { slidesPerView: 3 },
      },
    });
  }

  // 2. Ініціалізація модальної галереї зображень Fancybox v5
  if (typeof Fancybox !== 'undefined') {
    Fancybox.bind("[data-fancybox='boardgwiki-gallery']", {
      Carousel: {
        Transition: 'fade',
      },
      Images: {
        Panzoom: {
          maxScale: 3,
        },
      },
    });
  }

  // 3. Ініціалізація ефекту живого друку тексту Typed.js
  if (typeof Typed !== 'undefined' && document.getElementById('typed-slogan')) {
    new Typed('#typed-slogan', {
      strings: [
        'Понад 500 настільних ігор у каталозі BoardGwiki.',
        'Розумний підбір гри під вашу компанію за 1 хвилину.',
        'Щотижневі відкриті ігротеки у центрі Львова.',
      ],
      typeSpeed: 45,
      backSpeed: 25,
      backDelay: 1800,
      loop: true,
    });
  }
});