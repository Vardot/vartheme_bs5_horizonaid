/**
 * @file
 * Impressed Card Slider enhancements (Canvas/SDC-safe).
 *
 * Bootstrap has no multi-item-visible slider plugin to drive this, so the
 * track scrolls via plain `scrollBy()`. Progressive enhancement: without
 * JS the track is still a native scrollable/swipeable/keyboard-focusable
 * element (CSS Scroll Snap + `tabindex="0"`), just without the prev/next
 * buttons or disabled-at-the-end state.
 */
((Drupal, once) => {
  function flattenTrackItems(track) {
    Array.prototype.slice
      .call(track.querySelectorAll('.card-impressed'))
      .forEach((item) => {
        if (item.parentElement !== track) {
          track.appendChild(item);
        }
      });
  }

  function stepWidth(track) {
    const first = track.querySelector('.card-impressed');
    if (!first) {
      return track.clientWidth;
    }
    const gap = parseFloat(
      getComputedStyle(track).columnGap || getComputedStyle(track).gap || '0',
    );
    return first.getBoundingClientRect().width + gap;
  }

  // In RTL, scrollLeft starts at 0 and goes negative.
  function scrollByCard(track, direction) {
    const isRtl = window.getComputedStyle(track).direction === 'rtl';
    const left = stepWidth(track) * direction * (isRtl ? -1 : 1);
    track.scrollBy({ left, behavior: 'smooth' });
  }

  // Snapping pulls the row back when the browser scrolls only as far as the
  // focused link needs, so move its whole card. A click must not move the row.
  function showFocusedCard(track, event) {
    const card = event.target.closest('.card-impressed');
    if (!card || !event.target.matches(':focus-visible')) {
      return;
    }
    const frame = track.getBoundingClientRect();
    const box = card.getBoundingClientRect();
    if (box.left < frame.left - 1 || box.right > frame.right + 1) {
      card.scrollIntoView({ block: 'nearest', inline: 'start' });
    }
  }

  function updateControls(track, prevButton, nextButton) {
    const maxScroll = track.scrollWidth - track.clientWidth;
    const position = Math.abs(track.scrollLeft);
    prevButton.disabled = position <= 0;
    nextButton.disabled = position >= maxScroll - 1;
  }

  function initSlider(root) {
    const track = root.querySelector('[data-impressed-card-slider-track]');
    const prevButton = root.querySelector('[data-impressed-card-slider-prev]');
    const nextButton = root.querySelector('[data-impressed-card-slider-next]');
    if (!track || !prevButton || !nextButton) {
      return;
    }

    flattenTrackItems(track);

    prevButton.addEventListener('click', () => scrollByCard(track, -1));
    nextButton.addEventListener('click', () => scrollByCard(track, 1));
    track.addEventListener('focusin', (event) => showFocusedCard(track, event));

    updateControls(track, prevButton, nextButton);
    track.addEventListener('scroll', () =>
      updateControls(track, prevButton, nextButton),
    );
    window.addEventListener('resize', () =>
      updateControls(track, prevButton, nextButton),
    );
  }

  Drupal.behaviors.impressedCardSlider = {
    attach(context) {
      once('impressed-card-slider', '.impressed-card-slider', context).forEach(
        initSlider,
      );
    },
  };
})(Drupal, once);
