<?php

declare(strict_types=1);

namespace Drupal\vartheme_bs5_horizonaid;

use Drupal\Core\Render\Element;
use Drupal\Core\Security\TrustedCallbackInterface;

/**
 * Leaves out the parts of a content template that have nothing to show.
 *
 * An empty field takes its heading, its box and its section with it. The
 * Drupal Canvas editor still shows every part.
 */
final class EmptyParts implements TrustedCallbackInterface {

  /**
   * The components that hold other parts, with their slots from last to first.
   */
  private const HOLDERS = [
    'card-text' => ['content'],
    'map' => ['countries', 'content'],
    'section' => ['col_6', 'col_5', 'col_4', 'col_3', 'col_2', 'col_1', 'footer_slot', 'header_slot'],
  ];

  /**
   * The components that have no use without the value of this prop.
   */
  private const CONTENT_PROPS = [
    'button' => 'href',
    'image' => 'media',
    'rich-text' => 'text',
  ];

  /**
   * The rank of content: below the headings, which have the ranks 1 to 6.
   */
  private const CONTENT = 7;

  /**
   * {@inheritdoc}
   */
  public static function trustedCallbacks(): array {
    return ['preRender'];
  }

  /**
   * Leaves out the empty parts of a component, or all of it.
   */
  public static function preRender(array $element): array {
    $holder = self::name($element);
    // The context of a content template ends with its ID: "(node.page.full)".
    if ($element['#is_preview']
      || !isset(self::HOLDERS[$holder])
      || !preg_match('/\(\w+\.\w+\.\w+\)$/', $element['#component_context'])) {
      return $element;
    }

    $slots = &$element['#component']['#slots'];
    $shown = $left_out = FALSE;
    foreach (self::HOLDERS[$holder] as $slot) {
      $parts = $slots[$slot] ?? [];
      $count = count(Element::children($parts));
      if (!$count) {
        continue;
      }
      // Columns stand side by side, the header stands above all of them.
      $is_header = in_array($slot, ['content', 'header_slot'], TRUE);
      $below = match (TRUE) {
        $is_header && $shown => [self::CONTENT, 0],
        $is_header && $left_out => [0, self::CONTENT],
        default => $element['#below'] ?? [0, 0],
      };
      $parts = self::clean($parts, ...$below);
      // An empty column keeps its place beside the next one.
      $keep_place = $shown && str_starts_with($slot, 'col_');
      $slots[$slot] = $parts ?: ['#markup' => $keep_place ? '<div></div>' : ''];
      $left_out = $left_out || count($parts) < $count;
      $shown = $shown || $parts;
    }

    $cache = ['#cache' => $element['#component']['#cache'] ?? []];
    if ($left_out && !$shown) {
      $element['#component'] = $cache;
    }
    elseif ($holder === 'map' && isset($slots['countries']['#markup'])) {
      // Without countries there is no map, only its heading and text.
      $element['#component'] = $slots['content'] + $cache;
    }
    return $element;
  }

  /**
   * Renders the parts of a slot and leaves out the empty ones.
   *
   * It goes from the last part to the first. A heading typed in the template
   * goes when all there is up to the next heading of its level is empty.
   *
   * @param array $parts
   *   The parts of the slot.
   * @param int $content
   *   The rank of the nearest part below that is shown, or 0.
   * @param int $empty
   *   The rank of the highest part that was left out above it, or 0.
   *
   * @return array
   *   The rendered parts.
   */
  private static function clean(array $parts, int $content, int $empty): array {
    $kept = [];
    $gone = FALSE;
    foreach (array_reverse(Element::children($parts)) as $key) {
      $part = $parts[$key];
      $level = self::headingLevel($part);
      $render = $part + ['#below' => [$content, $empty]];
      $html = \Drupal::service('renderer')->render($render);

      if (self::name($part) === 'spacer') {
        // A spacer goes with the part below it.
      }
      elseif (self::isEmpty($part, (string) $html)) {
        $gone = TRUE;
        $empty = self::CONTENT;
      }
      elseif ($level && $content <= $level && $empty > $level) {
        $gone = TRUE;
        $empty = $level;
      }
      else {
        $gone = FALSE;
        $content = $level ?: self::CONTENT;
        $empty = 0;
      }

      if (!$gone) {
        $kept = [$key => ['#markup' => $html]] + $kept;
      }
    }

    // The first part needs no space above it when those above it are gone.
    while ($gone && $kept && self::name($parts[array_key_first($kept)]) === 'spacer') {
      array_shift($kept);
    }
    return $kept;
  }

  /**
   * Gives the name of a component of this theme.
   */
  private static function name(array $part): string {
    return str_replace('vartheme_bs5_horizonaid:', '', $part['#component']['#component'] ?? '');
  }

  /**
   * Gives the level of a heading that is typed in the template, or 0.
   *
   * A heading with the text of a field has the cache tags of that field.
   */
  private static function headingLevel(array $part): int {
    $level = self::name($part) === 'heading' ? (int) ($part['#component']['#props']['level'] ?? 0) : 0;
    $tags = preg_grep('/^config:/', $part['#component']['#cache']['tags'] ?? [], PREG_GREP_INVERT);
    return $level > 1 && !$tags ? $level : 0;
  }

  /**
   * Tells whether a part has nothing to show.
   */
  private static function isEmpty(array $part, string $html): bool {
    $prop = self::CONTENT_PROPS[self::name($part)] ?? NULL;
    // Twig debugging prints comments.
    return ($prop && empty($part['#component']['#props'][$prop])) || trim(preg_replace('/<!--.*?-->/s', '', $html)) === '';
  }

}
