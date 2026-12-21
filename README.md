# dsh-model-dropdown

DSH（DeepSeek Harness）输入框旁的双栏模型选择器：

- 左栏选服务商，右栏选该服务商的模型（鼠标悬停或点击左栏即可切换右栏）
- 选模型、改推理等级都只是草稿，点「确定」才真正切换
- 底栏是该模型的推理等级 chips
- 触发器同时显示当前模型与推理等级
- 界面文案跟随 DSH 语言设置（中文 / English），颜色使用 DSH 主题变量，明暗主题自适应

## 兼容性

- 目标宿主：DSH `^0.3.0-rc.4`（见 `package.json` 的 `engines.dsh`，即 0.3.x）
- 仅 Web 平台客户端（`dsh.client.platform: "web"`）；Host 端是空壳，不做任何事
- 依赖 DSH 0.3.x 的客户端服务、槽位和会话投影接口，DSH 升级后可能需要适配

## 安装

在 DSH 的 **Plugins** 页安装：

- 已发布到 npm 时填 `dsh-model-dropdown`
- 或从本地目录安装：在 Plugins 页选择 **Add plugin**，指向本包目录（含 `package.json` 的那一层）

安装后刷新页面（`Ctrl+R`）；若输入框旁没有变化，重启 DSH 宿主。

插件通过 `cordis.patch.yml` 禁用官方 `ui-model-selection` 并插入自己。禁用或卸载本插件即可恢复官方菜单。

## 限制

- 整体替换官方 `ui-model-selection`：官方菜单自带的模型搜索、键盘导航、`conversation.input.model.label` / `.options` / `.pane` 扩展槽位，以及同包提供的 `/model` 命令，在启用本插件期间不可用
- 面板尺寸固定（宽最多 560px，列表区高 300px、底栏 76px）
- 没有移动端专门适配

## 原理

- bundle patch（`cordis.patch.yml`）禁用官方 `ui-model-selection`，插入本插件
- 浏览器端 `lib/client.js` 通过 `window.__ModuleLoader__.load` 注册，占用 `conversation.input.model` 单占位 slot
- 数据：`ctx.remote.models.catalog()` 取 Host 当前模型目录；`ctx.sessions.binding(sessionId).session.projections.faceOf('modelSelection')` 取当前选择；`ctx.remote.session.selectModel(...)`（可续聊子代理走 `remote.subagents.selectModelByUser`）提交切换
- 文案：`ctx.locale.register` + `ctx.locale.bind`，中英两套字典
- Host 端 `lib/index.js` 是空壳

## 协议

MIT
