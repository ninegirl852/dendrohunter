# 城木獵人 Dendro-Hunter

A Hong Kong park tree-hunting game that runs as a static web page. Walk the map of LCSD major parks, step into a park in 2D or first-person 3D, scan or type a species name, and grow what you collect in a virtual garden.

The public homepage is [https://ninegirl852.github.io/dendrohunter/](https://ninegirl852.github.io/dendrohunter/). The tree-hunting game itself is at [https://ninegirl852.github.io/dendrohunter/explorer.html](https://ninegirl852.github.io/dendrohunter/explorer.html).

Progress stays in this browser only. Daily check-in is a consecutive streak: miss a calendar day and it starts again at day 1. The seven-day fertilizer cycle is 1, 1, 2, 2, 2, 2, 3, then repeats while the streak keeps counting.

The homepage menu has **重設所有資料**. After a confirm step, it clears this device’s play data: `dendro_hunter_save`, `dendro_hunter_puzzle`, `dendro_journal_quests`, `dendro_tree_watch_seeded`, `dendro_tree_watch_mine`, `dendro_stories_demo_seeded`, `dendro_school_rewards`, `dendro_asen_first_play`, and `dendro_park_play_guide`. It also deletes the IndexedDB databases `dendro_tree_watch` and `dendro_stories_demo`. The language preference `dendro_home_lang` is kept. The explorer **重設遊戲資料** button is unchanged.

## Run locally

The page loads tree data with a relative URL, so open it through a static server (opening the file directly will block that fetch):

```bash
python3 -m http.server 51941
```

Then visit the homepage at [http://127.0.0.1:51941/](http://127.0.0.1:51941/) or the game at [http://127.0.0.1:51941/explorer.html](http://127.0.0.1:51941/explorer.html). `explorer.html?panel=garden` opens [garden.html](./garden.html). The observation journal is at [journal.html](./journal.html). `explorer.html?park=香港公園` moves the map to that park. `explorer.html?species=洋紫荊` highlights trees of that species using the park GeoJSON coordinates. Leaving the map for 我的園圃 or 我的觀察日誌 saves a short tab snapshot; **返回地圖** restores the park, 2D or 3D view, virtual GPS, and standing position from that visit. A story link that only has `park=` still centres the city map.

AI 樹木學堂 is at [school.html](./school.html). It uses the shared `hong-kong-park-tree-info.json` file, the question bank in `assets/data/xiaozi-qa.json`, and the quiz in `assets/data/tree-school-quiz.json`. The demo is not connected to a live generative AI service. Learning badges stay in the separate `dendro_school_rewards` localStorage key and do not change the garden save.

Banyan Tree Stories (榕樹頭講古) is at [stories.html](./stories.html). When `assets/js/config.js` has no Supabase URL and anon key, the site uses a local demo mode: submissions stay in this browser only, and `admin.html` offers simulated review with no real login. Fill in the Supabase URL, anon key, and Turnstile site key to switch to the real submission path. Never put the service role key in that file.

Park Snapshots is at [watch.html](./watch.html). It has two submission types only: park scenery and tree-problem reports. Demo records stay in this browser under the separate IndexedDB database `dendro_tree_watch` and the localStorage keys `dendro_tree_watch_seeded` and `dendro_tree_watch_mine`. Review is at [watch-admin.html](./watch-admin.html). Leave `assets/js/tree-watch-config.js` empty until a later Supabase hookup. Never put the service role key in that file.

Tree locations are in `Trees_Major_Parks_Trees_Major_Parks_converted.geojson`, from the Leisure and Cultural Services Department “Trees (Major Parks)” dataset. Paths are relative, so the same files work at `/dendrohunter/` on GitHub Pages.

On the first visit to the explorer map, 公園管理員阿森 walks through a short first-play guide, one line at a time. **下一步** continues, and **略過引導** skips it. The guide is stored only in `dendro_asen_first_play`. After entering a park, the existing 阿森 park explanation still uses **下次不再顯示** and `dendro_park_play_guide`.

Inside the game, open **⚙️ 設定**, turn on **啟用虛擬 GPS (開發模式)**, choose a park, then tap its map marker and **進入公園**. Drag to look around, use the joystick or WASD to walk, and tap a tree to read its name. In 3D, **📷 AR** puts the rear camera behind the virtual trees and aims them with GPS and the compass. The scene draws the 300 trees nearest the current position, because some parks have thousands of trees. Alignment is approximate: phone GPS is often 5–10 metres out, and the compass can drift, so use the heading nudge if the overlay sits off the real trees. **離開 AR** returns to the normal 3D walk. **🎒 行動選單** holds daily check-in, the garden, the card album, **AR樹木辨識**, camera QR scan, and manual species entry.

**公園謎題** has a three-step hunt in 香港公園 and in 維多利亞公園. Open the action menu, choose the park, follow the search circle, and talk to the tree spirit within 15 metres. In 維多利亞公園, any tree of the named species inside the current search circle can open the question. In 3D, a direction arrow points toward the current puzzle tree and shows the approximate distance.

**AR樹木辨識** opens the camera and uses GPS to match the nearest tree within 15 metres. If several trees are similarly close, it shows a short list. Hong Kong Park trees also show species notes from `hong-kong-park-tree-info.json`. If the camera is denied, GPS matching still works. Virtual GPS can demo this indoors.

Camera QR scanning needs HTTPS (GitHub Pages provides that). A QR code that is a plain species name is collected directly. A QR code that is a web address is looked up through the existing Dendro-Hunter helper; if that page cannot be read, type the Chinese name yourself.
