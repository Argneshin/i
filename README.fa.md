<div dir="rtl" align="center">

<img src="public/logo.png" width="96" alt="DevParsi" />

# DevParsi

**صفحه‌ی لینک شخصی خودت؛ متحرک، رایگان، روی کلودفلر و فقط با یک فایل تنظیمات.**

[English](README.md)

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/Argneshin/i)

<img src="docs/preview-fa.png" alt="پیش‌نمایش" />

</div>

<div dir="rtl">

سایت شخصی من روی یک Cloudflare Worker با فایل‌های استاتیک. بدون فریم‌ورک و بدون مرحلهٔ بیلد. با دکمه‌ی بالا نسخه‌ی خودت را دیپلوی کن و `site.config.js` را تغییر بده.

## چه چیزهایی دارد؟

- صفحهٔ اصلی لینک‌در-بیو با تم سفید مرواریدی و سبز پاستیلی: عکس پروفایل، کارت‌های شبکه‌های اجتماعی با عدد زنده، آخرین ویدیوها، نوشته‌ها، پروژهٔ منتخب، نقشهٔ بازدیدکننده‌ها، نکتهٔ روز لینوکس و دفتر یادگاری.
- صفحهٔ **محصولات نمایشی** (`/shop`): کارت محصول‌هایی که فقط به فروشگاه بیرونی لینک می‌دهند. خرید، سبد و پرداخت در این سایت وجود ندارد.
- پروژه‌ها (`/projects`) و وبلاگ (`/blog`، `/blog/<slug>`، `/blog/feed.xml`) همراه نسخهٔ مارک‌داون (`/*.md`) و RSS. محتوا در KV با کلید `content:v1` ذخیره می‌شود.
- پنل مدیریت خصوصی در `/admin` (احراز هویت Basic، رمز `STATS_PASSWORD`، نام کاربری دلخواه).
- دفتر یادگاری، ترمینال، بازی مار + جدول رکورد + دستاوردها، کارت بازدیدکننده، کد QR، کپی لینک، کرهٔ زمین، ربات تلگرام، اورلی OBS، سوییچ فارسی/انگلیسی، سطوح SEO و ایجنت (MCP، OpenAPI، `/llms.txt`، نقشهٔ سایت).
- تب پرداخت‌ها در `/admin?tab=payments` فقط گزارش IPN نکست‌پی‌منتس (`/api/nowpayments-ipn`) را نشان می‌دهد. فروش در سایت حذف شده است.

## صفحه‌ها

| مسیر | توضیح |
|---|---|
| `/` | صفحهٔ اصلی (`?lang=en` برای انگلیسی) |
| `/projects`، `/blog`، `/blog/<slug>` | صفحه‌های محتوا، همراه نسخهٔ `.md` |
| `/shop` | کارت‌های محصول نمایشی با لینک بیرونی (نسخهٔ متنی: `/shop.md`) |
| `/about`، `/contact`، `/privacy`، `/entities`، `/developers`، `/stats` | صفحه‌های اطلاعاتی |
| `/admin` | پنل مدیریت خصوصی |
| `/overlay` | اورلی OBS |
| `/pricing` | حذف شد (۴۰۴)؛ محصولات نمایشی در `/shop` هستند |

## پنل مدیریت

`/admin` را باز کن و رمز `STATS_PASSWORD` را وارد کن. تب‌ها:

- **نمای کلی** — شمارنده‌ها و لینک‌های سریع.
- **پروفایل** — ویرایش نام، تگ‌لاین، متن درباره، شناسه‌های شبکه‌های اجتماعی، لینک‌ها و پرسش‌های متداول. در KV با کلید `content:v1.profile` ذخیره می‌شود و روی `site.config.js` اعمال می‌گردد. دکمهٔ «بازنشانی» تغییرات را پاک می‌کند.
- **محصولات نمایشی** — نام، توضیح، برچسب قیمت، لینک بیرونی (https)، فعال بودن و محصول منتخب. بدون فیلد خرید.
- **پروژه‌ها**، **نوشته‌ها** — ساخت، ویرایش، انتشار/پیش‌نویس و حذف.
- **پرداخت‌ها** — گزارش IPN نکست‌پی‌منتس (فقط خواندنی).
- **دفتر یادگاری** — حذف پیام‌ها.
- **پشتیبان‌گیری** — دانلود بکاپ JSON و بازگردانی دو مرحله‌ای.
- **تبلیغ** — بنر پایین صفحه.
- **راهنما** — یادداشت‌ها.

## محصولات نمایشی (`/shop`)

در KV با کلید `shop:v1` ذخیره می‌شوند:

```json
{ "products": [ { "id": "p1", "name": { "fa": "…", "en": "…" }, "desc": { "fa": "…", "en": "…" }, "priceLabel": "رایگان", "url": "https://example.com", "active": true } ], "featuredId": "p1" }
```

کارت‌ها فقط `url` را در تب جدید باز می‌کنند. `/shop2` با کد ۳۰۱ به `/shop` می‌رود.

## راه‌اندازی

### گزینهٔ ۱: یک‌کلیکی (بدون ترمینال)

به یک حساب رایگان [Cloudflare](https://dash.cloudflare.com/sign-up) و یک حساب [GitHub](https://github.com/signup) نیاز داری.

1. دکمه‌ی **Deploy to Cloudflare** را بالای صفحه بزن و مرحله‌ها را برو. خودش پروژه را توی گیت‌هابت کپی می‌کند، فضای ذخیره‌سازی را می‌سازد و سایت را بالا می‌آورد.
2. وقتی رمز `STATS_PASSWORD` را خواست، یک رمز بلند انتخاب کن.
3. مخزن جدید را در گیت‌هاب **خودت** باز کن → `site.config.js` → آیکون مداد → نام، حساب‌ها و لینک‌های خودت را بگذار → **Commit changes**.
4. حدود یک دقیقه صبر کن و سایتت را باز کن. هر کامیت دوباره دیپلوی می‌شود.

### گزینهٔ ۲: ترمینال

به Node.js نسخهٔ ۲۲ یا جدیدتر و یک حساب رایگان Cloudflare نیاز داری.

```bash
# نسخهٔ خودت از مخزن را فورک یا کلون کن
npm install
# site.config.js را ویرایش کن، بعد http://localhost:8787 را باز کن
npm run dev
# بررسی پیش از انتشار
npm run check
npm test
# انتشار آنلاین (بار اول ورود Cloudflare را می‌خواهد)
npm run deploy
# رمز /admin و /stats (حداقل ۱۰ کاراکتر)
npx wrangler secret put STATS_PASSWORD
```

دامنهٔ دلخواه را در داشبورد Cloudflare تنظیم کن: **Workers & Pages** → ورکر تو → **Settings** → **Domains & Routes** → **Add** → **Custom domain**.

## شخصی‌سازی

| چه چیزی را عوض کنم؟ | کجا |
|---|---|
| نام، متن‌ها، لینک‌ها، زبان‌ها، رنگ‌ها، روشن/خاموش کردن بخش‌ها | [`site.config.js`](site.config.js) — یا تب **پروفایل** در `/admin` |
| لوگو و فاوآیکون | فایل [`public/logo.png`](public) را جایگزین کن (PNG مربعی) و فایل‌های آیکون را هم به‌روز کن |
| تصویر پیش‌نمایش اشتراک‌گذاری | [`public/og.png`](public) (۱۲۰۰×۶۳۰) |
| نکته‌های لینوکس | [`public/tips.js`](public/tips.js) |
| طراحی | [`public/style.css`](public/style.css)، متغیرهای تم در ابتدا |
| ساختار صفحه | [`src/home.html`](src/home.html) |
| رفتار مرورگر | [`public/app.js`](public/app.js) |
| سرور، API و ربات | [`src/worker.js`](src/worker.js) |

افزودن لینک بیرونی در صفحهٔ اصلی:

```js
links: [
  { id: "blog", label: { fa: "وبلاگ", en: "Blog" }, url: "https://example.com", icon: "globe", color: "79,191,146", handle: "" }
]
```

خاموش کردن یک بخش:

```js
sections: { snake: false, map: false, project: false }
```

برنامه‌نویس نیستی؟ پروژه رو بده به یک ابزار هوش مصنوعی (مثل Claude Code یا Cursor) و بگو چی می‌خوای. فایل [`AGENTS.md`](AGENTS.md) پروژه رو براش توضیح می‌ده.

## آپدیت

اگر با یک کلیک دیپلوی کردی، در نسخهٔ خودت این مخزن را به‌عنوان ریموت دوم اضافه کن و مرج کن.

```bash
git remote add upstream https://github.com/Argneshin/i.git
git fetch upstream
git merge upstream/main --allow-unrelated-histories
```

اگه `site.config.js` یا عکس‌ها تداخل داشتن، نسخه‌ی خودت رو نگه دار.

## رمزها

در داشبورد Cloudflare (ورکر → **Settings** → **Variables and Secrets** → نوع **Secret**) یا با `npx wrangler secret put NAME` تنظیم کن. هیچ رمزی را در فایل پروژه نگذار.

| نام | کار |
|---|---|
| `STATS_PASSWORD` | حداقل ۱۰ کاراکتر. `/admin` و `/stats` را باز می‌کند (نام کاربری دلخواه) |
| `NOWPAYMENTS_IPN_SECRET` | تأیید امضای `/api/nowpayments-ipn` |
| `USD_TO_TOMAN` | نرخ جایگزین اختیاری برای دفتر IPN |
| `YOUTUBE_API_KEY` | تعداد دقیق سابسکرایبر و ویدیوها |
| `GITHUB_TOKEN` | سقف بالاتر API گیت‌هاب (بدون دسترسی خاص) |
| `TELEGRAM_BOT_TOKEN`، `TELEGRAM_CHAT_ID` | توکن ربات از [@BotFather](https://t.me/BotFather) و آیدی عددی تو |

برای روشن کردن ربات، دو رمز تلگرام و `STATS_PASSWORD` را بگذار، بعد یک بار `https://YOUR-DOMAIN/api/telegram-setup` را باز کن و وارد شو.

## تست‌ها

```bash
npm run check                     # بررسی‌های ایستا (کانفیگ، جای‌نگهدارها، لینک‌ها)
npm test                          # تست‌های واحد (tests/*.test.mjs)
# تست‌های محلی سرتاسری به ورکر محلی نیاز دارند:
npm run test:seed
npm run dev                       # در ترمینال دیگر
npm run test:integration
npm run test:a11y                 # مرورگرهای playwright لازم است
```

## مشکل‌ها

- **دفتر یادگاری یا آمار ذخیره نمی‌شود:** اتصال KV با نام `STATS_KV` را بررسی کن (Settings → Bindings).
- **عددها خالی‌اند:** حساب باید عمومی باشد و بدون `@` نوشته شود. عددها هر ۳۰ دقیقه به‌روز می‌شوند.
- **صفحه بعد از ویرایش خراب شد:** `npm run check` را اجرا کن. معمولاً یک ویرگول یا کوتیشن جا افتاده است.

## مجوز

استفاده و تغییر آزاد است، **فروش ممنوع**: [PolyForm Noncommercial 1.0.0](LICENSE.md) با [اجازه‌های اضافه](LICENSE-PERMISSIONS.md). فایل‌های مجوز و خطوط کپی‌رایت را نگه دار.

</div>
