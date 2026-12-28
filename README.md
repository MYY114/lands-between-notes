# 交界地手记

《艾尔登法环》与《黄金树幽影》的简体中文离线图鉴，适用于 Android 8.0 及以上版本。包含 2,680 件物品、地图、装备属性、制作配方、魔法师塔与任务攻略。

**[下载 3.0 APK](https://github.com/MYY114/lands-between-notes/releases/download/v3.0.0/LandsBetween-3.0.apk)**　·　[全部版本与校验值](https://github.com/MYY114/lands-between-notes/releases)　·　[地图操作预览](https://github.com/MYY114/lands-between-notes/releases/download/v3.0.0/Map-3.0.png)

已经安装同签名旧版本时，直接打开新版 APK 进行更新。请保留原应用，卸载会清除本地进度。

## 3.0 地图操作

- 在底部选择「地图」，从右上角切换本体、幽影之地、地下或灰城。拖动平移，双指缩放，双击空白处放大。
- 缩小时保留全部符合筛选条件的点位。密集处使用彩色小点，较空的位置显示分类图标和完整名称。虚线表示参考位置。
- 点图标、数字、文字或小点都能查看该位置。数字只统计同一坐标的不同词条，同物品的多条获取路线在卡片中分开列出。
- 先查看物品简介，再点「查看详情」进入图鉴。手指附近的其他坐标另列在下方。列表中的定位按钮可以在地图中单独查看该物品。
- 可从「筛选点位」选择类别、仅看未收集或收藏。右侧列表按距离排序，能查到密集区里重叠的内容。

| 版本 | 更新内容 | 安装包 |
| --- | --- | --- |
| [3.0](https://github.com/MYY114/lands-between-notes/tree/v3.0.0) | 全部点位、同址卡片、触屏修复 | [下载](https://github.com/MYY114/lands-between-notes/releases/download/v3.0.0/LandsBetween-3.0.apk) |
| [2.0](https://github.com/MYY114/lands-between-notes/tree/v2.0.0) | 互动地图、深色装备面板、强化路线与解谜 | [下载](https://github.com/MYY114/lands-between-notes/releases/download/v2.0.0/LandsBetween-2.0.apk) |
| [1.0](https://github.com/MYY114/lands-between-notes/tree/v1.0.0) | 离线图鉴、模糊搜索与本地收藏 | [下载](https://github.com/MYY114/lands-between-notes/releases/download/v1.0.0/LandsBetween-1.0.apk) |

本仓库为非官方玩家项目。游戏名称和美术素材归各自权利人所有，相关来源见文末。


这是一个用于个人查阅的中文安卓百科，包含本体和《黄金树幽影》。打开 assets/index.html 可在桌面浏览器中预览。手机用户安装随附 APK 即可，无需运行开发工具。

## 地图更新

缩小后保留全部点位，密集处显示为彩色小点。点击数字、图标、名称或小点可查看物品简介，角标数字只计算该坐标的不同词条。附近坐标的条目另列。

## 内容与边界

物品按独立条目计数，共 2,680 条，包括本体 2,066 条、扩展 614 条。武器强化等级、重复掉落和多处拾取不重复计数。另有 211 场首领战、52 条支线、102 处地牢、419 个赐福、42 项成就、13 座魔法师塔。合计 3,519 条。

每件物品有本地图标和获取或查看方式。2,600 件物品有位置标记，其中包含附近赐福、任务起点、配方所在处等参考位置。另有 80 件未放世界地图点位，包含 47 项操作提示和一些在圆桌厅堂取得的物品，仍可通过地图搜索进入详情。地图和直线距离无法表示地下通路或建筑楼层。部分路线据地图点位、掉落表和事件条件整理，尚未逐一在游戏内走通，请留意剧情分支与版本差异。包含剧情剧透。

底栏中间打开地图，右上角切换交界地、幽影之地、地下和灰城。地图支持筛选、检索、两指缩放、按地图中心排序以及保存个人点位。点物品步骤旁的地图图标可以放大位置，地图标题右侧可跳到大地图。

探索手册中的魔法师塔含本体 12 座与幽影之地 1 座，列出 75 个步骤、37 个塔楼步骤配图和奖励链接。部分步骤展示赐福实景作为地标。共内置 418 张赐福实景，尚未覆盖每步实际操作。黑刀附有用户提供的战技画面，其余武器提供文字说明。

装备面板按未强化值展示，400 件武器、79 面盾牌可查看攻击、减伤、加成、需求、被动和默认战技。704 件防具展示减伤与抵抗力等属性。基础攻击与加成使用 1.17 数据，防御等部分字段参考 ERDB 旧版本和社区资料。法术强度随角色数值改变，未提供角色配点模拟。

43 种强化材料共有 1,519 条来源记录。可按获取方式或地区切换，35 种连接铃珠购买流程。检索时也可输入“灵珠”。104 本制作笔记可从成品跳到材料，含基础配方共 187 种成品。

应用无需账号和联网权限。点开 BWIKI 与资料链接会调用外部浏览器，需要联网。收藏、进度与历史位于当地 WebView 存储中，清除应用数据或卸载会删除记录。切换设备不会自动同步。

## 扩充数据

运行界面在 assets/index.html、assets/style.css、assets/app.js、assets/equipment.js、assets/guide.js、assets/atlas.js 以及同名样式文件 中。安卓入口在 src/MainActivity.java 中。地图采用离线图块，人物、装备与首领以固定编号关联。

1. 用 UTF-8 编辑器打开 data/catalog.json，在 records 中查找条目。建议先复制一份作备份。
2. 用 n、en、tc、py、alt 分别设置简体名称、英文名、繁体名、拼音及首字母、空格分开的别名。id 必须唯一，已发布的条目应保留原 id，确保收集进度继续有效。
3. desc 对应简介，steps 是顺序步骤，stat 是属性名和值的数组，rel 是其他条目的编号数组。d 为 1 表示扩展，为 0 表示本体。k 使用 labels 中已有的分类编号。图片放入 assets/items，以数字图标编号命名为 .webp 文件，在 ic 填入同一数字。
4. at 是位置数组。每项依次为图层、横坐标、纵坐标、类别数字、显示名。图层使用 overworld、underground、ashen 或 dlc。坐标从左上角算起，取值在 0 到 256 之间。类别数字为 1 表示对应标记，0 表示参考地标。routes 可指定多个来源，每项包含地点、获取说明和可选的点位。routeNote 指定步骤区标题。
5. panel 是武器与盾牌的面板数据，defense 为防具属性。steps 中每个步骤可配一条 events 数据或空值，三项依次为 at 对应下标或坐标数组、实景图片相对路径、图片标题。rewards 和 towers 指向塔与奖励的编号。multi 表示可切换来源，routes 扩展字段为方式、份数、同一来源的其他坐标。bell 与 unlock 指向铃珠，sells 记录货物。products、book、mats、uses 对应成品、笔记、所需材料与用量、材料用途。
6. 在工程目录执行下列命令。使用 Node.js 18 或更高版本，不需要安装 npm 依赖。import 校验后把词条写入运行时 assets/db.js。data/guides.txt 和 paths.txt 仅留作早期路线编辑底稿，当前发布内容以 catalog.json 为准。

```powershell
node catalog.cjs import
node catalog.cjs check
```

## 在 Windows 重新构建

准备 JDK 17、Android SDK Platform 35、Build Tools 35.0.0 和 PowerShell。设置 JAVA_HOME 与 ANDROID_HOME 后执行下列命令。首次使用会在工程的同级 atlas-signing 目录创建个人签名文件，请单独妥善保存。

```powershell
.\build.ps1
```

可以通过 -Jdk、-Platform、-Tools、-Keys 和 -Out 指定路径。成品默认写在 dist。编译脚本自动完成资源打包、DEX 转换、对齐、签名和验签。当前最低安装版本为 Android 8.0，建议使用已更新的 Android System WebView。

**保留更新签名。** 为保护签名密钥，本源码包不包含私钥。自行编译时请使用自己的签名密钥。覆盖安装需要同一个签名和包名，并在 AndroidManifest.xml 中递增 versionCode。若使用不同签名，建议另设测试包名并同步修改 Java 包路径，避免清空原应用的收藏。

## 归属与复核

- [交界地典籍](https://github.com/culac2nith/elden-ring-archive) 提供中文名称、地区关系、探索目录、参考地点和地图图层，其仓库内的 data/SOURCES.md 载有来源说明。
- [Elden Ring Automatic Checklist](https://github.com/CyberGiant7/Elden-Ring-Automatic-Checklist) 与 [Elden Ring Compass](https://github.com/EthanShoeDev/elden-ring-compass) 提供收集清单、分类、图标和数据参数。
- [Unpacked Msg](https://github.com/HigorFr/Elden-Ring-Unpacked-msg)、[ERDB](https://github.com/EldenRingDatabase/erdb)、[Paramdex](https://github.com/soulsmods/Paramdex) 用于核对中英文、基础属性和配方。部分参数与版本相关。
- [SoulsRandomizers](https://github.com/thefifthmatt/SoulsRandomizers) 用于核对拾取、敌人、商店和地标的事实数据。[ER Guide](https://github.com/aether-auto/er-guide) 提供地图与点位的上游资料。
- [Elden Ring Weapon Calculator](https://github.com/ThomasJClark/elden-ring-weapon-calculator) 用于核对武器数据。[Eldenpedia 赐福](https://eldenring.wiki.gg/wiki/Sites_of_Grace) 提供赐福场景参考和实景图，[制作笔记](https://eldenring.wiki.gg/wiki/Cookbooks)用于交叉核对配方。
- [Fextralife](https://eldenring.wiki.fextralife.com/) 提供塔楼实景及部分装备、获取位置参考。部分路线另参考 [决斗盾](https://kotaku.com/elden-ring-shadow-erdtree-dueling-shield-guide-1851558768)、[巨人山顶东部地图](https://eldenring.wiki.gg/wiki/Map_Mountaintops_of_the_Giants%2C_East)、[狙击弓护符](https://eldenring.wiki.gg/wiki/Sharpshot_Talisman) 和 [黑刀](https://eldenring.wiki.gg/wiki/Black_Knife)。战技画面来自黑刀参考图，保存在 assets/combat/black.jpg。
- 物品名、游戏图标与地图美术等归 FromSoftware、Bandai Namco 等相应权利人所有。地图由 Fextralife 社区整理。第三方代码许可不等同于游戏美术的再分发许可，使用第三方素材时请自行核实授权。
- 标题字为 Noto Serif SC，界面图标使用 Lucide。随附许可在 assets/licenses 中。封面 assets/hero.png 通过内置 imagegen 生成，完整提示词在 cover-prompt.txt。
- 已验证 APK v2 和 v3 签名、对齐与离线资源完整性。浏览器手机尺寸模拟验证了检索、详情、地图操作、收藏、进度保留和返回。尚未在真实安卓手机上试装。


