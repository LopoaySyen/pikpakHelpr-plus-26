# pikpakHelpr-plus-26
## 简介
    一个实现在PikPak分享页直接下载文件的TamperMonkey油猴脚本。
    是对（原仓库）https://github.com/jdysya/pikpakHelpr-plus 的一些修改。
## 相比于原插件的修改
- 实现直接在PikPak分享页实现对文件的下载。
~~（我不知道这个插件初始是否有这种功能，反正我在使用时没有~）~~
- 增加了文件搜索与下载进度条。
- 增加了对下载文件的简单后处理（允许控制遇到重复文件时执行的操作）
- 增加了下载失败重试。
- 优化性能（顺序 -> 并行）。
## 界面
![alt text](assets/pik1.png)
![alt text](assets/pik2.png)
![alt text](assets/pik3.png)
## 安装
本人没有了解过油猴脚本的安装与发布，故，若您要测试此脚本，请参照如下方案自助。

    在TamperMonkey油猴管理面板处自行新建添加空白脚本，并将本项目中的 pikpak_plus_26.user.js 的内容复制到自行添加的空白脚本中并保存（快捷键Ctrl+S)。
## 说明
本脚本为作者为解决偶发事项临时编写，修改，应用。故不保证后续维护，故建议仅进行测试，不做长期使用。

## 许可

[jdysya 的原始脚本](https://github.com/jdysya/pikpakHelpr-plus)保留 [MIT 许可](LICENSE.upstream)。LopoaySyen 的原创修改采用 [MIT + NO CLAUDE（MITNC-1.0）](LICENSE)。分发完整脚本时，请保留两份许可及相应声明，并遵守 MITNC-1.0 第 2 条对原创修改的限制。
