// One-off generator for public/og.png (1200x630 social preview).
// Renders an inline HTML template (defined below) with the repo's Playwright install and screenshots it.
import { chromium } from "playwright";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { writeFileSync, statSync } from "node:fs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const outPath = join(__dirname, "..", "public", "og.png");

const html = /* html */ `
<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  html, body {
    width: 1200px;
    height: 630px;
    overflow: hidden;
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
  }
  .card {
    position: relative;
    width: 1200px;
    height: 630px;
    background-color: #064e3b;
    background-image:
      radial-gradient(circle at 12% -10%, rgba(255,255,255,0.05), transparent 45%),
      radial-gradient(circle at 105% 115%, rgba(0,0,0,0.28), transparent 55%);
  }
  .pattern {
    position: absolute;
    inset: 0;
    background-image: url("data:image/svg+xml,%3Csvg%20xmlns='http://www.w3.org/2000/svg'%20width='96'%20height='96'%20viewBox='0%200%2096%2096'%3E%3Cg%20fill='none'%20stroke='%23d1fae5'%20stroke-opacity='0.07'%20stroke-width='1.5'%3E%3Crect%20x='8'%20y='8'%20width='80'%20height='80'/%3E%3Crect%20x='8'%20y='8'%20width='80'%20height='80'%20transform='rotate(45%2048%2048)'/%3E%3C/g%3E%3C/svg%3E");
    background-repeat: repeat;
    background-size: 96px 96px;
  }
  .star {
    position: absolute;
    right: -110px;
    top: -110px;
    width: 560px;
    height: 560px;
    opacity: 0.10;
  }
  .content {
    position: relative;
    z-index: 2;
    height: 100%;
    display: flex;
    flex-direction: column;
    justify-content: center;
    padding: 0 96px;
  }
  .kicker {
    display: flex;
    align-items: center;
    gap: 14px;
    margin-bottom: 28px;
  }
  .kicker .diamond {
    width: 9px;
    height: 9px;
    background: #c9a227;
    transform: rotate(45deg);
    flex: none;
  }
  .kicker span {
    color: #c9a227;
    font-size: 21px;
    font-weight: 600;
    letter-spacing: 0.16em;
    text-transform: uppercase;
  }
  h1 {
    color: #fffcf4;
    font-size: 118px;
    font-weight: 700;
    letter-spacing: -0.025em;
    line-height: 1;
    margin: 0 0 30px 0;
  }
  .rule {
    width: 84px;
    height: 4px;
    background: #c9a227;
    margin: 0 0 30px 0;
  }
  .tagline {
    color: #d1fae5;
    font-size: 40px;
    font-weight: 500;
    line-height: 1.32;
    max-width: 880px;
    margin: 0 0 26px 0;
  }
  .trust {
    color: #a9c9b8;
    font-size: 25px;
    font-weight: 400;
    letter-spacing: 0.01em;
  }
  .footer {
    position: absolute;
    z-index: 2;
    left: 96px;
    right: 96px;
    bottom: 46px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    border-top: 1px solid rgba(209,250,229,0.18);
    padding-top: 26px;
  }
  .footer .domain {
    color: #f5efdf;
    font-size: 24px;
    font-weight: 600;
    letter-spacing: 0.01em;
  }
  .footer .mazhab {
    color: #7fa08d;
    font-size: 20px;
    font-weight: 400;
  }
</style>
</head>
<body>
  <div class="card">
    <div class="pattern"></div>
    <svg class="star" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
      <g fill="none" stroke="#fffcf4" stroke-width="1.5">
        <rect x="20" y="20" width="160" height="160" />
        <rect x="20" y="20" width="160" height="160" transform="rotate(45 100 100)" />
      </g>
    </svg>
    <div class="content">
      <div class="kicker"><span class="diamond"></span><span>Kalkulator Pusaka Islam</span></div>
      <h1>KiraFaraid</h1>
      <div class="rule"></div>
      <p class="tagline">Kalkulator faraid percuma — jelas, teratur dan mudah difahami.</p>
      <p class="trust">Mengikut mazhab Syafie &middot; Selaras amalan e&#8209;Faraid JAKIM</p>
    </div>
    <div class="footer">
      <span class="domain">faraid.megu.my</span>
      <span class="mazhab">Percuma &middot; Peribadi &middot; Tanpa daftar</span>
    </div>
  </div>
</body>
</html>
`;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await page.setContent(html, { waitUntil: "networkidle" });
const buffer = await page.screenshot({ type: "png" });
writeFileSync(outPath, buffer);
await browser.close();

const stats = statSync(outPath);
console.log(`Wrote ${outPath}`);
console.log(`Size: ${(stats.size / 1024).toFixed(1)} KB`);
