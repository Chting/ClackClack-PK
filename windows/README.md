# Windows 10 / 11 x64 版

安装版和免安装版包含相同的桌宠程序、WebView2 加载库和中文使用说明。两者都使用独立于原版的标识 local.clack.shiftduels，在同一 Windows 用户下共享定制版设置。安装版通过 NSIS 为当前用户创建开始菜单入口和卸载项。安装版和桌宠主程序均无商业代码签名。

## 构建

在此目录中使用 Node.js 24、7-Zip 和 NSIS 3.13。准备原作者发布的 [0.2.44 Windows x64 安装包](https://github.com/Chingyim/Clack-Clack/releases/tag/v0.2.44) 和微软的 [WebView2 Evergreen 引导程序](https://go.microsoft.com/fwlink/p/?LinkId=2124703)。将它们放到独立的临时目录，下面的示例用 WORK 表示该目录的绝对路径。7-Zip 的命令默认为 7zz，也可通过 SEVENZIP 指定可执行文件。

```sh
node --test ../duel.test.mjs
node prepare.mjs "$WORK/Clack-Clack-0.2.44-Windows-x64-setup.exe" "$WORK/stage"
(cd "$WORK/stage" && 7zz a -tzip -mx=9 "$WORK/ShiftDuel-portable.zip" ClackClack-ShiftDuel/)
makensis -INPUTCHARSET UTF8 "-DSTAGE=$WORK/stage" "-DBOOTSTRAPPER=$WORK/MicrosoftEdgeWebview2Setup.exe" "-DTARGET=$WORK/ShiftDuel-setup.exe" setup.nsi
```

构建脚本只接受通过摘要校验的原版安装包，并要求使用新的暂存目录。两个平台共用上一级的 frontend.mjs 和换班规则。Windows 版调整只读数据区中的前端资源、资源元数据、应用标识和 PE 校验和。原生代码段、导入表和 WebView2Loader.dll 保持原样。

安装向导按照[微软的部署文档](https://learn.microsoft.com/en-us/microsoft-edge/webview2/concepts/distribution)检查电脑级和用户级运行时版本。缺少运行时时会询问是否使用随包提供的微软引导程序联网安装。免安装版需要电脑上已有 WebView2 运行时。

## 验证范围

Windows 安装包和免安装版已解压比对。主程序、WebView2 加载库和使用说明逐字节一致。已核对安装包 CRC、PE 结构和内嵌界面资源，并在离线 Chromium 中验证对决动画、设置同步及「关于」页面。当前版本尚未在 Windows 实机运行安装向导。

[查看本版下载文件的 SHA-256 校验值](https://github.com/Chting/ClackClack-PK/releases/download/v0.2.44-pk.2/SHA256SUMS.txt)
