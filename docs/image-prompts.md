# Spirit Egypt Tours: image prompts

Generate each image below and save it as PNG with the exact filename into `site/public/img/`.
Until a file exists, the site shows a drawn stand-in in that slot, so images can arrive in any order.

**Look shared by every image:** real photography, not illustration or 3D. Calm, quiet and airy, like a
Japanese travel magazine (Casa BRUTUS, Kinfolk, a Hoshinoya brochure). Soft natural light, gentle
contrast, slightly warm muted colors (sand, ochre, faded indigo, off-white), fine film grain,
lots of empty space for text. No people facing the camera, no text, no logos, no watermarks, no
oversaturated "HDR" look, no lens flare.

Images marked **transparent** are layers that move separately while you scroll (parallax). They need a
real alpha channel: everything except the subject fully transparent, with clean edges and no white halo.
If your generator can't do transparency, generate the subject on a flat pure #00FF00 background and say
so; I'll cut it out.

---

## A. Giza scene (scroll animation, chapter one)

Four layers, all **2560 × 1440 px (16:9)** with the same camera, so they line up when stacked.
Camera: low eye level on the desert south-west of the Giza plateau, 50 mm lens, pyramids in the
right two-thirds of the frame, horizon at about 62% of the height from the top.

### 1. `giza-sky.png` (opaque)
> Photograph of an empty desert sky at the moment just before sunrise over the Giza plateau, Egypt. Deep
> faded indigo at the top fading through dusty lavender-grey to warm apricot and pale gold at the
> horizon, a few thin long horizontal clouds catching pink light, a pale sun disk just touching the
> horizon on the left third, very soft haze. No ground, no buildings, no pyramids, sky only down to
> the horizon line at 62% height; below the horizon a soft warm haze. Fine film grain, calm Japanese
> editorial travel photography, 16:9, 2560×1440, PNG.

### 2. `giza-pyramids.png` (transparent)
> Photorealistic photograph of the three pyramids of Giza (Khufu, Khafre with its remaining limestone
> casing at the top, Menkaure with its three small queens' pyramids) seen from the desert panorama
> point south-west of the plateau at dawn. Low warm side light from the left: the left faces glow
> pale gold, the right faces in cool blue-grey shadow, every stone course and weathered block visible.
> Soft rolling sand dunes in front of them with fine wind ripples. Pyramids occupy the right two-thirds,
> horizon at 62% height. Sky completely transparent (alpha), clean edges along the pyramid silhouettes
> and dune line. 16:9, 2560×1440, transparent PNG.

### 3. `giza-sphinx.png` (transparent)
> Photorealistic photograph of the Great Sphinx of Giza in three-quarter profile facing left, from a low
> angle, placed in the lower-left of the frame and filling about 45% of the frame width, cropped at the
> bottom edge by the frame. Warm low dawn light from the left raking across the weathered limestone,
> deep erosion layers on the body, nemes headdress, damaged nose, very detailed texture. Everything
> that is not the Sphinx and its stone enclosure is fully transparent (alpha). No tourists, no fences.
> 16:9, 2560×1440, transparent PNG.

### 4. `giza-camels.png` (transparent)
> Photograph of a small caravan of four dromedary camels with one guide in a light robe walking in a
> line from left to right along a sand ridge, seen from far away in side view, backlit by dawn so they
> read almost as soft silhouettes with a thin warm rim light. The caravan sits in a horizontal strip in
> the middle of the frame and takes about 30% of its width. Everything else fully transparent (alpha).
> 16:9, 2560×1440, transparent PNG.

---

## B. Nile and Cairo scene (scroll animation, chapter two)

Same camera for both: from the water level of the Nile on the Zamalek side of Cairo, looking at the
city at dusk. **2560 × 1440 px (16:9)**, waterline at 70% of the height from the top.

### 5. `nile-city.png` (opaque)
> Photograph of the Cairo skyline across the Nile at blue hour, seen from the water. Cairo Tower with
> its lotus-shaped lattice top standing on the right third, lights just turned on; on the far left in
> the distance the domes and two pencil minarets of the Muhammad Ali Mosque on the Citadel hill;
> between them a low line of buildings with scattered warm windows. Sky in deep indigo at the top
> fading to dusty rose and amber at the horizon, a thin crescent moon. The river in the bottom 30% is
> calm with long warm reflections of the city lights. Calm, quiet, fine film grain, Japanese editorial
> travel photography, no text. 16:9, 2560×1440, PNG.

### 6. `nile-felucca.png` (transparent)
> Photograph of a single traditional Egyptian felucca sailing boat in side view, sailing from left to
> right, its tall white triangular lateen sail full of wind, wooden hull painted in faded blue and
> white, one boatman at the tiller in silhouette. Lit by dusk light from behind so the sail glows
> softly. The boat sits in the lower middle of the frame and takes about 25% of its width, with a small
> amount of its reflection in the water directly below the hull. Everything else fully transparent
> (alpha). 16:9, 2560×1440, transparent PNG.

---

## C. Tour cards

All **1600 × 2000 px (4:5 portrait)**, opaque, subject in the upper two-thirds, calm lower third (text
may sit near it).

### 7. `tour-classic.png`
> Photograph of the four colossal statues of Ramesses II at the Great Temple of Abu Simbel at sunrise,
> warm golden light on the sandstone faces, deep blue sky, seen slightly from the side at a low angle
> to show the scale; no crowds. Japanese editorial travel photography, fine grain, 4:5, 1600×2000, PNG.

### 8. `tour-three.png`
> Photograph of the old Islamic Cairo street of Al-Muizz at early morning: carved wooden mashrabiya
> windows, stone minarets, soft light falling diagonally into the empty lane, warm stone and faded
> wood colors. Quiet, no people in focus. 4:5, 1600×2000, PNG.

### 9. `tour-day.png`
> Close photograph of the face of the Great Sphinx of Giza in profile with the Great Pyramid behind it,
> soft late-afternoon light, very detailed weathered limestone, clear pale sky. 4:5, 1600×2000, PNG.

### 10. `tour-nile.png`
> Photograph from the upper deck of a small classic Nile cruise ship near Aswan at golden hour: a teak
> deck rail and two empty rattan loungers in the foreground, the calm Nile, palm-lined banks and
> granite boulders, a felucca in the distance. 4:5, 1600×2000, PNG.

### 11. `tour-private.png`
> Photograph inside a royal tomb in the Valley of the Kings, Luxor: a long corridor with walls covered
> in vivid ancient painted reliefs and hieroglyphs in ochre, turquoise and black, a starry blue ceiling,
> warm soft lighting, no people, sense of privacy and exclusivity. 4:5, 1600×2000, PNG.

### 12. `tour-free.png`
> Photograph of the White Desert in Farafra, Egypt at dusk: wind-carved white chalk rock formations
> standing on pale sand, sky fading from soft blue to apricot, first stars, a small campfire glow far in
> the distance. Wide sense of freedom. 4:5, 1600×2000, PNG.

---

## D. Journal

All **1800 × 1200 px (3:2)**, opaque.

### 13. `journal-mosque.png`
> Photograph of the interior courtyard arcades of the Mosque of Ibn Tulun in Cairo, repeating pointed
> arches in warm stone, soft shade and sunlight, a pair of shoes neatly placed at the entrance in the
> foreground. 3:2, 1800×1200, PNG.

### 14. `journal-summer.png`
> Still-life photograph on a weathered stone ledge in bright Egyptian sunlight: a wide-brimmed linen
> hat, a reusable water bottle with condensation, sunglasses and a light linen scarf, hard shadows,
> desert dunes softly out of focus behind. 3:2, 1800×1200, PNG.

### 15. `journal-gem.png`
> Photograph of the Grand Egyptian Museum in Giza: the vast atrium with the colossal statue of Ramesses
> II and the grand staircase lined with ancient statues, soft daylight from the high windows, few
> people, clean modern architecture. 3:2, 1800×1200, PNG.

---

## E. Closing section and sharing

### 16. `cta-aswan.png` (opaque, **2560 × 1440 px, 16:9**)
> Wide photograph of the Nile at Aswan at sunset: several feluccas with white sails on calm golden
> water, Elephantine Island and the dunes of the west bank behind, the sky fading from amber to soft
> rose. Large calm empty area of water and sky on the left half for text. 16:9, 2560×1440, PNG.

### 17. `og-share.png` (opaque, **1200 × 630 px**)
> Photograph of the Giza pyramids at sunrise from the desert panorama point, warm soft light, calm empty
> sky in the left 45% of the frame for a title. 1200×630, PNG.

---

## F. Texture

### 18. `washi.png` (opaque, **1024 × 1024 px, seamless tile**)
> Seamless tileable macro photograph of natural off-white Japanese washi paper (kozo fibres), very
> subtle visible fibres and small inclusions, warm ivory color around #F3EDE2, even flat lighting, no
> shadows, no folds. Seamless repeat on all four edges, 1024×1024, PNG.
