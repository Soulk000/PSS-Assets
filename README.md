<div align="center">

# Pixel Soul Studio · 免费像素素材库

![README 浏览量](https://hits.sh/github.com/Soulk000/PSS-Assets.svg?style=flat-square&label=README%20views&color=82e3c7&labelColor=1d2a35)

**900 张透明 PNG　·　300 个题材　·　12 个分类**

所有素材均由 **Pixel Soul Studio（PSS）** 生成。每个题材都有 16、32、64 px 三种独立生成的版本。

**[打开在线素材库 ↗](https://soulk000.github.io/PSS-Assets/)**　 · 　[下载离线版](https://github.com/Soulk000/PSS-Assets/raw/refs/heads/main/PSS-Library.html)　 · 　[建议新素材](https://github.com/Soulk000/PSS-Assets/issues/new)

[![桌面版素材库，可搜索、筛选尺寸和打包下载](docs/images/library.png)](https://soulk000.github.io/PSS-Assets/)

</div>

## 找一张适合你的像素图

按分类浏览武器、道具、人物、怪物、建筑、装备、动物、食物、植物与材料、场景与家具、载具与机械和技能。也可以按下 **/** 搜索「法师」「宝箱」等关键词。

- **看细节**　鼠标悬停放大，点击打开预览。切换尺寸或点 **1:1** 查看实际像素，左右方向键切换素材。
- **挑素材**　点星标收藏。勾选多张后点「打包下载」，ZIP 会按分类整理。想带走全套，回到「全部素材」，清空搜索并选择「全部尺寸」，再点「全选结果」。
- **离线使用**　下载上方的单文件离线版，用浏览器打开即可。图片都在文件里，无需安装 PSS。收藏保存在当前浏览器中，在线版和离线版各自保存。

## 同一个题材，三种像素尺寸

从潮汐药剂到林间旅店，比较不同分辨率下的轮廓、配色和细节。点击「展示模式」即可全屏轮播 75 组作品。空格暂停，左右方向键切组，Esc 退出。

![展示模式中的冒险启程，包含药剂、宝箱、法师和旅店](docs/images/showcase.png)

## 手机浏览

<div align="center">
<img src="docs/images/weapons.png" width="37%" alt="手机端武器分类和尺寸筛选">
&nbsp;&nbsp;&nbsp;
<img src="docs/images/wizard.png" width="37%" alt="手机端月光法师预览及透明 PNG 下载">
</div>

## 本地运行与维护

直接打开 [PSS-Library.html](PSS-Library.html) 即可浏览。修改源码后在仓库根目录执行以下命令，重新生成在线入口和离线版，无需安装 npm 依赖。

~~~sh
node build.cjs
~~~

| 文件 | 用途 |
| --- | --- |
| [template.html](template.html) | 页面结构 |
| [app.js](app.js) | 搜索、收藏、预览、打包和展示 |
| [style.css](style.css) · [board.css](board.css) | 素材库与全屏展示样式 |
| [assets.js](assets.js) | 题材编号、名称、组名、分类和三种尺寸的 PNG 数据 |
| [build.cjs](build.cjs) | 生成 index.html 和 PSS-Library.html |

## 使用说明

本仓库公开素材库网页源码与示例素材，提供免费浏览与下载。当前尚未声明开源许可证或素材商用、再分发授权。如需确认使用范围，请在 [Issues](https://github.com/Soulk000/PSS-Assets/issues) 留言。
