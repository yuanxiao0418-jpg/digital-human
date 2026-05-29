# 数字人伙伴 — Vercel 部署指南

## 一键部署

### 方法 1：GitHub + Vercel（推荐）

1. **注册 Vercel**
   - 打开 https://vercel.com
   - 用 GitHub 账号登录

2. **推代码到 GitHub**
   ```bash
   cd digital-human
   git init
   git add .
   git commit -m "init"
   git remote add origin https://github.com/你的用户名/digital-human.git
   git push -u origin main
   ```

3. **在 Vercel 导入项目**
   - 打开 https://vercel.com/new
   - 选 "Import Git Repository"
   - 选你刚推的 `digital-human` 仓库
   - 点 Deploy

4. **设置环境变量**
   - 部署完成后，进入项目 Settings → Environment Variables
   - 添加：`MIMO_API_KEY` = `sk-cyke0as9yon2d8fg331g50d8ckvg9ez4apo1a60gq49v71xd`
   - 重新部署一次（让它生效）

5. **完成！** Vercel 会给你一个 `xxx.vercel.app` 域名

### 方法 2：Vercel CLI

```bash
npm i -g vercel
cd digital-human
vercel login
vercel --prod
# 按提示操作，设置环境变量 MIMO_API_KEY
```

## 项目结构

```
digital-human/
├── api/
│   └── chat.js          # Vercel Serverless Function（MiMo API 代理）
├── public/
│   ├── index.html        # 前端（纯 localStorage 存储）
│   └── manifest.json     # PWA 配置
├── vercel.json           # Vercel 部署配置
└── package.json
```

## 数据存储

所有数据存在浏览器 localStorage 中：
- `dh_bots` — 机器人列表
- `dh_chat_{id}` — 每个机器人的聊天记录
- `dh_last_bot` — 上次聊天的机器人

⚠️ 清除浏览器数据会丢失聊天记录

## 自定义域名（可选）

在 Vercel 项目 Settings → Domains 添加你自己的域名。
