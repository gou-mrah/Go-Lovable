# جو عمرة — نظام الطلبات والمالية (ملف HTML واحد)

بناء: `python3 -I build.py` يدمج الملفات بالترتيب 1-core ← 2-io ← 3-views ← 4-fin ← 5-reports ← 6-settings ← 7-forms ← 9-bank ← 10-sync ← 11-dash ← 8-boot في `jo-umrah-v4.html`.
الاختبارات: `t4/t5/t8/t9` (Playwright + mock.js). النشر: Artifact `NpLkLGJ289DnGYF1t3t882`.
المزامنة مع لافابل: قراءة فقط (SELECT) في `10-sync.js`.

## التشغيل محليًا (داخل هذا المستودع)
- البناء: `python3 -I build.py` — يقرأ `head.html` (الرأس + كل CSS) و`logo.b64` من نفس المجلد، ويُنتج `jo-umrah-v4.html` مطابقًا للنسخة المرفوعة بايتًا ببايت.
- الاختبارات: `pip install playwright` ثم ثبّت المكتبات `npm i xlsx html2canvas jspdf` في أي مجلد ومرّر مساره: `LIBS=<path>/node_modules python3 t5.py`.
- `t5.py` و`t_audit.py` (اختبارات إصلاحات التدقيق، 15 فحصًا) يعملان وينجحان كاملًا. بقية الاختبارات (t6, t8–t17) تعتمد على ملفات بيانات من الجلسة الأصلية (`/tmp/imp/...`، `/tmp/seed.json`، `/tmp/bank*.json`) غير موجودة في الأرشيف، و`t4.py`/`t4dbg.py` تستهدف نموذجًا أقدم (`#w_client`).
