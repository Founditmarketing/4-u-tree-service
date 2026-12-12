import assert from 'node:assert/strict';
import { test } from 'node:test';
import { newViewport, visit } from './browser-site.mjs';

for (const route of ['/services/crane-tree-removal', '/contact?service=crane-tree-removal']) {
  test(`closed service choices fit beside the arrow and can be changed on ${route}`, async () => {
    const { page, ctx } = await newViewport(390);
    try {
      const submissions = [];
      await page.route('**/api/lead', async request => {
        submissions.push(request.request().postDataJSON().fields.service);
        await request.fulfill({ json: { ok: true } });
      });
      await visit(page, route);
      const form = page.locator('main form');
      const field = form.locator('select');
      assert.equal(await field.inputValue(), 'crane-tree-removal');
      for (const width of [390, 320, 360, 430, 768, 1024, 1440]) {
        await page.setViewportSize({ width, height: 844 });
        const clipped = await field.evaluate(select => {
          const style = getComputedStyle(select);
          const box = select.getBoundingClientRect();
          if (box.left < 0 || box.right > innerWidth) return ['field extends past the viewport'];
          const arrow = select.parentElement.querySelector('svg').getBoundingClientRect();
          const start = box.left + select.clientLeft + parseFloat(style.paddingLeft);
          const end = Math.min(arrow.left - 4, box.left + select.clientLeft +
            select.clientWidth - parseFloat(style.paddingRight), innerWidth);
          const probe = document.createElement('span');
          Object.assign(probe.style, { position: 'fixed', visibility: 'hidden', whiteSpace: 'pre',
            font: style.font, letterSpacing: style.letterSpacing, textTransform: style.textTransform });
          document.body.append(probe);
          const clipped = [];
          for (const option of select.options) {
            probe.textContent = option.label;
            if (start < 0 || start + probe.getBoundingClientRect().width > end) clipped.push(option.label);
          }
          probe.remove();
          return clipped;
        });
        assert.deepEqual(clipped, [], `clipped choices at ${width}px: ${clipped.join(', ')}`);
      }
      await page.setViewportSize({ width: 390, height: 844 });
      await field.selectOption('stump-grinding');
      await form.locator('input[type=tel]').fill('2025550143');
      await form.locator('textarea').fill('Local estimate test');
      await form.getByRole('button', { name: /Request my estimate/i }).tap();
      await form.locator('[data-lead-status]').filter({ hasText: /Got it/ }).waitFor();
      assert.deepEqual(submissions, ['Stump Grinding']);
    } finally {
      await ctx.close();
    }
  });
}
