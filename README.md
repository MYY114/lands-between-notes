# 交界地手记 1.0

这是一个用于个人查阅的中文安卓百科，包含本体和《黄金树幽影》。打开 assets/index.html 可在桌面浏览器中预览。手机用户安装随附 APK 即可，无需运行开发工具。

## 内容与边界

物品按独立条目计数，共 2,680 条，包括本体 2,066 条、扩展 614 条。武器强化等级、重复掉落和多处拾取不重复计数。另有 211 场首领战、52 条支线、102 处地牢、419 个赐福、42 项成就。合计 3,506 条。

每个物品条目都引用本地图片，2,094 个物品提供地图点位或参考位置。图标相同的物品会共用图片。缺少准确坐标时提供附近地标或文字线索，室内楼层与行走路线不能由直线距离推断。物品中 190 条使用专项整理的路线，部分装备同属一套奖励，沿用相同流程。675 条标为获取线索或关联任务线索。其他内容包括商店、掉落、合成、操作说明与数据整理的步骤。不要将本目录视为官方逐条验证的攻略。含剧情剧透。

应用无需账号和联网权限。点开 BWIKI 与资料链接会调用外部浏览器，需要联网。收藏、进度与历史位于当地 WebView 存储中，清除应用数据或卸载会删除记录。切换设备不会自动同步。

## 扩充数据

运行界面在 assets/index.html、assets/style.css、assets/app.js 中。安卓入口在 src/MainActivity.java 中。地图采用离线图块，人物、装备与首领以固定编号关联。

1. 用 UTF-8 编辑器打开 data/catalog.json，在 records 中查找条目。建议先复制一份作备份。
2. 用 n、en、tc、py、alt 分别设置简体名称、英文名、繁体名、拼音及首字母、空格分开的别名。id 必须唯一，已发布的条目应保留原 id，确保收集进度继续有效。
3. desc 对应简介，steps 是顺序步骤，stat 是属性名和值的数组，rel 是其他条目的编号数组。d 为 1 表示扩展，为 0 表示本体。k 使用 labels 中已有的分类编号。图片放入 assets/items，以数字图标编号命名为 .webp 文件，在 ic 填入同一数字。
4. at 是位置数组。每项依次为图层、横坐标、纵坐标、类别数字、显示名。图层使用 overworld、underground、ashen 或 dlc。坐标从左上角算起，取值在 0 到 256 之间。类别数字为 1 表示对应标记，0 表示参考地标。routes 可指定多个来源，每项包含地点、获取说明和可选的点位。routeNote 指定步骤区标题。
5. 在工程目录执行下列命令。使用 Node.js 18 或更高版本，不需要安装 npm 依赖。import 校验后把词条写入运行时 assets/db.js。data/guides.txt 和 paths.txt 仅留作早期路线编辑底稿，当前发布内容以 catalog.json 为准。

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

**保留更新签名。** 为保护签名密钥，本源码包不包含私钥。本次安装包对应的签名目录留在原工作区的 work/signing 下。原电脑上可将 -Keys 参数指向该目录。覆盖安装需要同一个签名和包名，并在 AndroidManifest.xml 中递增 versionCode。若使用不同签名，建议另设测试包名并同步修改 Java 包路径，避免清空原应用的收藏。

## 归属与复核

- [交界地典籍](https://github.com/culac2nith/elden-ring-archive) 提供中文名称、地区关系、探索目录、参考地点和地图图层，其仓库内的 data/SOURCES.md 载有来源说明。
- [Elden Ring Automatic Checklist](https://github.com/CyberGiant7/Elden-Ring-Automatic-Checklist) 与 [Elden Ring Compass](https://github.com/EthanShoeDev/elden-ring-compass) 提供收集清单、分类、图标和数据参数。
- [Unpacked Msg](https://github.com/HigorFr/Elden-Ring-Unpacked-msg)、[ERDB](https://github.com/EldenRingDatabase/erdb)、[Paramdex](https://github.com/soulsmods/Paramdex) 用于核对中英文、基础属性和配方。部分参数与版本相关。
- [SoulsRandomizers](https://github.com/thefifthmatt/SoulsRandomizers) 用于核对拾取、敌人、商店和地标的事实数据。[ER Guide](https://github.com/aether-auto/er-guide) 提供地图与点位的上游资料。
- 物品名、游戏图标与地图美术等归 FromSoftware、Bandai Namco 等相应权利人所有。地图由 Fextralife 社区整理。第三方代码许可不等同于游戏美术的再分发许可，发布前需要核实授权。
- 标题字为 Noto Serif SC，界面图标使用 Lucide。随附许可在 assets/licenses 中。封面 assets/hero.png 通过内置 imagegen 生成，完整提示词在 cover-prompt.txt。
- 已验证 APK v2 和 v3 签名、对齐与离线资源完整性。浏览器手机尺寸模拟验证了检索、详情、地图操作、收藏、进度保留和返回。尚未在真实安卓手机上试装。

