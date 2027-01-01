# Meadow Grove — 原创等距 2.5D 农场素材包

一套为农场经营类游戏独立设计的原创美术素材。风格为 45° 等距 2.5D、手绘柔和明暗 + 清晰描边、暖色调（日光草绿、赤陶红、蜂蜜木、奶油白）。**不复制任何现有商业游戏的角色、建筑、道具或 UI 美术。**

## 目录结构

```
farm-assets/
├── index.html               # 素材总览 + 可交互等距场景试摆页 + UI 预览
├── preview.png              # 静态拼图预览
├── manifest.json            # 机器可读清单（尺寸、锚点、分类）
├── png/                     # 游戏-ready 透明 PNG（512×512，共 340 件）
├── raw/                     # 原始生成图（洋红底，1024×1024，无损 WebP；兼容 PNG）
└── tools/
    ├── process_assets.py    # 色键抠图 -> 统一尺寸/锚点 -> 输出清单
    ├── make_contact_sheet.py# 生成静态拼图
    ├── validate_assets.py   # 校验原图、PNG、清单与预览页
    └── export_atlas.py      # 导出网格图集与 rect/anchor/pivot JSON
```

## 素材清单（340 件）

| 分类 | 素材 ID | 说明 |
|---|---|---|
| 建筑 | `barn` | 红木谷仓，拱形双门与阁楼窗 |
| 建筑 | `farmhouse` | 农舍小屋，石砌烟囱与花箱 |
| 建筑 | `windmill` | 木质风车，四片帆布风叶 |
| 建筑 | `silo` | 圆筒粮仓，赤陶圆顶 |
| 建筑 | `chicken_coop` | 鸡舍与白母鸡 |
| 建筑 | `well` | 石砌水井，木架与吊桶 |
| 建筑 | `market_stall` | 红色与奶油色遮阳篷的集市摊位 |
| 建筑 | `greenhouse` | 木框玻璃温室与盆栽 |
| 建筑 | `stable` | 木质马厩与饲料区 |
| 建筑 | `outdoor_oven` | 砖砌室外炉灶与准备台 |
| 建筑 | `farm_shed` | 农具棚与存放箱 |
| 建筑 | `smokehouse` / `windpump` | 烟熏房、抽水风车 |
| 建筑 | `farm_office` / `root_cellar` | 农场办公室、地下储藏室 |
| 建筑 | `water_mill` / `ice_house` | 水磨、冰屋 |
| 建筑 | `farmhouse_autumn` / `barn_snow` | 秋季农舍、雪地谷仓 |
| 建筑 | `chicken_tractor` / `outdoor_pottery_kiln` | 移动鸡舍、户外陶艺窑 |
| 建筑 | `woodshed` / `outdoor_wash_station` | 木柴棚、户外洗涤台 |
| 建筑 | `outdoor_bread_oven` / `outdoor_potting_shed` | 面包窑、育苗换盆棚 |
| 建筑 | `cold_frame` | 玻璃覆盖的冷框架育苗床 |
| 建筑 | `charcoal_kiln` / `compost_shed` | 炭窑、堆肥棚 |
| 作物 | `crop_wheat` / `crop_wheat_sprout` | 成熟小麦 / 小麦幼苗 |
| 作物 | `crop_carrots` / `crop_carrot_sprout` | 成熟胡萝卜 / 胡萝卜幼苗 |
| 作物 | `crop_pumpkins` / `crop_pumpkin_sprout` | 成熟南瓜 / 南瓜幼苗 |
| 作物 | `crop_berries` / `crop_berry_sprout` | 成熟草莓 / 草莓幼苗 |
| 作物 | `crop_corn` / `crop_corn_sprout` | 成熟玉米 / 玉米幼苗 |
| 作物 | `crop_tomato` / `crop_tomato_sprout` | 成熟番茄 / 番茄幼苗 |
| 作物 | `crop_potato` / `crop_potato_sprout` | 成熟土豆 / 土豆幼苗 |
| 作物 | `crop_onion` / `crop_onion_sprout` | 成熟洋葱 / 洋葱幼苗 |
| 作物 | `crop_lettuce` / `crop_lettuce_sprout` | 成熟生菜 / 生菜幼苗 |
| 作物 | `crop_pepper` / `crop_pepper_sprout` | 成熟辣椒 / 辣椒幼苗 |
| 作物 | `crop_cabbage` / `crop_cabbage_sprout` | 成熟卷心菜 / 卷心菜幼苗 |
| 作物 | `crop_rice` / `crop_rice_sprout` | 成熟稻谷 / 稻苗 |
| 作物 | `crop_sunflower` / `crop_sunflower_sprout` | 成熟向日葵 / 向日葵幼苗 |
| 作物 | `crop_eggplant` / `crop_eggplant_sprout` | 成熟茄子 / 茄子幼苗 |
| 作物 | `crop_grape` / `crop_grape_sprout` | 成熟葡萄 / 葡萄幼苗 |
| 作物 | `crop_cauliflower` / `crop_cauliflower_sprout` | 成熟花椰菜 / 花椰菜幼苗 |
| 作物 | `crop_asparagus` / `crop_asparagus_sprout` | 成熟芦笋 / 芦笋幼苗 |
| 作物 | `crop_zucchini` / `crop_zucchini_sprout` | 成熟西葫芦 / 西葫芦幼苗 |
| 作物 | `crop_blueberry` / `crop_blueberry_sprout` | 成熟蓝莓 / 蓝莓幼苗 |
| 作物 | `crop_radish` / `crop_radish_sprout` | 成熟萝卜 / 萝卜幼苗 |
| 作物 | `crop_bean` / `crop_bean_sprout` | 成熟菜豆 / 菜豆幼苗 |
| 作物 | `crop_pea` / `crop_pea_sprout` | 成熟豌豆 / 豌豆幼苗 |
| 作物 | `crop_melon` / `crop_melon_sprout` | 成熟甜瓜 / 甜瓜幼苗 |
| 作物 | `crop_watermelon` / `crop_watermelon_sprout` | 成熟西瓜 / 西瓜幼苗 |
| 作物 | `crop_leek` / `crop_leek_sprout` | 成熟韭葱 / 韭葱幼苗 |
| 作物 | `crop_turnip` / `crop_turnip_sprout` | 成熟大头菜 / 大头菜幼苗 |
| 作物 | `crop_spinach` / `crop_spinach_sprout` | 成熟菠菜 / 菠菜幼苗 |
| 作物 | `crop_cucumber` / `crop_cucumber_sprout` | 成熟黄瓜 / 黄瓜幼苗 |
| 作物 | `crop_squash` / `crop_squash_sprout` | 成熟胡桃南瓜 / 胡桃南瓜幼苗 |
| 作物 | `crop_kale` / `crop_kale_sprout` | 成熟羽衣甘蓝 / 羽衣甘蓝幼苗 |
| 作物 | `crop_broccoli` / `crop_broccoli_sprout` | 成熟西兰花 / 西兰花幼苗 |
| 作物 | `crop_celery` / `crop_celery_sprout` | 成熟芹菜 / 芹菜幼苗 |
| 作物 | `crop_parsnip` / `crop_parsnip_sprout` | 成熟欧防风 / 欧防风幼苗 |
| 作物 | `crop_rhubarb` / `crop_rhubarb_sprout` | 成熟大黄 / 大黄幼苗 |
| 作物 | `crop_artichoke` / `crop_artichoke_sprout` | 成熟洋蓟 / 洋蓟幼苗 |
| 作物 | `crop_okra` / `crop_okra_sprout` | 成熟秋葵 / 秋葵幼苗 |
| 作物 | `crop_cardoon` / `crop_cardoon_sprout` | 成熟菊苣 / 菊苣幼苗 |
| 作物 | `crop_fennel` / `crop_fennel_sprout` | 成熟茴香 / 茴香幼苗 |
| 瓦片 | `grass_tile` | 草地菱形地块 |
| 瓦片 | `tilled_tile` | 已翻耕的空耕地地块 |
| 瓦片 | `stone_path` | 带苔藓缝隙的石板路地块 |
| 瓦片 | `grass_autumn` / `grass_snow` | 秋季草地、雪地地块 |
| 瓦片 | `dirt_tile` / `water_tile` | 泥土地块、水面地块 |
| 瓦片 | `gravel_tile` / `flower_tile` | 砾石地块、花卉地块 |
| 瓦片 | `mud_tile` / `sand_tile` | 泥土地块、沙土地块 |
| 瓦片 | `reed_tile` / `clover_tile` | 芦苇地块、三叶草地块 |
| 瓦片 | `moss_tile` / `mulch_tile` | 苔藓地块、覆盖物地块 |
| 瓦片 | `puddle_tile` / `hay_tile` | 积水地块、干草地块 |
| 瓦片 | `ice_tile` / `leaf_tile` | 冰面地块、落叶地块 |
| 瓦片 | `cobblestone_tile` / `wood_floor_tile` | 鹅卵石地块、木地板瓦片 |
| 瓦片 | `slate_tile` / `marble_tile` | 石板地块、大理石地块 |
| 瓦片 | `clay_tile` / `chalk_tile` | 黏土瓦片、白垩石地块 |
| 瓦片 | `sandstone_tile` / `pebble_tile` | 砂岩地块、圆石地块 |
| 瓦片 | `basalt_tile` | 玄武岩地块 |
| 瓦片 | `limestone_tile` | 石灰石地块 |
| 瓦片 | `terracotta_tile` / `granite_tile` | 陶土瓦片、花岗岩地块 |
| 瓦片 | `cinder_tile` | 炉渣块地块 |
| 动物 | `cow` / `chicken` / `sheep` / `pig` | 奶牛、母鸡、绵羊、小猪 |
| 动物 | `duck` / `goat` / `rabbit` / `horse` | 鸭子、山羊、兔子、马 |
| 动物 | `goose` / `turkey` | 鹅、火鸡 |
| 动物 | `calf` / `donkey` / `frog` | 小牛、驴、青蛙 |
| 动物 | `ox` / `squirrel` | 公牛、松鼠 |
| 动物 | `peacock` / `hedgehog` | 孔雀、刺猬 |
| 动物 | `lamb` / `duckling` | 羊羔、小鸭 |
| 动物 | `rooster` / `mole` | 公鸡、鼹鼠 |
| 动物 | `turtle` / `koi` | 龟、锦鲤 |
| 动物 | `cat` / `dog` | 猫、狗 |
| 动物 | `crab` / `snail` | 蟹、蜗牛 |
| 动物 | `mule` / `parrot` | 骡、鹦鹉 |
| 动物 | `bear` / `deer` | 黑熊、鹿 |
| 动物 | `fox` / `owl` | 狐狸、猫头鹰 |
| 动物 | `swan` / `pheasant` | 天鹅、雉鸡 |
| 动物 | `chick` | 小黄鸡 |
| 动物 | `badger` / `raccoon` | 貉、浣熊 |
| 动物 | `hamster` / `guinea_pig` | 仓鼠、豚鼠 |
| 动物 | `beaver` / `otter` | 海狸、水獭 |
| 动物 | `piglet` / `kitten` | 小猪崽、小猫 |
| 动物 | `quail` / `guinea_fowl` | 鹌鹑、珍珠鸡 |
| 动物 | `foal` / `gosling` | 小马驹、小鹅 |
| 动物 | `pigeon` / `sparrow` | 鸽子、麻雀 |
| 动物 | `puppy` / `fawn` | 小狗、小鹿 |
| 动物 | `heron` / `crane` | 苍鹭、鹤 |
| 动物 | `axolotl` / `newt` | 粉色 axolotl、水螈 |
| 动物 | `chameleon` / `gecko` | 变色龙、壁虎 |
| 动物 | `sable` / `ferret` / `wolverine` | 貂、黑脚雪貂、狼獾 |
| 装饰 | `oak_tree` / `apple_tree` | 橡树、苹果树 |
| 装饰 | `fence` | 45° 木栅栏段 |
| 装饰 | `hay_crate` | 干草捆、木箱与粮袋 |
| 装饰 | `flower_bed` / `pond` | 花圃、石边池塘 |
| 装饰 | `signpost` | 双向空白木路标 |
| 装饰 | `scarecrow` / `beehive` | 稻草人、木质蜂箱 |
| 装饰 | `streetlamp` / `bench` | 路灯、木质长凳 |
| 装饰 | `laundry_line` / `water_trough` | 洗衣绳、饮水槽 |
| 装饰 | `farm_cart` | 装有干草的手推车 |
| 装饰 | `garden_arch` / `wooden_bridge` | 花园拱门、木质小桥 |
| 装饰 | `mailbox` / `birdbath` | 农场邮箱、鸟浴盆 |
| 装饰 | `water_wheel` / `stone_wall` | 水车、石墙 |
| 装饰 | `compost_bin` / `wood_pile` | 堆肥箱、木柴堆 |
| 装饰 | `picnic_table` / `wheelbarrow` | 野餐桌、独轮车 |
| 装饰 | `garden_gnome` / `birdhouse` | 花园矮人、鸟屋 |
| 装饰 | `farm_flag` / `weather_vane` | 农场旗帜、风向标 |
| 装饰 | `garden_sundial` / `bird_feeder` | 花园日晷、鸟食器 |
| 装饰 | `wind_chime` / `garden_swings` | 风铃、花园秋千 |
| 装饰 | `outdoor_firepit` / `tool_rack` | 户外火坑、工具架 |
| 装饰 | `garden_lantern` / `bird_cage` | 花园灯、鸟笼 |
| 装饰 | `bee_hotel` | 蜂旅馆与竹管 |
| 装饰 | `garden_fountain` | 石质花园喷泉与水流 |
| 装饰 | `rain_barrel` | 木质雨水桶 |
| 装饰 | `outdoor_chair` | 木质户外椅与奶油色坐垫 |
| 装饰 | `garden_planter` | 陶瓷花园种植盆与绿植 |
| 装饰 | `picnic_blanket` | 红白格野餐垫与野餐篮 |
| 装饰 | `garden_table` | 木质花园茶桌与奶油色茶具 |
| 装饰 | `garden_urn` | 石质花园装饰花瓶与花卉 |
| 装饰 | `outdoor_rug` | 陶红与奶油色几何图案户外地毯 |
| 装饰 | `garden_gate` / `garden_pergola` | 木质花园门、开花凉廊 |
| 装饰 | `wooden_palisade` / `farm_statue` | 木尖桩栅栏、农场雕像 |
| UI 资源图标 | `ui_coin` / `ui_energy` / `ui_seedbag` | 金币、体力、种子袋 |
| UI 资源图标 | `ui_boost` / `ui_wood` / `ui_star` | 加速怀表、木材、星级 |
| UI 资源图标 | `ui_basket` / `ui_watering_can` | 收获篮、洒水壶 |
| UI 资源图标 | `ui_hoe` / `ui_shovel` | 锄头、铁锹 |
| UI 资源图标 | `ui_egg` / `ui_milk` / `ui_harvest` | 鸡蛋、牛奶罐、丰收袋 |
| UI 控制图标 | `ui_settings` / `ui_close` / `ui_map` | 设置、关闭、农场地图 |
| UI 组件 | `ui_button_primary` | 空白木质主按钮 |
| UI 组件 | `ui_panel_wood` | 空白木框面板 |
| UI 组件 | `ui_progress_bar` | 空白进度条框架 |
| UI 组件 | `ui_checkbox` / `ui_slider` / `ui_tab` | 勾选框、滑块、标签页 |
| UI 组件 | `ui_toggle` / `ui_dropdown` / `ui_tooltip` | 开关、下拉选择、提示气泡 |
| UI 组件 | `ui_radio` / `ui_color_picker` | 单选按钮、调色盘 |
| UI 导航与操作 | `ui_search` / `ui_filter` / `ui_notification` | 搜索、筛选、通知 |
| UI 导航与操作 | `ui_arrow` / `ui_lock` | 方向箭头、锁定 |
| UI 导航与操作 | `ui_play` / `ui_pause` | 播放、暂停 |
| UI 导航与操作 | `ui_inventory` / `ui_shop` / `ui_home` | 背包、商店、主页 |
| UI 导航与操作 | `ui_clock` / `ui_calendar` | 时钟、日历 |
| UI 资源图标 | `ui_water_drop` / `ui_fertilizer` | 水滴、肥料 |
| UI 资源图标 | `ui_seed` / `ui_heart` | 种子、爱心 |
| UI 资源图标 | `ui_trophy` / `ui_ticket` | 奖杯、票券 |
| UI 资源图标 | `ui_key` / `ui_medal` | 钥匙、奖章 |
| UI 资源图标 | `ui_compass` / `ui_hourglass` | 指南针、沙漏 |
| UI 资源图标 | `ui_book` / `ui_gift` | 农场日志、礼物 |
| UI 资源图标 | `ui_refresh` / `ui_download` | 刷新、下载 |
| UI 导航与操作 | `ui_upload` / `ui_share` | 上传、分享 |
| UI 导航与操作 | `ui_save` / `ui_help` / `ui_sound` | 保存、帮助、声音 |
| UI 导航与操作 | `ui_fullscreen` / `ui_mute` / `ui_zoom` | 全屏、静音、缩放 |
| UI 组件 | `ui_grid` / `ui_list` | 网格、列表 |
| UI 导航与操作 | `ui_sort` | 排序 |
| UI 导航与操作 | `ui_pin` | 固定 |
| UI 导航与操作 | `ui_edit` / `ui_delete` / `ui_copy` | 编辑、删除、复制 |
| UI 导航与操作 | `ui_undo` / `ui_redo` / `ui_print` | 撤销、重做、打印 |
| UI 导航与操作 | `ui_calculator` / `ui_export` / `ui_import` | 计算器、导出、导入 |
| UI 导航与操作 | `ui_qr` / `ui_barcode` / `ui_scan` | 二维码、条形码、扫描 |
| UI 导航与操作 | `ui_check` / `ui_warning` / `ui_cart` | 确认、警告、购物车 |
| UI 导航与操作 | `ui_wishlist` / `ui_reward` / `ui_achievement` | 收藏、奖励、成就 |
| UI 导航与操作 | `ui_favorite` / `ui_clipboard` / `ui_paperclip` | 收藏、剪贴板、回形针 |
| UI 导航与操作 | `ui_folder` / `ui_bookmark` / `ui_note` | 文件夹、书签、便签 |
| UI 导航与操作 | `ui_archive` / `ui_inbox` | 归档、收件箱 |
| UI 导航与操作 | `ui_receipt` / `ui_envelope` / `ui_stapler` | 收据、信封、订书机 |

## 技术规格

- **画布**：512 × 512 px，RGBA 透明背景，色键抠图后统一缩放
- **锚点**：场景素材 `(256, 471)`（底部中心）；`ui_*` 图标与组件 `(256, 256)`（正中）
- **建议游戏内缩放**：建筑 160–220 px，作物地块 128–160 px，UI 资源图标 64–128 px
- **等距投影**：`screenX = originX + (col - row) * tileW/2`，`screenY = originY + (col + row) * tileH/2`，`zIndex = row + col`（2:1 菱形瓦片，例如 128×64）
- **交互预览**：`index.html` 内含 6×6 网格试摆、铺地、UI 组件预览、示例布局与摆放坐标 JSON 导出

## 校验与 Atlas 导出

```bash
.venv/bin/python farm-assets/tools/validate_assets.py
.venv/bin/python farm-assets/tools/export_atlas.py
# 只导出部分素材并缩小单元格
.venv/bin/python farm-assets/tools/export_atlas.py --ids barn ui_coin crop_wheat --cell-size 128 --columns 2 --output-dir farm-assets/atlas-small
```

`export_atlas.py` 默认输出 `atlas/atlas.png` 与 `atlas/atlas.json`。JSON 中的 `rect` 是 Atlas 像素矩形，`anchor` 是绝对锚点，`pivot` 是左上角归一化坐标。

## 重新处理素材

```bash
python3 -m venv .venv && .venv/bin/pip install Pillow numpy
.venv/bin/python farm-assets/tools/process_assets.py
.venv/bin/python farm-assets/tools/make_contact_sheet.py
.venv/bin/python farm-assets/tools/validate_assets.py
```

把新的洋红底生成图（PNG 或无损 WebP）放进 `farm-assets/raw/` 后运行上述脚本即可自动抠图并更新 `manifest.json`；新增素材还需同步 `index.html` 的 `assets` 数组与 `tools/process_assets.py` 的分类表。同一素材 ID 不应同时存在 PNG 和 WebP 原图。
