import { expect, test, type Page } from '@playwright/test';

const book = (page: Page) => page.getByRole('region', { name: /head in the clouds/ });

async function settle(page: Page, view: number) {
  await expect(book(page)).toHaveAttribute('data-view', String(view), { timeout: 10_000 });
  await expect(book(page)).not.toHaveAttribute('data-flipping', { timeout: 10_000 });
}

/** Open the book and step to `view` with the keyboard. */
async function openAt(page: Page, view: number) {
  await page.goto('./');
  await page.getByRole('button', { name: 'Open the book' }).click();
  await settle(page, 1);
  for (let v = 2; v <= view; v++) {
    await page.keyboard.press('ArrowRight');
    await settle(page, v);
  }
}

async function pageRects(page: Page) {
  const box = await book(page).boundingBox();
  if (!box) throw new Error('book not visible');
  const pageW = box.width / 2;
  return { box, pageW, spineX: box.x + pageW, midY: box.y + box.height / 2 };
}

/**
 * Every animation frame, hit-test the middle of each page (with the click zones out of the way) and
 * record any leaf that shouldn't be visible there. Allowed: the resting top leaf, the leaf a flip
 * reveals underneath it, and the leaf that is moving.
 */
async function startWrongPageWatch(page: Page) {
  await page.evaluate(() => {
    const style = document.createElement('style');
    style.textContent = '[data-testid^="hit-"] { pointer-events: none !important; }';
    document.head.append(style);
    const w = window as unknown as { __wrong: string[]; __stop: boolean };
    w.__wrong = [];
    w.__stop = false;
    const el = document.querySelector<HTMLElement>('section[aria-roledescription="book"]');
    if (!el) return;
    const tick = () => {
      if (w.__stop) return;
      const r = el.getBoundingClientRect();
      const v = Number(el.dataset.view);
      const live = el.querySelector<HTMLElement>('[data-live]')?.dataset.leaf;
      const liveN = live === undefined ? null : Number(live);
      const leafAt = (x: number) => {
        const hit = document.elementFromPoint(x, r.top + r.height / 2)?.closest<HTMLElement>('[data-leaf]');
        return hit ? Number(hit.dataset.leaf) : null;
      };
      const right = leafAt(r.left + r.width * 0.75);
      const left = leafAt(r.left + r.width * 0.25);
      if (right !== null && right !== liveN && right !== v && right !== v + 1)
        w.__wrong.push(`right ${right} @${v}`);
      if (left !== null && left !== liveN && left !== v - 1 && left !== v - 2)
        w.__wrong.push(`left ${left} @${v}`);
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
}

async function stopWrongPageWatch(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const w = window as unknown as { __wrong: string[]; __stop: boolean };
    w.__stop = true;
    return w.__wrong;
  });
}

test('fast flipping both ways never shows a wrong page and lands on the right spread', async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, 'two-page layout; single pages are covered in mobile.spec');
  await openAt(page, 3);
  await startWrongPageWatch(page);

  // Hammer forward: one flip runs, one more queues, the rest are dropped (PLAN.md 8).
  for (let i = 0; i < 8; i++) {
    await page.keyboard.press('ArrowRight');
    await page.waitForTimeout(60);
  }
  await settle(page, 5);

  // Then mash the left page and the right page alternately.
  const { spineX, pageW, midY } = await pageRects(page);
  for (let i = 0; i < 6; i++) {
    await page.mouse.click(spineX - pageW / 2, midY);
    await page.waitForTimeout(90);
  }
  await expect(book(page)).not.toHaveAttribute('data-flipping', { timeout: 10_000 });
  for (let i = 0; i < 6; i++) {
    await page.mouse.click(i % 2 ? spineX - pageW / 2 : spineX + pageW / 2, midY);
    await page.waitForTimeout(120);
  }
  await expect(book(page)).not.toHaveAttribute('data-flipping', { timeout: 10_000 });

  expect(await stopWrongPageWatch(page)).toEqual([]);

  // At rest the top faces are exactly the derived ones for the view.
  const view = Number(await book(page).getAttribute('data-view'));
  const visible = book(page).locator('[data-face]:not([aria-hidden])');
  await expect(visible).toHaveCount(2);
  await expect(book(page).locator(`[data-leaf="${view}"]`)).toHaveAttribute('data-turned', 'false');
  await expect(book(page).locator(`[data-leaf="${view - 1}"]`)).toHaveAttribute('data-turned', 'true');
});

test('dragging past halfway turns the page; a short drag springs back', async ({ page }) => {
  await openAt(page, 2);
  const { spineX, pageW, midY } = await pageRects(page);
  const grab = spineX + pageW - 6; // inside the outer drag strip

  // Short, slow drag: springs back.
  await page.mouse.move(grab, midY);
  await page.mouse.down();
  await page.mouse.move(grab - pageW * 0.4, midY, { steps: 20 });
  await expect(book(page)).toHaveAttribute('data-flipping', 'drag');
  await page.waitForTimeout(150); // let the pointer stop so release speed is ~0
  await page.mouse.up();
  await settle(page, 2);

  // Drag across the spine: commits.
  await page.mouse.move(grab, midY);
  await page.mouse.down();
  await page.mouse.move(spineX - pageW * 0.5, midY, { steps: 25 });
  await page.waitForTimeout(150);
  await page.mouse.up();
  await settle(page, 3);

  // Drag the left page back across: commits backwards.
  await page.mouse.move(spineX - pageW + 6, midY);
  await page.mouse.down();
  await page.mouse.move(spineX + pageW * 0.5, midY, { steps: 25 });
  await page.waitForTimeout(150);
  await page.mouse.up();
  await settle(page, 2);
});

test.describe('timing-sensitive', () => {
  // Speed comes from real event timestamps; on a busy test machine synthetic moves can arrive too slowly
  // to count as a flick. Retry rather than loosen the 500px/s rule.
  test.describe.configure({ retries: 2 });

  test('a quick flick from the edge turns the page even before halfway', async ({ page, isMobile }) => {
    await openAt(page, 2);
    const { box, spineX, pageW, midY } = await pageRects(page);
    const grab = spineX + pageW - 6;
    await page.mouse.move(grab, midY);
    await page.mouse.down();
    // ~110px in three events, still short of halfway (pageRects halves the box, but on a phone the box is one
    // page). Shorter steps let a busy test machine stretch them below the 500px/s rule.
    const dist = Math.min(110, (isMobile ? box.width : pageW) * 0.45);
    await page.mouse.move(grab - dist, midY, { steps: 3 }); // fast: 3 events
    await page.mouse.up();
    await settle(page, 3);
  });
});

test('hovering the bottom corner lifts the page, leaving lays it back down', async ({ page, isMobile }) => {
  test.skip(isMobile, 'hover only');
  await openAt(page, 2);
  const { box, spineX, pageW } = await pageRects(page);
  await page.mouse.move(spineX + pageW - 8, box.y + box.height - 8);
  const live = book(page).locator('[data-live]');
  await expect(live).toHaveAttribute('data-leaf', '2');
  await expect(live).not.toHaveCSS('transform', 'none');
  await page.mouse.move(spineX + pageW / 2, box.y - 40); // off the book
  await expect(live).toHaveCount(0);
  await expect(book(page)).toHaveAttribute('data-view', '2');
});

test('stack edges follow the pages on each side (not on the v3 desk)', async ({ page, isMobile }) => {
  test.skip(isMobile, 'two-page layout; single pages are covered in mobile.spec');
  // Layout v3 (desktop) has no page-edge stacks: the blue frame stands in for the book's thickness.
  await openAt(page, 1);
  if (await book(page).getAttribute('data-desk')) {
    await expect(book(page).locator('[data-layers]')).toHaveCount(0);
    return;
  }
  await openAt(page, 1);
  const left = book(page).locator('[data-layers]').first();
  const right = book(page).locator('[data-layers]').last();
  const before = [
    Number(await left.getAttribute('data-layers')),
    Number(await right.getAttribute('data-layers')),
  ];
  for (let v = 2; v <= 8; v++) {
    await page.keyboard.press('ArrowRight');
    await settle(page, v);
  }
  const after = [
    Number(await left.getAttribute('data-layers')),
    Number(await right.getAttribute('data-layers')),
  ];
  expect(after[0]).toBeGreaterThan(before[0] ?? 0);
  expect(after[1]).toBeLessThan(before[1] ?? 0);
});

test('drag frame times (logged; check the real number in Chrome DevTools)', async ({ page, isMobile }) => {
  // Opt-in: timing is only meaningful alone. PERF=1 npx playwright test -g "frame times" --project=desktop --workers=1
  test.skip(!process.env.PERF || isMobile, 'set PERF=1 and run alone with --workers=1');
  await openAt(page, 2);
  const { spineX, pageW, midY } = await pageRects(page);
  await page.evaluate(() => {
    const w = window as unknown as { __frames: number[]; __rec: boolean };
    w.__frames = [];
    w.__rec = true;
    let last = performance.now();
    const tick = (t: number) => {
      w.__frames.push(t - last);
      last = t;
      if (w.__rec) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
  await page.mouse.move(spineX + pageW - 6, midY);
  await page.mouse.down();
  await page.mouse.move(spineX - pageW + 20, midY, { steps: 90 });
  await page.mouse.up();
  await settle(page, 3);
  const frames = await page.evaluate(() => {
    const w = window as unknown as { __frames: number[]; __rec: boolean };
    w.__rec = false;
    return w.__frames.slice(2).sort((a, b) => a - b);
  });
  const p = (q: number) => frames[Math.min(frames.length - 1, Math.floor(frames.length * q))] ?? 0;
  console.log(
    `drag frames: n=${frames.length} median=${p(0.5).toFixed(1)}ms p95=${p(0.95).toFixed(1)}ms max=${p(1).toFixed(1)}ms`,
  );
  // Headless sanity bound only: tail frames vary a lot headless. The real 60fps check is Chrome DevTools.
  expect(p(0.5)).toBeLessThan(20);
});
