/**
 * @file
 * Behaviors for the Vartheme BS5 Horizonaid theme.
 */

(function ($, Drupal, once) {
  Drupal.behaviors.varthemeBS5Horizonaid = {
    attach() {
      // Vartheme JavaScript behaviors goes here.
    },
  };

  /**
   * Opens external links in a new tab and tells screen readers so.
   *
   * Covers links no component renders: menus, rich text and blocks.
   */
  Drupal.behaviors.varthemeBS5HorizonaidNewTab = {
    attach(context) {
      const notice = Drupal.t('(opens in a new tab)');
      const known = [notice, Drupal.t('new tab'), Drupal.t('new window')].map(
        (words) => words.toLowerCase(),
      );
      const host = window.location.hostname.replace(/^www\./, '');

      once('vartheme-new-tab', 'a[href]', context).forEach((link) => {
        let url;
        try {
          url = new URL(link.href, window.location.href);
        } catch (e) {
          return;
        }
        const external =
          /^https?:$/.test(url.protocol) &&
          url.hostname.replace(/^www\./, '') !== host;
        if (!external && link.getAttribute('target') !== '_blank') {
          return;
        }

        link.setAttribute('target', '_blank');
        link.relList.add('noopener', 'noreferrer');

        // Skip a link that a component, an editor or a module announced already.
        const label = link.getAttribute('aria-label');
        const name = [
          label || link.textContent,
          ...Array.from(link.querySelectorAll('[aria-label]'), (part) =>
            part.getAttribute('aria-label'),
          ),
        ]
          .join(' ')
          .toLowerCase();
        if (known.some((words) => name.includes(words))) {
          return;
        }

        if (label) {
          link.setAttribute('aria-label', `${label} ${notice}`);
          return;
        }
        const hint = document.createElement('span');
        hint.className = 'visually-hidden';
        hint.dataset.newTabHint = '';
        hint.textContent = ` ${notice}`;
        link.appendChild(hint);
      });
    },
  };
})(window.jQuery, window.Drupal, window.once);
