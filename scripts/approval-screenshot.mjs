import { writeFile } from 'node:fs/promises';

const hosts = new Set([
  '127.0.0.1', 'localhost', '4utreeservicellc.com', 'www.4utreeservicellc.com',
  'fonts.googleapis.com', 'fonts.gstatic.com', 'maps.gstatic.com', 'maps.googleapis.com',
]);

export function allowApprovalRequest(request) {
  const { hostname, pathname } = new URL(request.url());
  if (!['GET', 'HEAD'].includes(request.method())) return false;
  return hosts.has(hostname) || (hostname === 'www.google.com' && pathname === '/maps/embed');
}

// Check the exact PNG that will be filed. The HQ badge, frame and map controls
// can all be present while the roads underneath are missing.
async function mapDetail(page, png, box) {
  return page.evaluate(async ({ encoded, box }) => {
    const bytes = Uint8Array.from(atob(encoded), ch => ch.charCodeAt(0));
    const bitmap = await createImageBitmap(new Blob([bytes], { type: 'image/png' }));
    const canvas = document.createElement('canvas');
    canvas.width = 150;
    canvas.height = 150;
    const context = canvas.getContext('2d', { willReadFrequently: true });
    context.drawImage(bitmap, box.x + 0.08 * box.width, box.y + 0.25 * box.height,
      box.width * 0.84, box.height * 0.60, 0, 0, 150, 150);
    bitmap.close();
    let detailed = 0;
    for (let y = 0; y < 150; y += 50) {
      for (let x = 0; x < 150; x += 50) {
        const { data } = context.getImageData(x, y, 50, 50);
        let sum = 0, squares = 0;
        for (let i = 0; i < data.length; i += 4) {
          const light = (data[i] + data[i + 1] + data[i + 2]) / 3;
          sum += light;
          squares += light * light;
        }
        if (squares / 2500 - (sum / 2500) ** 2 > 9) detailed++;
      }
    }
    return detailed;
  }, { encoded: png.toString('base64'), box });
}

export async function captureApprovalScreenshot(page, destination, { map, timeout = 20000 } = {}) {
  const viewport = page.viewportSize();
  await page.evaluate(() => document.fonts.ready);
  await page.waitForFunction(() => [...document.images].every(image => {
    const rect = image.getBoundingClientRect();
    const inView = rect.width && rect.height && rect.right > 0 && rect.left < innerWidth &&
      rect.bottom > 0 && rect.top < innerHeight;
    return !inView || (image.complete && image.naturalWidth > 0);
  }), null, { timeout });

  if (!map) {
    await page.screenshot({ path: destination, scale: 'css' });
    return;
  }

  const frame = await (await map.elementHandle({ timeout })).contentFrame();
  if (!frame) throw new Error('Missing embedded map document');
  await frame.waitForFunction(() => {
    if (/unusual traffic|verify you are human|not a robot/i.test(document.body?.innerText || ''))
      throw new Error('Map unavailable to signed-out visitors');
    return [...document.images].some(image => {
      const box = image.getBoundingClientRect();
      return /StaticMapService\.GetMapImage|\/vt(?:\/|\?)/.test(image.currentSrc) &&
        image.complete && image.naturalWidth >= 128 && box.width >= 128 && box.height >= 128;
    }) || [...document.querySelectorAll('canvas')].some(c => c.width >= 256 && c.height >= 256);
  }, null, { timeout });

  const deadline = Date.now() + timeout;
  do {
    const box = await map.boundingBox();
    if (!box || box.width < 128 || box.height < 128 || box.x < 0 || box.y < 0 ||
        box.x + box.width > viewport.width + 1 || box.y + box.height > viewport.height + 1) {
      throw new Error('The map must be framed within the approval viewport');
    }
    const png = await page.screenshot({ scale: 'css' });
    const detailedPatches = await mapDetail(page, png, box);
    if (detailedPatches >= 6) {
      await writeFile(destination, png);
      return { box, detailedPatches, sampledPatches: 9 };
    }
    await page.waitForTimeout(200);
  } while (Date.now() < deadline);
  throw new Error('Map tiles did not paint across the captured map');
}
