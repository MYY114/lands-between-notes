# 亚楠手记 1.0

《血源诅咒》本体与《老猎人》中文离线参考应用。包名为 `cn.yharnam.notes`，可与交界地手记并存。支持 Android 8.0 及以上系统，请使用近期版本的 Android System WebView。也可直接在桌面浏览器打开 `assets/index.html`。

## 如何查位置

1. 在首页搜索部分名称、拼音首字母、别名或区域。试试“落叶”“电锯”“血岩”“亚楠中心”。
2. 点物品进入路线。点击照片查看起点实景，点击起点名称打开同地区清单。可按灯点筛选，部分地区也包括从别处出发经过这里的物品。
3. 选择不同来源。血岩可切换本体、渔村、灵视商店和地牢。脐带有四条获取路线。点击每步左侧数字可记录进度，标记收集与记录步骤相互独立。
4. 点“查看定位”打开对应分区图。红圈标出编号或参考地标，徽章出售的装备标的是解锁途径。点击全图、缩放或定位，双指缩放，单指拖动。底栏列出与这张图关联的物品，点击可进详情。原图其他编号是静态图例。“查看出发地分区图”只给区域参考。
5. 中间的地区入口可浏览分区图。图鉴、收藏、已收集清单都支持筛选。Android 返回键可关闭图片、返回上一页或退出。

## 数据范围

共 350 个条目，432 条获取路线，含 42 件左右手装备、125 件服装、12 件猎人工具、27 种符文、25 种圣杯等。素材包含 350 张物品图、67 张场景及地区图和 76 张分区图。305 个条目至少有一条路线配有定位，含拾取编号、附近地标、首领战场及解锁地点。其余包含地牢、支线和随机来源等，按文字、层数和条件说明。

同种冷血或符文、同名物品的重复来源并未逐一拆分。未收录全套血宝石、所有失落和异质变体、每处可重复拾取、所有铭文或每一步的实机画面。资料包含剧情剧透，路线并未逐一在游戏中实测。个别物品需要特典、联机服务或特定任务进度。命名采用简体译名及常见别名，不同译本可能存在差异。

## 数据编辑和构建

运行时采用本地 HTML、CSS 和 JavaScript。应用不申请联网权限。进度保存在 WebView 的本机存储，卸载或清除应用数据会删除。外部资料链接调用系统浏览器。

- `data/catalog.json` 是可编辑的完整数据。项目编号 `id` 和获取方式次序与个人进度相关，发布后应尽量保留。名称字段包括 `n`、`tc`、`en`、`alt`、`py`。分类为 `cat`，图片键为 `ic`。属性在 `panel`，关联条目在 `rel`、`members` 和 `unlock`。
- `rs` 是路线数组。每条以 `a` 指向从零开始的地区序号，`p` 是从一开始的灯点序号。`end` 是目标，`steps` 是中文步骤，`tip` 是时机或注意事项。`pin` 的 `a` 和 `j` 分别是地区及分图序号，从零开始，坐标从图的左上角按百分比计算。`via` 表示徽章关联。每条 `ref` 是对应英文维基网址的相对路径。
- 修改后在工程目录运行 `node catalog.cjs`，重新生成 `assets/db.js`。运行 `node catalog.cjs --check` 检查文件与数据是否同步。建议使用 Node.js 20 或更新版本，无需第三方 npm 包。
- 安卓构建需要 JDK 17、Android SDK 平台 35 和 Build Tools 35。设置 JAVA_HOME 和 ANDROID_HOME 后在 PowerShell 执行下方命令，也可直接传入目录。

```powershell
node catalog.cjs --check
./build.ps1 -Jdk $env:JAVA_HOME -Platform "$env:ANDROID_HOME/platforms/android-35" -Tools "$env:ANDROID_HOME/build-tools/35.0.0"
```

APK 输出至 `dist`。首次运行会在上一级目录的 `yharnam-signing` 中生成本地签名文件。自行构建使用其他签名不能直接覆盖已分发 APK。请单独保管签名文件。源码归档不含任何密钥或口令。

## 参考资料与署名

物品、装备数值、图标、灯点与分区图主要参考 [Bloodborne Wiki](https://www.bloodborne-wiki.com/) 各条目及贡献者。有关获取位置的主要索引包括 [地区](https://www.bloodborne-wiki.com/p/locations.html)、[宝物列表](https://www.bloodborne-wiki.com/2017/03/treasures.html)、[武器](https://www.bloodborne-wiki.com/p/weapons.html)、[符文](https://www.bloodborne-wiki.com/p/caryll-runes.html)、[圣杯](https://www.bloodborne-wiki.com/p/chalices.html)。另参考 [iforgottosave 和 ZKjellberg 的流程清单](https://github.com/iforgottosave/bloodborne-cheat-sheet-complete-edition) 核对路径。

中文说明和索引为重新整理，图片已转换为 WebP，应用叠加定位圈和中文导航。原始媒体链接逐项保存在 `data/media.json`。按维基条目标明的 [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) 共享适用的社群资料和相关改编。游戏画面、专有名称、商标及其他第三方作品的权利归各自权利人，社群许可不替代原权利人许可。本应用为非官方个人查阅工具，未获官方背书。Noto Serif SC 和 Lucide 的许可保留在 `assets/licenses`。
