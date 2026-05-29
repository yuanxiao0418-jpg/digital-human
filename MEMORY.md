# MEMORY.md

## 用户信息
- GitHub: yuanxiao0418-jpg (Jun-hub666)
- 邮箱: 15256906852@163.com / yuanxiao0418@gmail.com
- 无技术背景，需要我主导操作和详细指导
- 时区: Asia/Shanghai

## 项目：数字人伙伴 v3.0
- 基于小米 MiMo 大模型的 AI 数字人 PWA App
- 技术栈：Vercel Serverless + Upstash Redis + 纯前端
- GitHub: https://github.com/yuanxiao0418-jpg/digital-human
- 部署: Vercel (已配置 MIMO_API_KEY 环境变量)
- 本地代码: /root/.openclaw/workspace/digital-human/
- 功能: 多机器人聊天、自定义性格癖好、流式输出、深色主题、PWA

## v3.0 新增功能
- 多用户系统：每个用户独立 userId，聊天记录云端同步
- 管理后台：/admin.html，密码保护，可查看所有用户和聊天记录
- PWA 离线支持：Service Worker 缓存
- 手机端适配：100dvh 视口、键盘适配、长按复制
- 数据导出/导入：JSON 格式备份恢复

## MiMo API
- Endpoint: https://api.xiaomimimo.com/v1/chat/completions
- 模型: mimo-v2-flash
- Key: sk-cyke0as9yon2d8fg331g50d8ckvg9ez4apo1a60gq49v71xd

## 需要的环境变量（Vercel）
- MIMO_API_KEY — MiMo API 密钥
- UPSTASH_REDIS_REST_URL — Upstash Redis URL
- UPSTASH_REDIS_REST_TOKEN — Upstash Redis Token
- ADMIN_KEY — 管理后台密码

## 重要约定
- 用户不会操作 GitHub/Vercel 等工具，需要详细步骤指导
- 代码改动后需要帮推到 GitHub（Vercel 自动重新部署）
