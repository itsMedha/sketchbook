import { expect, test, type Page } from '@playwright/test';
import vol01 from '../../content/vol-01';

const book = (page: Page) => page.getByRole('region', { name: /head in the clouds/ });

async function settle(page: Page, view: number) {
  await expect(book(page)).toHaveAttribute('data-view', String(view), { timeout: 10_000 });
  await expect(book(page)).not.toHaveAttribute('data-flipping', { timeout: 10_000 });
}

async function openAt(page: Page, view: number) {
  await page.goto('./');
  await page.getByRole('button', { name: 'Open the book' }).click();
  await settle(page, 1);
  for (let v = 2; v <= view; v++) {
    await page.keyboard.press('ArrowRight');
    await settle(page, v);
  }
}

/** Views (1-based) of the spreads that have arrows, with their arrows. */
const arrowSpreads = vol01.spreads
  .map((s, i) => ({ view: i + 1, id: s.id, arrows: s.arrows ?? [] }))
  .filter((s) => s.arrows.length > 0);

/** Where each drawn arrow's shaft actually ends, in page coordinates. */
async function arrowTips(page: Page) {
  return page.evaluate(() => {
    const svg = document.querySelector('[data-testid="note-arrows"]') as SVGSVGElement | null;
    if (!svg) return [];
    const origin = svg.getBoundingClientRect();
    return [...svg.querySelectorAll<SVGGElement>('[data-arrow]')].map((g) => {
      const shaft = g.querySelector('path') as SVGPathElement;
      const end = shaft.getPointAtLength(shaft.getTotalLength());
      return { id: g.dataset.arrow ?? '', x: origin.left + end.x, y: origin.top + end.y };
    });
  });
}

test('the notes clear as a flip starts and only fill in once it lands', async ({ page, isMobile }) => {
  test.skip(isMobile, 'phones show the MobileCard instead (mobile.spec)');
  await openAt(page, 1);
  // Desktop v3: the notes are on the right page, the label on the left card.
  const left = page.getByTestId('notes-page');
  await expect(left.locator('[data-note]').first()).toBeVisible();

  // Watch every frame from before the key press (so a slow machine can't make us miss it): while the flip
  // is still running there is a moment with no notes and no label card at all.
  const cleared = page.evaluate(
    () =>
      new Promise<boolean>((resolve) => {
        const start = performance.now();
        const tick = () => {
          const flipping = document.querySelector('[data-flipping="click"]');
          const empty =
            !document.querySelector('[data-testid="notes-page"] [data-note]') &&
            !document.querySelector('[data-testid="label-card"]');
          if (flipping && empty) return resolve(true);
          if (performance.now() - start > 4000) return resolve(false);
          requestAnimationFrame(tick);
        };
        tick();
      }),
  );
  await page.keyboard.press('ArrowRight');
  await expect(book(page)).toHaveAttribute('data-flipping', 'click');
  expect(await cleared).toBe(true);

  await settle(page, 2);
  await expect(left.locator('[data-note]').first()).toBeVisible();
  await expect(page.getByTestId('label-card')).toBeVisible();
});

for (const size of [
  { width: 1100, height: 760 },
  { width: 1440, height: 900 },
  { width: 1920, height: 1080 },
]) {
  test(`arrows land on the right spot at ${size.width}×${size.height}`, async ({ page, isMobile }) => {
    test.skip(isMobile, 'arrows are desktop only');
    await page.setViewportSize(size);
    for (const spread of arrowSpreads) {
      await openAt(page, spread.view);
      await expect(page.locator('[data-arrow]')).toHaveCount(spread.arrows.length, { timeout: 8000 });
      const box = await book(page).boundingBox();
      if (!box) throw new Error('no book');
      const tips = await arrowTips(page);
      for (const arrow of spread.arrows) {
        const pageW = box.width / 2;
        const expected = {
          x: box.x + (arrow.side === 'right' ? pageW : 0) + (arrow.x / 100) * pageW,
          y: box.y + (arrow.y / 100) * box.height,
        };
        const tip = tips.find((t) => t.id === `${spread.id}:${arrow.note}:${arrow.side}`);
        expect(tip, `arrow for ${spread.id}/${arrow.note}`).toBeTruthy();
        expect(Math.hypot((tip?.x ?? 0) - expected.x, (tip?.y ?? 0) - expected.y)).toBeLessThan(2);

        // And it starts just right of its note.
        const note = await page
          .getByTestId('notes-page')
          .locator(`[data-note="${arrow.note}"] [data-note-text]`)
          .boundingBox();
        const start = await page.evaluate((id) => {
          const g = document.querySelector(`[data-arrow="${id}"]`);
          const svg = document.querySelector('[data-testid="note-arrows"]') as SVGSVGElement;
          const p = (g?.querySelector('path') as SVGPathElement).getPointAtLength(0);
          const o = svg.getBoundingClientRect();
          return { x: o.left + p.x, y: o.top + p.y };
        }, tip?.id ?? '');
        expect(note).toBeTruthy();
        // Desktop v3: the arrow leaves the note on the right page from its left edge, heading left.
        if (note) {
          expect(note.x - start.x).toBeGreaterThan(5);
          expect(note.x - start.x).toBeLessThan(15);
          expect(Math.abs(start.y - (note.y + note.height / 2))).toBeLessThan(4);
        }
      }
    }
  });
}

test('arrows follow the page when the window is resized', async ({ page, isMobile }) => {
  test.skip(isMobile, 'arrows are desktop only');
  const spread = arrowSpreads[0];
  if (!spread) test.skip(true, 'no arrows in the content');
  await page.setViewportSize({ width: 1440, height: 900 });
  await openAt(page, spread?.view ?? 1);
  await expect(page.locator('[data-arrow]').first()).toBeAttached({ timeout: 8000 });
  const before = (await arrowTips(page))[0];

  await page.setViewportSize({ width: 1200, height: 800 });
  await page.waitForTimeout(300);
  const box = await book(page).boundingBox();
  const arrow = spread?.arrows[0];
  if (!box || !arrow) throw new Error('missing');
  const pageW = box.width / 2;
  const expected = {
    x: box.x + (arrow.side === 'right' ? pageW : 0) + (arrow.x / 100) * pageW,
    y: box.y + (arrow.y / 100) * box.height,
  };
  const after = (await arrowTips(page))[0];
  expect(after?.x).not.toBeCloseTo(before?.x ?? 0, 0);
  expect(Math.hypot((after?.x ?? 0) - expected.x, (after?.y ?? 0) - expected.y)).toBeLessThan(2);
});

test('no arrows on phones: the notes are on the card instead', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'phone only');
  const spread = arrowSpreads[0];
  await page.goto(`./#/p/${spread?.view ?? 1}`);
  await expect(page.getByTestId('mobile-card').locator('[data-note]').first()).toBeVisible();
  await page.waitForTimeout(1500);
  await expect(page.locator('[data-arrow]')).toHaveCount(0);
});

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });

  test('notes and arrows appear at once after the flip', async ({ page, isMobile }) => {
    test.skip(isMobile, 'phones show the MobileCard instead (mobile.spec)');
    const spread = arrowSpreads[0];
    await openAt(page, spread?.view ?? 1);
    // No per-letter tspans: the note is plain text straight away.
    const text = page.getByTestId('notes-page').locator('[data-note-text]').first();
    await expect(text).toBeVisible();
    expect(await text.locator('tspan').count()).toBe(0);
    // No write-on to wait for; the generous timeout only covers a busy test machine.
    if (!isMobile) await expect(page.locator('[data-arrow]').first()).toBeAttached({ timeout: 3000 });
  });
});
