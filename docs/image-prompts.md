# برومبتات الصور والقصّات (PNG)

كل الصور واقعية تمامًا (photorealistic) ومش رسم ولا كرتون. اطلب أعلى دقة متاحة، والمقاسات مكتوبة جنب كل ملف.

---

## 1) الصفحة الأولى: 3 طبقات (كلمة EGYPT فوق السما والسحاب، وتحت الأهرامات)

ترتيب الطبقات من ورا لقدام:
1. `hero-sky.png`: السما والسحاب بس (الخلفية).
2. كلمة **EGYPT**: بتتعمل بالكود.
3. `hero-pyramids.png`: الأهرامات والأرض، والسما شفافة.
4. `hero-front.png` (اختياري): جمال وكثبان قريبة جدًا، لعمق أكتر.

**الأضمن إن الطبقات تكون متطابقة:** ولّد المشهد كله كصورة واحدة (برومبت 1-A)، وبعدين:
- **`hero-pyramids.png`:** قُص الأهرامات والأرض من نفس الصورة، والسما تبقى شفافة.
- **`hero-sky.png`:** امسح الأهرامات من نفس الصورة بـ Generative Fill، عشان السحاب يكمل مكانها.

كده الطبقتين متطابقين بالبكسل.

**مقاس كل الطبقات:** 3840×2560 (نسبة 3:2)، وكلهم نفس المقاس ونفس الكادر بالظبط.

**التكوين المطلوب، عشان الكلمة يبقى ليها مكان:**
- خط الأفق على ارتفاع 72% من فوق.
- الهرم الكبير قمته عند 64% عرض و50% ارتفاع. الهرمين التانيين على شماله وأوطى منه.
- النص الشمال والوسط من السما (من 35% لـ 70% ارتفاع) سما وسحاب بس، من غير أي حاجة عالية.

### 1-A المشهد الكامل (للقص)
```
Ultra-realistic cinematic photograph of the three Great Pyramids of Giza at sunset, shot from the desert plateau
with a 50mm lens at eye level. The Great Pyramid of Khufu dominates the right side, its apex at about 64% of the
frame width and halfway down the frame; Khafre and Menkaure step down to its left, slightly hazier with distance.
Flat desert ground with fine sand texture and small stones fills the bottom 28% of the frame; the horizon line
sits at 72% of the frame height. A vast dramatic sky fills the rest: soft altocumulus clouds lit hot pink, coral
and amber from below by the sun just set behind the pyramids, deep violet-blue toward the top, a warm golden glow
on the horizon right behind the pyramid edges. The pyramids read as dark warm silhouettes with subtle stone-course
detail visible on their faces. Large clean open sky on the left and center. No people, no text, no watermark,
no lens flare, no birds. Natural colour, high dynamic range, crisp edges on the pyramid outlines,
3:2, 8K detail.
```

### 1-B السما لوحدها (لو مش هتعمل Generative Fill)
`hero-sky.png`، مقاس 3840×2560، من غير شفافية.
```
Ultra-realistic photograph of an empty desert sunset sky over a flat horizon, no buildings, no pyramids, no land
features except a thin dark line of distant desert at 72% of the frame height. Dramatic altocumulus clouds lit
hot pink, coral and amber from below, deep violet-blue at the top, golden glow along the horizon on the right side.
Same light as a Giza sunset. 3:2, 8K, no text, no birds, no sun disc visible.
```

### 1-C الأهرامات لوحدها (لو مش هتقص من 1-A)
`hero-pyramids.png`، مقاس 3840×2560، **السما شفافة تمامًا**.
```
Ultra-realistic photograph of the three Great Pyramids of Giza and the flat desert ground in front of them, at
sunset, backlit, isolated on a fully transparent background (no sky at all). Khufu on the right with its apex at
64% width and 50% height, Khafre and Menkaure stepping down to the left with atmospheric haze, horizon at 72%
height, desert floor to the bottom edge. Warm dark silhouettes with a thin rim of pink-gold light on the edges,
fine stone-course detail. Clean anti-aliased edges, no halo, no fringe. PNG with alpha, 3:2, 8K.
```

### 1-D مقدمة اختيارية للعمق
`hero-front.png`، مقاس 3840×2560، شفاف.
```
Ultra-realistic photograph of a small camel caravan of three camels and one guide in a white galabiya, walking
right to left as near silhouettes, in the bottom-left quarter of the frame, standing on a low sand dune crest that
runs along the bottom 12% of the frame. Backlit by sunset, rim light on fur. Everything else fully transparent.
PNG with alpha, 3:2, 8K, clean edges.
```

**طريقة القص:**
- الحواف ناعمة، من غير هالة بيضا أو وردي حوالين الأهرامات.
- قمة الهرم الكبير لازم تبقى حادة ونضيفة.
- لا تحرّك ولا تصغّر أي حاجة جوه الكادر.

---

## 2) مَعالِم الخريطة: مجسّم بيطلع فوق كل مدينة
**كل ملف:**
- PNG بخلفية شفافة، والعنصر لوحده في النص.
- مقاس 1600×2000 (طولي).
- إضاءة دافية زي الساعة الدهبية، من زاوية 3/4 تقريبًا، وتحت العنصر قاعدة رمل أو صخر صغيرة.

| الملف | البرومبت |
|---|---|
| `giza.png` | `Ultra-realistic photo of the Great Sphinx of Giza in front of the Pyramid of Khafre, three-quarter view, golden hour light, a small patch of sand under them, isolated on a transparent background, PNG with alpha, crisp edges, 1600x2000.` |
| `white.png` | `Ultra-realistic photo of a single mushroom-shaped white chalk rock formation from the White Desert of Egypt, soft pink dusk light, a small patch of pale sand at its base, isolated on a transparent background, PNG with alpha, 1600x2000.` |
| `luxor.png` | `Ultra-realistic photo of one hot air balloon with a striped red, yellow and black envelope and a wicker basket, glowing burner, sunrise light, isolated on a transparent background, PNG with alpha, 1600x2000.` |
| `aswan.png` | `Ultra-realistic photo of the Kiosk of Trajan at Philae Temple, Aswan, its columns and lintel in warm sandstone, golden hour, a small stone platform base, isolated on a transparent background, PNG with alpha, 1600x2000.` |
| `abusimbel.png` | `Ultra-realistic photo of the facade of the Great Temple of Abu Simbel with the four seated colossal statues of Ramesses II, front view, warm morning light, cut out from the surrounding cliff, isolated on a transparent background, PNG with alpha, 2000x1600.` |
| `hurghada.png` | `Ultra-realistic underwater photo of a colourful Red Sea coral head with orange anthias fish and a clownfish, isolated on a transparent background, PNG with alpha, 1600x2000.` |
| `sinai.png` | `Ultra-realistic photo of Mount Sinai granite peak with Saint Catherine's Monastery at its foot, dawn pink light, isolated on a transparent background, PNG with alpha, 2000x1600.` |
| `cairo-tower.png` | `Ultra-realistic photo of the Cairo Tower at night, lotus lattice glowing warm gold, full height, isolated on a transparent background, PNG with alpha, 1000x2400.` |
| `alex.png` | `Ultra-realistic photo of the Citadel of Qaitbay in Alexandria, Egypt, as a standalone miniature: the square limestone keep with its corner towers and crenellated outer walls, three-quarter view, warm golden hour light, standing on a small rocky outcrop with a thin rim of turquoise sea foam at its base, isolated on a transparent background, PNG with alpha, crisp edges, 1600x2000.` |
| `siwa.png` | `Ultra-realistic photo of the ruined mud-brick fortress town of Shali in Siwa Oasis, Egypt, as a standalone miniature: honey-coloured crumbling towers on a small hill, three or four date palms at its foot, three-quarter view, warm golden hour light, a small patch of sand and salt crust at its base, isolated on a transparent background, PNG with alpha, crisp edges, 1600x2000.` |

---

## 3) الجيزة بعمق حقيقي (5 طبقات، كل طبقة بتتحرك بسرعة مختلفة مع السكرول)
**الطبقات:**
- كلهم بمقاس 3840×2160 (16:9)، وبنفس خط الأفق على ارتفاع 70%.
- كلهم شفافين ما عدا السما.
- لازم يبقوا بنسختين: **نهار** (`-day`) و**ليل** (`-night`)، والليل الأهرامات فيه منوّرة بإضاءة دهبي من تحت.

| الملف | البرومبت |
|---|---|
| `giza-sky-day.png` / `giza-sky-night.png` | `Ultra-realistic wide sky over the Giza plateau, horizon at 70% height, [day: late afternoon warm blue sky with a few soft clouds and the sun low on the right] [night: deep navy night sky with the Milky Way and many stars, faint city glow at the horizon], no land, 16:9, 8K.` |
| `giza-pyramids-day.png` / `-night.png` | `Ultra-realistic photo of the three pyramids of Giza in a row on the plateau seen from the south-east, base sitting on the 70% horizon line, Khufu right of center, Khafre center-left, Menkaure far left, [day: warm afternoon sun from the right] [night: lit by golden floodlights from below, dark surroundings], everything else transparent, PNG with alpha, 16:9, 8K.` |
| `giza-sphinx-day.png` / `-night.png` | `Ultra-realistic photo of the Great Sphinx in three-quarter view facing left, placed in the lower-left third, its base on a stone enclosure floor at the bottom edge, [day / night floodlit], isolated on transparent background, PNG with alpha, 16:9, 8K.` |
| `giza-camels.png` | `Ultra-realistic photo of a camel caravan of four camels and a guide walking left to right along the bottom 15% of the frame, backlit silhouettes with rim light, isolated on transparent background, PNG with alpha, 16:9, 8K.` |
| `giza-sand-front.png` | `Ultra-realistic close foreground of rippled desert sand and a few small stones across the bottom 18% of the frame, shallow depth of field, everything above transparent, PNG with alpha, 16:9, 8K.` |

---

## 4) النيل بالليل: برج القاهرة، والمية بتتحرك بالكود
`nile-night.jpg`، مقاس 3840×2160، من غير شفافية.
```
Ultra-realistic photograph of the Nile in Cairo at blue hour, Cairo Tower lit warm gold on the right third,
Muhammad Ali Mosque glowing on the citadel hill far left, city lights and palm trees along the bank, a single
white-sailed felucca on the water left of center, a thin crescent moon high in a violet-to-navy sky. The river's
far bank (water line) sits at 58% of the frame height; calm water fills the whole bottom 42% with long golden
light reflections. No text, no people close up, 16:9, 8K.
```
**مهم:** خط المية لازم يبقى أفقي ومستقيم، والمساحة تحته مية بس، عشان التموّج يشتغل عليها.

---

**الرفع:** ارفعهم على الدرايف في فولدر `cutouts` جوه فولدر "الياباني سياحه"، أو ضيفهم في الريبو في `site/public/img/cut/`.

---

## 5) صور صفحات الأماكن الناقصة
صفحتين من غير صورة (ظاهر مكانها "写真準備中"). المقاس 2400×1600 (3:2)، PNG، من غير أي نص أو علامة مائية. سيب مساحة هادية في التلت الشمال لأن الموقع بيحط العنوان فوق الصورة.

`alex.png` (الإسكندرية):
```
Ultra-realistic editorial travel photograph of Alexandria, Egypt, at blue hour just after sunset. Wide view across the
calm Eastern Harbour: the Citadel of Qaitbay glowing with warm floodlights on its rocky point in the right third, its
reflection on the water; the long curved corniche with a soft line of golden streetlights sweeping to the left; small
traditional blue-and-white wooden fishing boats moored in the foreground water. Deep teal sky fading to amber at the
horizon, first stars, gentle mist over the Mediterranean. Calm, luxurious, cinematic mood, rich teal and gold palette,
sharp detail, natural colours, shot on full-frame camera 35mm lens, f/8, long exposure smooth water.
No people in close-up, no text, no watermark, no modern billboards. 3:2, 8K.
```

`siwa.png` (واحة سيوة):
```
Ultra-realistic editorial travel photograph of Siwa Oasis in Egypt's Western Desert at golden hour. Foreground: a
still salt lake with white salt crust edges, mirror reflections of tall date palms. Middle: dense palm groves leading
to the ruined mud-brick fortress town of Shali on its low hill, its honey-coloured walls lit by low warm sun.
Background: golden Great Sand Sea dunes and a soft pink and amber sky with a few thin clouds. Peaceful, remote,
luxurious mood, warm gold tones balanced by deep teal water and shadows, sharp detail, natural colours,
full-frame camera 24mm lens, f/8. No people in close-up, no text, no watermark, no vehicles. 3:2, 8K.
```
ابعتهم بنفس الأسماء وأنا هحطهم في `site/public/img/p/` (نسخة كبيرة ونسخة صغيرة) وأربطهم بالصفحتين.

`sim.png` (صورة اختيار "شريحة SIM و Wi-Fi" في صفحة الإضافات، 2400×1600):
```
Ultra-realistic lifestyle photograph, close-up of a traveller's hand holding a smartphone showing a map, a small
pocket Wi-Fi router and a SIM card pack resting on a wooden café table, blurred Cairo street with warm evening lights
and a minaret in the background, shallow depth of field, warm gold and deep teal tones, luxurious calm mood.
No readable text or logos on screens or packaging, no faces, no watermark. 3:2, 8K.
```


## 6) فيديو سما الصفحة الأولى (Google Flow)
- في Flow اختار **Frames to Video** وارفع `docs/flow/hero-sky-frame.jpg` كأول فريم **وكمان** كآخر فريم، علشان الفيديو يلف من غير ما يبان إنه بيعيد.
- 16:9، 1080p، 8 ثواني، من غير صوت. اسم الملف `hero-sky.mp4`.
- الأهرامات وكلمة EGYPT هيفضلوا طبقات فوق الفيديو، فالفيديو للسما والرمل بس.
```
Static locked-off camera, no camera movement, no zoom, no pan. Time-lapse of a desert sunset sky over the flat
Egyptian desert: the pink, coral and violet clouds drift slowly and smoothly from left to right and gently change
shape, soft light rays shimmer near the glowing orange horizon, the colours breathe subtly warmer and cooler, a faint
heat haze ripples just above the horizon line, a few grains of sand blow softly across the foreground. Calm, majestic,
cinematic, photoreal, natural motion, high detail. The horizon line stays exactly in the same place for the whole
clip. No people, no animals, no buildings, no pyramids, no text, no birds, no sun disc appearing, no flicker.
Seamless loop: the last frame matches the first frame.
```

## 7) فيديو الراجل والجمال (Google Flow، شاشة خضرا)
- **Frames to Video**، وارفع `docs/flow/camels-greenscreen-frame.jpg` كأول فريم وكمان كآخر فريم.
- 16:9، 1080p، 8 ثواني، من غير صوت. اسم الملف `camels.mp4`.
- الخلفية الخضرا الموقع بيشيلها وهو شغال، والقافلة بتتحرك على الصفحة بالكود.
```
Static locked-off camera on a solid flat chroma-key green background (#00B140) that stays perfectly uniform for the
whole clip, no shadows on it, no gradients, no scenery. A Bedouin guide in a white robe and headscarf leads three
saddled camels tied in a line, all walking to the left at a slow, calm, natural pace. They walk in place as if the
camera were tracking alongside them, so they stay in exactly the same position in the frame and never leave it.
Natural, realistic walk cycle for the man and every camel, legs stepping, heads gently nodding, ropes swaying
slightly, robe fabric moving softly. Warm golden sunset rim light from the right, matching the first frame.
Photoreal, sharp, no motion blur, no camera movement, no zoom, no new objects, no text.
Seamless loop: the last frame matches the first frame.
```
