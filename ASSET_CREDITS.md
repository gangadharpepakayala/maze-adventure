# Asset Credits & Licensing Documentation

This project uses high-quality, open-licensed and public-domain game assets for the jungle environment, foliage, scenery, and ambient audio.

---

## 1. Kenney Game Assets (CC0 1.0 Universal - Public Domain)
- **Author**: Kenney (Asset Jesus) – [https://kenney.nl](https://kenney.nl)
- **License**: Creative Commons Zero (CC0 1.0 Universal)
  *You may copy, modify, distribute, and perform the work, even for commercial purposes, all without asking permission.*
- **Packs Used**:
  1. **Background Elements & Foliage Pack**:
     - Trees (`tree_01.png` - `tree_12.png`)
     - Tropical Palms (`palm_01.png` - `palm_05.png`)
     - Grass & Plants (`grass_01.png` - `grass_06.png`, `bush_01.png` - `bush_03.png`)
     - Ferns & Flowers (`fern_01.png`, `fern_02.png`, `flower_01.png`, `flower_02.png`)
     - Ancient Mayan Pyramid & Temples (`mayan_pyramid.png`, `ancient_temple.png`, `stone_ruins.png`)
     - Source: [https://kenney.nl/assets/background-elements](https://kenney.nl/assets/background-elements) & [https://kenney.nl/assets/foliage-pack](https://kenney.nl/assets/foliage-pack)
  2. **RPG Pack & Map Pack**:
     - Rocks & Boulders (`rock_large.png`, `rock_medium.png`, `rock_small.png`)
     - Wooden Bridges & Walkways (`bridge_wood_horizontal.png`, `bridge_wood_vertical.png`, `bridge_rope.png`)
     - Water & River tiles (`water_tile.png`, `water_bend.png`, `waterfall_tile.png`, `river_tile.png`)
     - Source: [https://kenney.nl/assets/rpg-base](https://kenney.nl/assets/rpg-base) & [https://kenney.nl/assets/map-pack](https://kenney.nl/assets/map-pack)
  3. **Particle Pack**:
     - Environmental particles & water ripples (`ripple_01.png`, `ripple_02.png`, `sparkle_01.png`, `mist_01.png`)
     - Source: [https://kenney.nl/assets/particle-pack](https://kenney.nl/assets/particle-pack)

---

## 2. Ambient Nature & River Soundscapes (CC0 / Public Domain)
- **Tropical Forest & Jungle Ambience**:
  - `jungle_ambience.mp3`: Authentic tropical birds, light canopy breeze, and insect calls.
  - Source: Open audio repository via [karthiknvd/noctune](https://github.com/karthiknvd/noctune) / OpenGameArt Nature Sounds.
  - License: CC0 / Public Domain Dedication.
- **Flowing River & Waterfall Stream**:
  - `river_stream.mp3`: Natural bubbling mountain river and waterfall stream.
  - Source: Open audio repository via [karthiknvd/noctune](https://github.com/karthiknvd/noctune) / OpenGameArt Nature Sounds.
  - License: CC0 / Public Domain Dedication.

---

## 3. Storage Location in Project
All downloaded assets are stored locally and bundled directly with the application:
- `src/assets/game/jungle/`
  - `trees/`: Real tropical trees, palms, and canopy foliage.
  - `bushes/`: Jungle bushes, ferns, grasses, and flowers.
  - `rocks/`: Mountain rocks and mossy boulders.
  - `water/`: River sections, waterfall tiles, and water bends.
  - `bridges/`: Timber planks, wooden bridges, and rope walkways.
  - `temples/`: Mayan stepped pyramid, ancient stone shrine, and ruins.
  - `animations/`: Ripples, mist, and particle sprites.
  - `audio/`: Natural forest ambience and river soundscapes.
- `public/assets/game/jungle/` (Direct HTTP serve root for Angular and PixiJS Asset Loader).
