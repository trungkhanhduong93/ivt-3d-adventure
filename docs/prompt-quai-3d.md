# Prompt tạo 52 quái thú 3D (Meshy, Tripo)

## Cách làm

1. Vào Meshy (meshy.ai) hoặc Tripo (tripo3d.ai), chọn Text to 3D.
2. Mỗi con: dán **Khung chung** + dòng **Hạng** + dòng mô tả của con đó. Ô Negative prompt dán **Cấm**.
3. Cài đặt: kiểu Cartoon hoặc Stylized, texture PBR, xuất GLB. Số mặt và cỡ texture theo bảng Hạng.
4. Tạo 4 bản, chọn bản đẹp nhất, tải về đặt tên đúng mã: `dat-D-1.glb`. Bỏ chung vào `public/ext/quai/glb/`.
5. Không nhờ công cụ vẽ vòng hào quang, hạt sáng, tia lửa bay. Game tự thêm những thứ đó cho hạng A, S và trùm.

Cỡ file: D, C dưới 0.6 MB; B dưới 1 MB; A, S dưới 1.5 MB; trùm dưới 3 MB. Tổng khoảng 40 MB.

## Khung chung

```text
Stylized 3D game creature, original character design, single creature, full body, standing on the ground, facing the camera, neutral idle pose, clean readable silhouette, smooth rounded forms, hand-painted stylized PBR textures, soft rim light, vibrant saturated colors, expressive face with large glossy eyes, game-ready mobile asset, no base, no pedestal, no background.
```

## Cấm (Negative prompt)

```text
realistic, photorealistic, horror, gore, scary teeth, extra limbs, floating detached parts, text, logo, watermark, base platform, pedestal, ground plane, multiple characters, human, weapon, blurry texture, existing franchise character, pokemon, digimon
```

## Hạng

| Hạng | Dán thêm | Số mặt | Texture |
|---|---|---|---|
| D | `Tier D: tiny baby creature, chibi proportions, very round soft body, oversized head and huge sparkling eyes, simple shapes, two main colors, cute and harmless.` | 3.000 | 1024 |
| C | `Tier C: small young creature, chibi proportions, big expressive eyes, playful pose, a few accent details like tufts, stripes or small horns, three main colors.` | 5.000 | 1024 |
| B | `Tier B: medium adolescent creature, confident stance, balanced proportions, clean detailed shapes, subtle glowing markings on the body.` | 8.000 | 1024 |
| A | `Tier A: large powerful creature, heroic stance, sculpted muscles, armor plates with ornate engraved patterns, bright glowing runes, gold accents.` | 12.000 | 2048 |
| S | `Tier S: legendary majestic creature, epic heroic pose, intricate layered armor, multiple layered wings or fins, crystal and gold ornaments, strong emissive glowing parts, divine and awe-inspiring, highest detail.` | 20.000 | 2048 |
| Trùm | `Boss tier: colossal mythical guardian, imposing and regal, massive ornate armor combining four elements, glowing core in the chest, highest detail, awe-inspiring.` | 30.000 | 2048 |

Nguyên tố, dán sau dòng Hạng:
- Đất (dat): `Earth element palette: warm browns, mossy greens, stone grey, amber glow accents.`
- Nước (nuoc): `Water element palette: deep blues, aqua, teal, glossy translucent accents, pearl white.`
- Lửa (lua): `Fire element palette: crimson, orange, molten gold, charcoal black, glowing ember accents.`
- Gió (gio): `Wind element palette: mint green, sky blue, pearl white, silver feathers, airy wisps.`

## 52 con

### Đất

| Mã | Tên | Mô tả |
|---|---|---|
| dat-D-1 | Cục Sỏi Lì | `A round grey pebble creature with tiny stubby feet, two big shiny eyes and a small sprout on top.` |
| dat-D-2 | Nấm Đất Còi | `A short chubby mushroom creature with a cracked brown cap, tiny arms and a shy smile.` |
| dat-D-3 | Ốc Bùn Xám | `A little snail creature with a spiral mud-colored shell dusted with sand, curious eye stalks.` |
| dat-D-4 | Dế Đá Nhỏ | `A small round cricket creature with dark brown stone shell, six tiny legs and short antennae.` |
| dat-C-1 | Tê Tê Đá | `A young pangolin-like creature covered in overlapping slate stone scales, curled tail, bright eyes.` |
| dat-C-2 | Rùa Đồi Nâu | `A sturdy young tortoise creature with a tall cracked red-earth shell and a small grass tuft on top.` |
| dat-C-3 | Chuột Hang Sâu | `A round clay-colored mole creature with big digging claws, little goggles-like eye rings and pink nose.` |
| dat-B-1 | Bò Tót Đá | `A muscular bison creature made of granite blocks, forward-curving stone horns, glowing amber cracks.` |
| dat-B-2 | Cua Đá Phủ Rêu | `A wide stone crab creature with a flat dark shell covered in green moss patches and thick pincers.` |
| dat-A-1 | Tượng Đất Nung | `A towering terracotta golem guardian with broad shoulders, ancient engraved armor and glowing rune lines.` |
| dat-A-2 | Voi Đá Khắc Vạch | `A mighty stone elephant creature with pillar legs, carved gold patterns on forehead and stone tusks.` |
| dat-S-1 | Long Quy Ngọc Bích | `A legendary dragon-turtle with a multi-tiered jade shell like a mountain temple, dragon head with golden horns, crystal spikes.` |

### Nước

| Mã | Tên | Mô tả |
|---|---|---|
| nuoc-D-1 | Giọt Sương Đọng | `A tiny translucent water droplet creature, slightly flat bottom, big sparkling eyes, a little shine on top.` |
| nuoc-D-2 | Nòng Nọc Mực | `A baby tadpole creature with a round deep blue head, short wiggly tail and tiny fins.` |
| nuoc-D-3 | Bọt Sóng Con | `A cluster of three bubble creatures stuck together, the middle one with a happy face.` |
| nuoc-D-4 | Cá Bống Trong | `A small light-blue goby fish creature with see-through dorsal fin, standing on its fins, big eyes.` |
| nuoc-C-1 | Ếch Suối Xanh | `A glossy teal frog creature with an inflated throat pouch, water drop pattern on its back.` |
| nuoc-C-2 | Sứa Chuông Mỏng | `A young bell-shaped jellyfish creature, translucent sea blue dome, four soft curling tentacles.` |
| nuoc-C-3 | Tôm Kìm Nước | `A curved segmented shrimp creature in deep blue with long sharp claws and feelers.` |
| nuoc-B-1 | Rái Cá Sông | `A sleek indigo otter creature with a broad flat tail, glowing blue wave markings on its fur.` |
| nuoc-B-2 | Cá Chình Dòng Xiết | `An S-shaped eel creature with a long glowing blue dorsal fin, coiled upright.` |
| nuoc-A-1 | Cá Đuối Vây Lụa | `A majestic manta ray creature with wide silky wings, long tail trimmed with silver light, ornate patterns.` |
| nuoc-A-2 | Rùa Biển San Hô | `A great sea turtle creature with large paddle flippers and a shell crowned by pink-orange coral clusters.` |
| nuoc-S-1 | Giao Long Thuỷ Triều | `A legendary sea serpent dragon with coiling body, crystal scales, flowing fin crests and a pearl on its forehead.` |

### Lửa

| Mã | Tên | Mô tả |
|---|---|---|
| lua-D-1 | Đốm Than Nhỏ | `A tiny charcoal lump creature with glowing orange cracks on top and big curious eyes.` |
| lua-D-2 | Bọ Cánh Tro | `A round ash-grey beetle creature whose wing edges glow soft orange.` |
| lua-D-3 | Tia Lửa Nhen | `A small teardrop flame creature with a pale yellow core, red-orange tip and a cheerful face.` |
| lua-D-4 | Sâu Bếp Đỏ | `A short caterpillar creature with four round brick-red segments and a glowing dot on its head.` |
| lua-C-1 | Kỳ Nhông Tro Bụi | `A young dark-red salamander creature with a row of orange spikes along its spine.` |
| lua-C-2 | Cáo Đuôi Khói | `A small red-brown fox creature with a huge fluffy smoky tail tip and ember-colored ears.` |
| lua-C-3 | Diều Hâu Bếp Lò | `A young dark-orange hawk creature, wings half open, tail feathers glowing red.` |
| lua-B-1 | Sói Lửa Rừng | `A lean strong wolf creature with a mane and tail tip made of orange flames.` |
| lua-B-2 | Bò Cạp Đuôi Than | `A black-armored scorpion creature with red trim and a curled stinger tipped with a yellow flame.` |
| lua-A-1 | Hổ Vằn Dung Nham | `A massive tiger creature with stripes of glowing molten lava, ornate armor on shoulders, fierce eyes.` |
| lua-A-2 | Công Đuôi Lửa Hồng | `A proud peacock creature with a tall crest and a fanned tail of seven bright flame plumes.` |
| lua-S-1 | Phượng Hoàng Lửa Rực | `A legendary fire phoenix with multi-layered golden flame wings spread wide, long flowing tail plumes, regal crest.` |

### Gió

| Mã | Tên | Mô tả |
|---|---|---|
| gio-D-1 | Làn Gió Thoảng | `A tiny white cloud wisp creature curled into a small ring, with a sleepy cute face.` |
| gio-D-2 | Chuồn Chuồn Mây | `A baby dragonfly creature with a slim mint body and four transparent wings, big round eyes.` |
| gio-D-3 | Bướm Bụi Trắng | `A small ivory butterfly creature with silver-blue dots on wing tips and fuzzy body.` |
| gio-D-4 | Chích Choè Gió | `A tiny round white-grey songbird creature with a small beak and a perky tail.` |
| gio-C-1 | Cú Mèo Đêm | `A round-headed owl creature with pointed ear tufts, big golden eyes and silver-grey wings.` |
| gio-C-2 | Dơi Cánh Màng | `A small violet-grey bat creature with wide membrane wings with thin white veins.` |
| gio-C-3 | Sóc Bay Ngọn Cây | `A cream flying squirrel creature with gliding membranes between its legs and a long fluffy tail.` |
| gio-B-1 | Ưng Cắt Gió | `A sharp-winged falcon creature in silver-blue with swirling wind trails on its wing tips.` |
| gio-B-2 | Báo Chạy Gió | `A slender jade-white cheetah creature with a swirling air collar around its neck.` |
| gio-A-1 | Đại Bàng Đỉnh Mây | `A great eagle creature with layered white-blue feathers, golden beak and talons, ornate feather crown.` |
| gio-A-2 | Hạc Trắng Bão Tố | `A tall elegant crane creature with pure white plumage and jade wing tips trailing small clouds.` |
| gio-S-1 | Thiên Điểu Cánh Bão | `A legendary celestial bird with four wide-spread wings, flowing silver tail ribbons, crystal crest and storm patterns.` |

### Trùm

| Mã | Tên | Mô tả |
|---|---|---|
| trum-IVT | Thú Vương Kho Đá | `A colossal stone-and-jade beast king carrying an ancient glowing warehouse tower on its back, four-colored crystals.` |
| trum-ACC | Ngự Thuỷ Sổ Sách | `A colossal dragon-turtle sage sitting on a swirling water throne, glowing ledger tablets orbiting its shell.` |
| trum-PMKT | Bão Tố Mạng Lưới | `A colossal mechanical storm bird with wide wings, four interlocking energy rings around a glowing core.` |
| trum-TONG | Hồn Quần Đảo Bốn Mùa | `A colossal elemental guardian with four armor layers of earth, water, fire and wind fused together, radiant heart core.` |

## Sau khi có đủ file

Báo tui, tui giao anti nối vào game:
- Nạp GLB bằng GLTFLoader.
- Có file `.glb` thì dùng, thiếu thì lùi về hình khối cũ.
- Thêm hào quang, hạt sáng cho hạng A, S và trùm.
- Máy yếu dùng bản nhẹ.
