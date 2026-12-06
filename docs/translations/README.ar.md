<div align="center">

# CraftLand MCP

**وكيل MCP شفاف لـ Craftland Studio.**
رحلات ذهاب وإياب أقل. سياق أقل استهلاكًا. جميع الأدوات ما زالت متاحة.

[![CI](https://github.com/RezaAbangkuy/CraftLand-MCP/actions/workflows/ci.yml/badge.svg)](https://github.com/RezaAbangkuy/CraftLand-MCP/actions/workflows/ci.yml)
[![License: Apache 2.0](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](../../LICENSE)
[![Node](https://img.shields.io/badge/node-%3E%3D20-339933.svg)](../../package.json)
[![MCP](https://img.shields.io/badge/protocol-MCP-6f42c1.svg)](https://modelcontextprotocol.io)

[English](../../README.md) | [Bahasa Indonesia](../../README.id.md) | [Bahasa Melayu](README.ms.md) | [简体中文](README.zh-CN.md) | [日本語](README.ja.md) | **العربية** | [Español](README.es.md) | [Français](README.fr.md) | [Deutsch](README.de.md) | [Português (BR)](README.pt-BR.md) | [Русский](README.ru.md)

</div>

---

<div dir="rtl">

يقع CraftLand MCP بين وكيل الذكاء الاصطناعي الخاص بك وخادم MCP المسمّى `craftland_studio`. يعكس جميع الأدوات والموارد والـ prompts، ويضيف التنفيذ الدفعي والبحث عن الأدوات وذاكرة تخزين مؤقت للقراءة وأدوات للملفات وتشخيص وحدة التحكم (console)، ليحتاج الوكيل إلى عدد أقل من الطلبات ويستهلك سياقًا أقل.

> مشروع مجتمعي. CraftLand MCP ليس منتجًا رسميًا من Garena، وليس تابعًا لـ Garena ولا معتمدًا منها.

> هذه ترجمة مختصرة. التوثيق الكامل متوفر بالإنجليزية، وعند وجود اختلاف تُعتمد النسخة الإنجليزية.

## لماذا تستخدمه

| بدون الوكيل | مع CraftLand MCP |
|---|---|
| استدعاء أداة واحد في كل رحلة | `CraftLand_batch` ينفّذ حتى 50 استدعاءً في طلب واحد |
| يحمّل الوكيل مخططات الأدوات الـ 104 كلها ليجد المناسب | `CraftLand_find_tools` يبحث بالكلمات المفتاحية أو بالفئة |
| تتكرر نفس الاستعلامات الثابتة | ذاكرة القراءة المؤقتة تجيب عنها لمدة خمس دقائق، وأي عملية كتابة تفرّغها |
| تعديل سكربت على القرص يتطلب إغلاق المحرر | `CraftLand_write_asset` يحفظ وينسخ احتياطيًا ويكتب ويحدّث ويتحقق والمحرر مفتوح |
| يصعب التراجع عن تعديل خاطئ | تُحفظ النسخة السابقة احتياطيًا (تُحتفظ بآخر 50) و`CraftLand_restore_asset` يعيدها |
| تتغير الملفات بعد `git pull` | `CraftLand_sync_assets` يعثر عليها ويحدّثها باستدعاء واحد |
| البحث عن مكان استخدام شيء ما | `CraftLand_search_assets` يعيد الملف ورقم السطر |
| معرفة سبب تعطل اللعبة | `CraftLand_diagnose` يبني المشروع ويقرأ وحدة التحكم ويجمع الرسائل المتكررة ويعرض سطر المصدر الذي يشير إليه كل خطأ |
| الأدوات المدمّرة متاحة دائمًا | `CRAFTLAND_DENY` يخفي الأدوات التي تحددها ويحظرها، وكذلك داخل `CraftLand_batch` |

## البدء السريع

يتطلب Node.js 20 أو أحدث وgit. لا حاجة إلى clone ولا إلى `npm install`. استبدل `PORT` بمنفذ خادم Craftland MCP لديك.

```bash
# 1. تحقق من الاتصال (يملأ أيضًا ذاكرة npx المؤقتة ليكون أول تشغيل في العميل أسرع)
CRAFTLAND_MCP_URL=http://localhost:PORT/mcp npx -y github:RezaAbangkuy/CraftLand-MCP doctor

# 2. أضفه إلى العميل لديك (مثال: Claude Code)
claude mcp add craftland --scope user -e CRAFTLAND_MCP_URL=http://localhost:PORT/mcp -- npx -y github:RezaAbangkuy/CraftLand-MCP
```

استبدل إدخال `craftland_studio` الأصلي بهذا الوكيل حتى لا تظهر الأدوات مرتين. للعملاء الآخرين (Codex وCursor وVS Code وغيرها) راجع [قسم Setup في README الإنجليزي](../../README.md#setup).

### اطلب من الذكاء الاصطناعي تثبيته

لا تريد تعديل ملفات الإعدادات يدويًا؟ الصق هذا الـ prompt في وكيل الذكاء الاصطناعي لديك (Claude Code أو Codex أو Cursor ...) وسيتولى الإعداد نيابةً عنك.

```text
ثبّت CraftLand MCP على جهازي.
المستودع: https://github.com/RezaAbangkuy/CraftLand-MCP

طريقة العمل
- نفّذ بنفسك إن استطعت. وإلا فأرشدني خطوة واحدة في كل رسالة.
- أجب باختصار. وطابق الأوامر مع نظام التشغيل لديّ.

الخطوات
1. تأكد من تثبيت Node.js 20+ وGit.
2. افتح إعدادات MCP في تطبيق الذكاء الاصطناعي لديّ.
3. خذ العنوان من إدخال "craftland_studio" الموجود.
   إن لم يوجد فاسألني. لا تخمّن المنفذ.
4. انسخ الإعدادات احتياطيًا، ثم اتبع قسم "Install (for AI agents)" في
   https://raw.githubusercontent.com/RezaAbangkuy/CraftLand-MCP/main/llms.txt
5. استبدل إدخال "craftland_studio" فقط، واضبط:
   CRAFTLAND_PREFIX=on
   CRAFTLAND_DENY=asset-delete,fc-asset-registration-remove
6. شغّل doctor وأخبرني بالنتيجة.
7. اطلب مني إغلاق التطبيق وفتحه من جديد، ثم جرّب CraftLand_find_tools.

القواعد
- لا تلمس خوادم MCP الأخرى.
- لا تحذف ملفات دون سؤالي.
- لا تعرض الرموز أو الأسرار أبدًا.
```

## الأدوات

يعرض الوكيل كل أدوات Craftland (**104**) إضافة إلى **3** أدوات للوكيل (`CraftLand_batch` و`CraftLand_find_tools` و`CraftLand_diagnose`) و**4** أدوات للملفات (`CraftLand_write_asset` و`CraftLand_restore_asset` و`CraftLand_sync_assets` و`CraftLand_search_assets`)، أي **111** أداة في المجموع. لا تظهر أدوات الملفات إلا عند ضبط `CRAFTLAND_PROJECT_DIR`. القائمة الكاملة في [فهرس الأدوات التفصيلي](../tools.md)، وجدول واحد يضم الأدوات الـ 111 كلها في [Tool index](../tool-index.md).

## الإعدادات

| المتغير | الوظيفة |
|---|---|
| `CRAFTLAND_MCP_URL` | عنوان خادم Craftland MCP (يُجرَّب Streamable HTTP ثم SSE) |
| `CRAFTLAND_MCP_COMMAND` و `CRAFTLAND_MCP_ARGS` | بديل عبر stdio. إذا ضُبط عنوان URL أيضًا فالأولوية للأمر |
| `CRAFTLAND_MCP_HEADERS` | كائن JSON لترويسات HTTP إضافية، مثل رمز المصادقة. لوضع URL فقط |
| `CRAFTLAND_DENY` | أسماء أدوات مفصولة بفواصل ليتم إخفاؤها وحظرها |
| `CRAFTLAND_TIMEOUT_MS` | الافتراضي `600000`؛ مهلة كل استدعاء، وتُعاد من البداية عندما يبلغ الخادم عن تقدّم |
| `CRAFTLAND_CACHE_TTL_MS` | الافتراضي `300000`؛ القيمة `0` توقف الذاكرة المؤقتة |
| `CRAFTLAND_CONNECT_WAIT_MS` | الافتراضي `8000`؛ المدة التي ينتظر فيها الوكيل Craftland عند البدء. بعدها يبدأ الوكيل بالعمل على أي حال (تظهر أدوات `CraftLand_*` فقط) ويواصل المحاولة في الخلفية. القيمة `0` تعني الانتظار والفشل السريع |
| `CRAFTLAND_HEARTBEAT_MS` | الافتراضي `15000`؛ الفاصل بين إشارات التقدم المرسلة إلى العميل أثناء تنفيذ الاستدعاء. القيمة `0` توقفها |
| `CRAFTLAND_CREDIT` | الافتراضي `on`؛ القيمة `off` تخفي إشارة المنشئ التي تظهر أثناء التشغيل |
| `CRAFTLAND_PROJECT_DIR` | مجلد المشروع الذي يحتوي على `Assets/`؛ يفعّل أدوات الملفات |
| `CRAFTLAND_LOG_DELAY_MS` | الافتراضي `1000`؛ مدة الانتظار قبل قراءة أخطاء المحرر بعد التحديث أو البناء |
| `CRAFTLAND_SEARCH_DIRS` | مجلدات مشاريع إضافية يبحث فيها `CraftLand_search_assets` أيضًا. الفاصل `;` في Windows و`:` في غيره |

جميع الخيارات: [Configuration](../configuration.md).

## الحالة

يغطي المشروع اختبارات آلية تعمل على خادم upstream تجريبي. لم يتم **بعد** التحقق منه من البداية إلى النهاية على تثبيت حقيقي من Craftland Studio. إذا واجهت مشكلة فيرجى [فتح issue](https://github.com/RezaAbangkuy/CraftLand-MCP/issues) بالإندونيسية أو بالإنجليزية.

## التوثيق (بالإنجليزية)

[Configuration](../configuration.md) · [Tool catalog](../tools.md) · [Tool index](../tool-index.md) · [Search](../search.md) · [Contributing](../../CONTRIBUTING.md) · [Security](../../SECURITY.md) · [Changelog](../../CHANGELOG.md) · [License](../../LICENSE) · [Notice](../../NOTICE) · [llms.txt](../../llms.txt)

</div>

---

<div align="center" dir="rtl">

مرخّص بموجب Apache 2.0. من إنشاء RezaResduy ([@RezaAbangkuy](https://github.com/RezaAbangkuy)) بالتعاون مع مجتمع Craftland الإندونيسي. يرجى الإبقاء على ملفي [LICENSE](../../LICENSE) و[NOTICE](../../NOTICE) مع كل نسخة وكل fork.

</div>
