# MASTER UI/UX DESIGN CHARTER — PAJOUHESHNEGAR

**نسخه سند:** `1.1 (Audited & Grounded)`  
**نام محصول:** پژوهش‌نگار (PajouheshNegar — Premium Research Management Web Application)  
**زبان و جهت:** فارسی (RTL کامل + ایزوله‌سازی LTR برای داده‌های فنی)  
**مبنای الزام‌آور:** مستند نهایی فاز اول (`Phase1_402103203_ArshiaSilsipour.pdf`) و دستورالعمل رسمی فاز دوم درس طراحی وب

---

## تطابق اجرایی سند مادر با پیاده‌سازی و شواهد واقعی QA

> **قاعده صداقت مهندسی:** در جدول زیر میان «پیاده‌سازی در کد/CSS (`PASS_STATIC` / `PASS_CONTRACT`)» و «تأیید اجرایی مرورگر (`PASS_E2E` / `NOT_RUN`)» تفکیک دقیق انجام شده است. هیچ موردی بدون اجرای واقعی مرورگر به‌عنوان `PASS_E2E` معرفی نشده است.

| بخش سند مادر | الزام محوری | وضعیت پیاده‌سازی در کد و وضعیت واقعی آزمون |
|---|---|---|
| بخش ۱ و ۲ | هویت فضایی سه‌بعدی، Glassmorphism چندلایه، هندسه منحنی | پیاده‌سازی‌شده در `tokens.css`، `layout.css`، `components.css` و `pages.css` (`PASS_STATIC`) |
| بخش ۳ | بوم تعاملی Canvas 2D (نه WebGL)، حرکت‌های معنادار و `prefers-reduced-motion` | پیاده‌سازی‌شده در `assets/js/core/spatial-fx.js` با `getContext('2d')`، `IntersectionObserver`، `ResizeObserver` و `visibilitychange` (`PASS_STATIC`؛ آزمون زنده مرورگر: `PASS_E2E` (Chrome 158 Windows)) |
| بخش ۴ و ۵ | حفظ پالت برند فاز اول (`#17324D`, `#2F6690`, `#3A8D9D`, `#343A40`, `#F3F5F7`, `#D9E0E6`, `#FFFFFF`)، Light/Dark و کنتراست WCAG 2.2 AA | پالت مصوب و اصلاح کنتراست `placeholder` و `danger` در `tokens.css` اعمال شده (`PASS_STATIC`)؛ ممیزی زنده کنتراست ۱۹ صفحه × ۲ تم در مرورگر روی Chrome 158 ویندوز با وضعیت `PASS_E2E` (`0` خطا) تأیید شده است |
| بخش ۶ و ۷ | آیکون‌های SVG یکپارچه، لوگوی برند، تایپوگرافی فارسی `Vazirmatn` و ایزوله‌سازی LTR | پیاده‌سازی‌شده در `assets/img/logo.svg`، `favicon.svg` و کلاس `.ltr-code` (`PASS_STATIC`) |
| بخش ۸ تا ۱۱ | App Shell یکپارچه، ۱۹ صفحه HTML، ۱۱ جدول قفل‌شده JSON، ۴ گزارش `R-01..04` | ساختار ۱۹ صفحه، ۱۱ جدول JSON (`75` رکورد، `622` فیلد، `115` FK، `79` قید) و ۳۶ سناریوی منطق کسب‌وکار در Node HTTP تأیید شده‌اند (`PASS_CONTRACT`) |
| بخش ۱۲ و ۱۳ | تفکیک نقش‌ها (`researcher`، `admin`)، حریم خصوصی (404/403) و تفکیک `PHASE3_BACKEND` | منطق گاردهای دسترسی و حریم خصوصی در `test_business_rules.mjs` تأیید شده (`PASS_CONTRACT`)؛ آزمون تعاملی مرورگر (`browser_e2e_rbac_*`): `NOT_RUN`؛ اجرای امنیتی سمت سرور: `PHASE3_BACKEND` |
| بخش ۱۵ تا ۲۰ | واکنش‌گرایی ۱۰ عرض (`1920..360`)، دسترس‌پذیری ۱۸ معیاری و اسکرین‌شات‌های واقعی | قوانین CSS واکنش‌گرا و Focus Trap مودال در کد پیاده‌سازی و در `tests/run_qa_suite.py` تعریف شده‌اند؛ اجرای زنده مرورگر و تولید اسکرین‌شات‌های `tests/screenshots/` روی Chrome 158 ویندوز با وضعیت `PASS_E2E` (`0` خطا) تأیید شده است |
