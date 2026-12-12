import assert from 'node:assert/strict';
import { mkdtemp, readFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { newViewport } from './browser-site.mjs';
import { allowApprovalRequest, captureApprovalScreenshot } from '../scripts/approval-screenshot.mjs';

test('approval capture admits the public embed and map image', () => {
  const request = (url, method = 'GET') => ({ url: () => url, method: () => method });
  assert.ok(allowApprovalRequest(request('https://www.google.com/maps/embed?q=Fort+Payne')));
  assert.ok(allowApprovalRequest(request('https://maps.googleapis.com/maps/api/js/StaticMapService.GetMapImage')));
  assert.equal(allowApprovalRequest(request('https://www.4utreeservicellc.com/api/lead', 'POST')), false);
});

test('a decoded blank map cannot replace a shot; a painted map can', async () => {
  const { page, ctx } = await newViewport(390);
  const dir = await mkdtemp(path.join(os.tmpdir(), '4u-approval-'));
  const file = path.join(dir, 'map.png');
  try {
    await page.setContent('<meta name="viewport" content="width=device-width,initial-scale=1"><iframe style="width:300px;height:300px" srcdoc="<canvas width=300 height=300></canvas>"></iframe>');
    const map = page.locator('iframe');
    await assert.rejects(captureApprovalScreenshot(page, file, { map, timeout: 600 }), /did not paint/);
    await assert.rejects(readFile(file), { code: 'ENOENT' });
    await page.frameLocator('iframe').locator('canvas').evaluate(canvas => {
      const context = canvas.getContext('2d');
      for (let y = 0; y < canvas.height; y += 15) {
        context.fillRect(0, y, canvas.width, 3);
      }
    });
    const proof = await captureApprovalScreenshot(page, file, { map });
    assert.equal(proof.detailedPatches, 9);
    const painted = await readFile(file);
    await page.frameLocator('iframe').locator('canvas').evaluate(canvas => canvas.remove());
    await assert.rejects(captureApprovalScreenshot(page, file, { map, timeout: 500 }), /Timeout/);
    assert.deepEqual(await readFile(file), painted);
  } finally { await ctx.close(); }
});
