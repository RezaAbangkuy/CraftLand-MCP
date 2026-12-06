<div align="center">

# CraftLand MCP

**وكيل MCP شفاف لـ Craftland Studio.**
رحلات ذهاب وإياب أقل. سياق أقل استهلاكًا. جميع الأدوات ما زالت متاحة.

[![CI](https://github.com/RezaAbangkuy/CraftLand-MCP/actions/workflows/ci.yml/badge.svg)](https://github.com/RezaAbangkuy/CraftLand-MCP/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](../../LICENSE)
[![Node](https://img.shields.io/badge/node-%3E%3D20-339933.svg)](../../package.json)
[![MCP](https://img.shields.io/badge/protocol-MCP-6f42c1.svg)](https://modelcontextprotocol.io)

[English](../../README.md) | [Bahasa Indonesia](../../README.id.md) | [Bahasa Melayu](README.ms.md) | [简体中文](README.zh-CN.md) | [日本語](README.ja.md) | **العربية** | [Español](README.es.md) | [Français](README.fr.md) | [Deutsch](README.de.md) | [Português (BR)](README.pt-BR.md) | [Русский](README.ru.md)

</div>

---

<div dir="rtl">

يقع CraftLand MCP بين وكيل الذكاء الاصطناعي الخاص بك وخادم MCP المسمّى `craftland_studio`. يعكس جميع الأدوات والموارد والـ prompts، ويضيف التنفيذ الدفعي والبحث عن الأدوات وذاكرة تخزين مؤقت للقراءة وأدوات للملفات، ليحتاج الوكيل إلى عدد أقل من الطلبات ويستهلك سياقًا أقل.

> هذه ترجمة مختصرة. التوثيق الكامل متوفر بالإنجليزية، وعند وجود اختلاف تُعتمد النسخة الإنجليزية.

## لماذا تستخدمه

| بدون الوكيل | مع CraftLand MCP |
|---|---|
| استدعاء أداة واحد في كل رحلة | `CraftLand_batch` ينفّذ حتى 50 استدعاءً في طلب واحد |
| يحمّل الوكيل 104 مخططات للأدوات ليجد المناسب | `CraftLand_find_tools` يبحث بالكلمات المفتاحية أو بالفئة |
| تتكرر نفس الاستعلامات الثابتة | ذاكرة القراءة المؤقتة تجيب عنها لمدة خمس دقائق |
| تعديل سكربت على القرص يتطلب إغلاق المحرر | `CraftLand_write_asset` يعدّله والمحرر مفتوح |
| الأدوات المدمّرة متاحة دائمًا | `CRAFTLAND_DENY` يخفي الأدوات التي تحددها ويحظرها |

## البدء السريع

```bash
git clone https://github.com/RezaAbangkuy/CraftLand-MCP.git && cd CraftLand-MCP && npm install
claude mcp add craftland -e CRAFTLAND_MCP_URL=http://localhost:PORT/mcp -- node "$(pwd)/src/index.js"
```

استبدل `PORT` بمنفذ خادم Craftland MCP لديك. يتطلب Node.js 20 أو أحدث. استبدل إدخال `craftland_studio` الأصلي بهذا الوكيل حتى لا تظهر الأدوات مرتين.

## الإعدادات

| المتغير | الوظيفة |
|---|---|
| `CRAFTLAND_MCP_URL` | عنوان خادم Craftland MCP (يُجرَّب Streamable HTTP ثم SSE) |
| `CRAFTLAND_MCP_COMMAND` و `CRAFTLAND_MCP_ARGS` | بديل عبر stdio. تكون الأولوية للأمر إذا ضُبط الاثنان |
| `CRAFTLAND_PROJECT_DIR` | مجلد المشروع الذي يحتوي على `Assets/`؛ يفعّل أدوات الملفات |
| `CRAFTLAND_DENY` | أسماء أدوات مفصولة بفواصل ليتم إخفاؤها وحظرها |
| `CRAFTLAND_CACHE_TTL_MS` | الافتراضي `300000`؛ القيمة `0` توقف الذاكرة المؤقتة |
| `CRAFTLAND_TIMEOUT_MS` | الافتراضي `600000` |

## الحالة

يغطي المشروع اختبارات آلية تعمل على خادم upstream تجريبي. لم يتم **بعد** التحقق منه من البداية إلى النهاية على تثبيت حقيقي من Craftland Studio. إذا واجهت مشكلة فيرجى [فتح issue](https://github.com/RezaAbangkuy/CraftLand-MCP/issues).

## التوثيق (بالإنجليزية)

[Configuration](../configuration.md) · [Tool catalog](../tools.md) · [Contributing](../../CONTRIBUTING.md) · [Security](../../SECURITY.md) · [Changelog](../../CHANGELOG.md) · [llms.txt](../../llms.txt)

</div>

---

<div align="center">

رخصة MIT

</div>
