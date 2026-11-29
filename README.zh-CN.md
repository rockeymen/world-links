# 世界连线

[English](README.md) · **简体中文**

把已有的 Three.js 网页世界用传送门连起来，也可以接入游客联机。世界仍然托管在自己的域名上，保留原有的渲染、第一人称视角、操作和素材。每个世界可在自己的 Cloudflare 账户下运行联机房间。

**本仓库包含 SDK、可选的联机后端，以及首次部署和接入所用的 AI 技能。不包含公开试玩世界的场景源码或素材。**

## 在线演示

**[试玩浮空枢纽](https://nexus.rockeymen.xyz/)**

走进传送门可以前往其他世界；点击「加入房间」可体验游客联机。

## 网页还没上线？

在 AI 编程助手中打开本地项目，然后发送：

> 读取 https://github.com/rockeymen/world-links/blob/main/skills/deploy-world-cloudflare/SKILL.md，把当前项目首次部署到我自己的 Cloudflare Workers。先只部署静态网页，不开联机，不改域名。

助手会构建并检查网页。需要授权时，在浏览器里登录 Cloudflare，给 Wrangler 授权即可。不需要购买域名。[首次部署流程](skills/deploy-world-cloudflare/SKILL.md)

## 给已有的 3D 世界接入世界连线

在 AI 编程助手中打开已有的 3D 项目，然后发送：

> 阅读 https://github.com/rockeymen/world-links 的 AGENTS.md 和接入技能。保留现有渲染、第一人称视角、移动、路由和部署。若加入角色游览，默认使用共用的第三人称跟随模式。传送门的位置、目的地、落点或角色高度不明确时先问我。先做单人传送；我确认后再开联机，并用两个独立的浏览器会话验证。

**按自己的场景调整。** 你或你的 AI 都可以自行调整角色大小、移动传送门、修改传送门的目的地网址。改完传送门，记得实走一遍，确认走得进去、去的是对的世界。

**登记到公开目录（可选）。** 把世界名称、公开的 HTTPS 网址和一张可公开展示的封面发到 [rockeymen@gmail.com](mailto:rockeymen@gmail.com)。不登记也能用：直接访问、已配置的传送门和已开启的联机都不受影响，只是不会出现在共享的「世界」目录里。

- [开发者接入文档](docs/integrate.md)
- [在 Cloudflare 上自托管联机](docs/cloudflare.md)
- [AI 接入流程](skills/world-links/SKILL.md)
- [现有世界的改版与回归检查](skills/world-links/references/upgrade-and-verify.md)
- [设置角色活动范围](docs/movement-bounds.md)

- [共享形象目录和模型格式](docs/avatar-catalog.md)

## 目前支持什么？

- 在明确配置的 HTTPS 世界之间传送。可选的[公开世界目录](registry/worlds.json)可通过 GitHub Raw 获取；传送门不依赖目录，也不要求统一登录。
- 传送时保留临时游客昵称、形象和语言选择。抵达位置由目的地决定。
- 可选的房间联机，支持同步位置与动作，以及发送简短文字。动作可通过 WebRTC 直连，连不上时由 WebSocket 转发。聊天和连接协调均经由房间服务器。
- 每个世界独立设置房间人数上限；房间满了或连不上时，仍可单人游览。
- 自带两款火柴人形象和可选的基础控制器，不必替换原有的移动逻辑。

这是开发者预览版，不是生产级公共聊天服务。目前不包含实名认证、账户登录、聊天记录、目录自动投稿、内容审核服务、托管 TURN，也不支持 Three.js 以外的引擎。

详见[房间交流：预置短语或自由聊天（二选一）](docs/communication.md)。

## 开源协议

仓库里的代码和文档采用 [BSD 3-Clause](LICENSE) 协议。Three.js 依其自身协议授权。外部世界及素材仍归各自权利人所有。
