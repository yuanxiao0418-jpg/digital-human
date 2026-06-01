# 数字人伙伴 v3.0

AI 数字人聊天 PWA 应用，基于小米 MiMo 大模型。

## ✨ 功能

- 🤖 **多机器人**：5 种预设性格（露娜/库洛/空/摩卡/霓虹），支持自定义创建
- 💬 **流式对话**：逐字输出，实时体验
- 👥 **多用户系统**：每个用户独立 ID，聊天记录云端同步
- 🔐 **管理后台**：`/admin.html` 查看所有用户和聊天记录
- 📱 **手机适配**：PWA 可安装到桌面，适配手机键盘，安全区域适配
- 📋 **长按复制**：手机上长按消息可复制
- 📤 **数据备份**：导出/导入 JSON 格式聊天记录
- 🌙 **深色主题**：护眼暗色界面

## 🚀 部署到 Vercel

### 第一步：注册账号

1. 注册 [Vercel](https://vercel.com)（用 GitHub 登录）
2. 注册 [Upstash](https://upstash.com)（用 GitHub 登录），创建一个 **Redis 数据库**（选免费套餐）

### 第二步：推代码

```bash
cd digital-human
git init
git add .
git commit -m "init"
git remote add origin https://github.com/你的用户名/digital-human.git
git push -u origin main
```

### 第三步：在 Vercel 导入项目

1. 打开 [vercel.com/new](https://vercel.com/new)
2. 选 "Import Git Repository" → 选 digital-human 仓库
3. 点 Deploy

### 第四步：设置环境变量

在 Vercel 项目 **Settings → Environment Variables** 添加：

| 变量名 | 说明 | 来源 |
|--------|------|------|
| `MIMO_API_KEY` | MiMo API 密钥 | 小米 MiMo 平台 |
| `UPSTASH_REDIS_REST_URL` | Redis URL | Upstash 控制台 → REST URL |
| `UPSTASH_REDIS_REST_TOKEN` | Redis Token | Upstash 控制台 → REST Token |
| `ADMIN_KEY` | 管理后台密码 | 自己设定一个 |

设置完后**重新部署一次**。

### 第五步：完成！

- 用户访问：`https://你的项目.vercel.app`
- 管理后台：`https://你的项目.vercel.app/admin.html`

## 📁 项目结构

```
digital-human/
├── api/
│   ├── _redis.js       # Redis 客户端（Upstash REST）
│   ├── chat.js         # MiMo API 代理（流式对话 + 超时保护）
│   ├── user.js         # 用户注册/查询
│   ├── messages.js     # 聊天消息存储/读取（Pipeline 批量写入）
│   └── admin.js        # 管理后台 API（SCAN 替代 KEYS）
├── public/
│   ├── index.html      # 前端主页面（移动端优化）
│   ├── admin.html      # 管理后台页面（XSS 安全修复）
│   ├── sw.js           # Service Worker（PWA 离线 + 缓存管理）
│   └── manifest.json   # PWA 配置（含 maskable icon）
├── vercel.json         # Vercel 部署配置
├── package.json
└── MEMORY.md           # 项目记忆文件
```

## 📱 手机端使用

1. 用手机浏览器打开应用地址
2. **iOS Safari**：点分享按钮 → "添加到主屏幕"
3. **Android Chrome**：点菜单 → "添加到主屏幕"
4. 安装后可像原生 App 一样使用

## 💾 数据存储

- **云端**（有 Redis 时）：Upstash Redis 存储用户和聊天记录
- **本地**（无 Redis 时）：浏览器 localStorage 作为回退
- 首次启用云端时，会自动将本地数据迁移上去

## 🔐 管理后台

访问 `/admin.html`，输入 `ADMIN_KEY` 环境变量设置的密码即可：

- 查看所有注册用户
- 查看每个用户的聊天记录
- 全局统计（用户数、消息数）
