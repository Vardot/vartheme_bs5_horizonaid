/**
 * @file
 * Accordion Block toggle behavior.
 *
 * Replaces Bootstrap's Collapse plugin: expand/collapse is a single class
 * toggle (`is-expanded`) so the CSS grid-template-rows height animation in
 * accordion-block.scss can run without JS measuring pixel heights. Opening an
 * item collapses the other open items of its group: the ancestor with the id in
 * the header's `data-accordion-parent`, or else the accordion container with
 * `data-accordion-single`. Items whose `data-accordion-allow-multiple` is "true"
 * are left alone.
 */

((Drupal, once) => {
  function setExpanded(item, header, expanded) {
    item.classList.toggle('is-expanded', expanded);
    header.setAttribute('aria-expanded', expanded ? 'true' : 'false');
    const wrapper = item.querySelector('.accordion-block__body-wrapper');
    if (wrapper) {
      wrapper.setAttribute('aria-hidden', expanded ? 'false' : 'true');
    }
  }

  function collapseGroupSiblings(item, group) {
    group
      .querySelectorAll('.accordion-block.is-expanded')
      .forEach((sibling) => {
        // An accordion inside an item stays as it is.
        if (sibling.contains(item) || item.contains(sibling)) {
          return;
        }
        const siblingHeader = sibling.querySelector('.accordion-block__header');
        if (
          !siblingHeader ||
          siblingHeader.getAttribute('data-accordion-allow-multiple') === 'true'
        ) {
          return;
        }
        setExpanded(sibling, siblingHeader, false);
      });
  }

  Drupal.behaviors.varthemeBs5HorizonaidAccordionBlock = {
    attach(context) {
      once(
        'varthemeBs5HorizonaidAccordionBlock',
        '.accordion-block__header',
        context,
      ).forEach((header) => {
        header.addEventListener('click', () => {
          const item = header.closest('.accordion-block');
          if (!item) {
            return;
          }

          const nowExpanded = !item.classList.contains('is-expanded');
          if (nowExpanded) {
            const groupId = header.getAttribute('data-accordion-parent');
            // An item in a slot is rendered without the values of its container.
            const group = groupId
              ? document.getElementById(groupId)
              : item.parentElement.closest('.accordion[data-accordion-single]');
            const allowMultiple =
              header.getAttribute('data-accordion-allow-multiple') === 'true';
            if (group && !allowMultiple) {
              collapseGroupSiblings(item, group);
            }
          }

          setExpanded(item, header, nowExpanded);
        });
      });
    },
  };
})(Drupal, once);
