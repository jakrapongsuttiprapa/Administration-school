/* ระบบฝ่ายปกครอง — service worker สำหรับ "ติดตั้งเป็นแอป"
 * ตั้งใจให้เรียบง่ายที่สุด: ไม่เก็บอะไรไว้ในเครื่องเลย (ไม่มี cache)
 *  - หน้าเว็บโหลดจากเซิร์ฟเวอร์ใหม่ทุกครั้ง → อัปโหลด index.html ใหม่แล้วทุกเครื่องเห็นทันที
 *  - ข้อมูล (Supabase) ไม่ผ่านไฟล์นี้เลย
 *  - ถ้าเปิดแอปตอนไม่มีเน็ต จะขึ้นหน้าแจ้ง "ไม่มีอินเทอร์เน็ต" แทนหน้าขาว
 */
const OFFLINE_HTML = `<!DOCTYPE html><html lang="th"><head><meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0"><meta name="theme-color" content="#fffcf9">
<title>ไม่มีอินเทอร์เน็ต · ระบบฝ่ายปกครอง</title>
<style>
  *{box-sizing:border-box}html,body{margin:0;height:100%}
  body{font-family:Prompt,Sarabun,system-ui,-apple-system,"Segoe UI",sans-serif;background:#fbf5f2;color:#3b0a1e;
    display:flex;align-items:center;justify-content:center;padding:24px}
  .box{max-width:380px;width:100%;text-align:center;background:#fff;border:1px solid #f3d9cf;border-radius:28px;
    padding:30px 24px 24px;box-shadow:0 18px 40px -26px rgba(76,5,25,.45)}
  .ico{width:70px;height:70px;margin:0 auto 14px;border-radius:22px;display:flex;align-items:center;justify-content:center;
    font-size:34px;background:linear-gradient(135deg,#fde7ef,#f3e8ff)}
  h1{font-size:20px;margin:0 0 8px}p{margin:0 0 6px;font-size:15px;line-height:1.6;color:#6b4452}
  .tip{margin-top:12px;font-size:13px;background:#fff7ed;border:1px solid #fed7aa;color:#9a3412;border-radius:14px;padding:9px 12px}
  button{margin-top:18px;width:100%;border:0;border-radius:16px;padding:13px 16px;font:inherit;font-weight:700;font-size:16px;color:#fff;
    background:linear-gradient(135deg,#db2777,#7c3aed);box-shadow:0 10px 22px -12px rgba(124,58,237,.7);cursor:pointer}
</style></head><body><div class="box">
  <div class="ico" aria-hidden="true">📡</div>
  <h1>ไม่มีอินเทอร์เน็ต</h1>
  <p>ระบบต้องออนไลน์เพื่อดึงและบันทึกข้อมูล</p>
  <p>ต่อ Wi-Fi หรือเปิดเน็ตมือถือ แล้วกดลองใหม่</p>
  <div class="tip">ผลตรวจแต่งกายที่ติ๊กค้างไว้ยังอยู่ในเครื่อง — เปิดห้องเดิมแล้วกด "กู้คืน" ได้</div>
  <button type="button" onclick="location.reload()">↻ ลองใหม่</button>
</div></body></html>`;

self.addEventListener('install', () => { self.skipWaiting(); });

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    try { if (self.registration.navigationPreload) await self.registration.navigationPreload.enable(); } catch (e) {}
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  // ยุ่งเฉพาะ "การเปิดหน้าเว็บ" เท่านั้น — รูป สคริปต์ และการเรียก Supabase ปล่อยให้เบราว์เซอร์จัดการเองตามปกติ
  if (req.mode !== 'navigate' || req.method !== 'GET') return;
  event.respondWith((async () => {
    try { const pre = await event.preloadResponse; if (pre) return pre; } catch (e) {}
    try {
      return await fetch(req);
    } catch (e) {
      return new Response(OFFLINE_HTML, { status: 200, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' } });
    }
  })());
});
