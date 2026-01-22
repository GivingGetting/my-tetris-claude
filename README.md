# 俄罗斯方块 (Tetris Web Game)

一个基于 React + Supabase 的网页版俄罗斯方块游戏，支持用户注册登录和游戏数据统计。

![Game Screenshot](https://img.shields.io/badge/Game-Tetris-blue)
![React](https://img.shields.io/badge/Frontend-React%20%2B%20Vite-61DAFB)
![Supabase](https://img.shields.io/badge/Backend-Supabase-3ECF8E)
![Vercel](https://img.shields.io/badge/Deploy-Vercel-000000)

## 功能特性

### 游戏功能
- 经典俄罗斯方块玩法
- 7 种标准方块 (I, O, T, S, Z, J, L)
- 下一个方块预览
- 幽灵方块（显示落点位置）
- 消行计分系统
- 等级提升，速度加快
- 暂停/继续功能

### 用户系统
- 邮箱注册/登录 (Supabase Auth)
- 登录状态持久化

### 数据统计
- 游戏历史记录
- 最高得分
- 总消行数
- 平均得分
- 最高等级
- 总游戏时间

## 技术栈

| 层级 | 技术 |
|------|------|
| 前端 | React 18 + Vite |
| 后端 | Supabase (PostgreSQL + Auth) |
| 部署 | Vercel |
| 渲染 | HTML5 Canvas |

## 部署指南

### 1. 设置 Supabase

1. 去 [supabase.com](https://supabase.com) 创建账号并新建项目

2. 在 SQL Editor 中运行以下 SQL 创建数据表：

```sql
-- 游戏记录表
create table games (
  id bigint primary key generated always as identity,
  user_id uuid references auth.users(id) on delete cascade,
  score int not null,
  lines int not null,
  level int not null,
  duration int not null,
  played_at timestamp with time zone default now()
);

-- 启用行级安全
alter table games enable row level security;

-- 用户只能查看自己的记录
create policy "Users can view own games" on games
  for select using (auth.uid() = user_id);

-- 用户只能插入自己的记录
create policy "Users can insert own games" on games
  for insert with check (auth.uid() = user_id);
```

3. 在 Settings -> API 中获取：
   - Project URL (如 `https://xxx.supabase.co`)
   - anon public key

### 2. 部署到 Vercel

1. Fork 或克隆此仓库到你的 GitHub

2. 在 [Vercel](https://vercel.com) 导入项目

3. 添加环境变量：
   - `VITE_SUPABASE_URL` = 你的 Supabase Project URL
   - `VITE_SUPABASE_ANON_KEY` = 你的 Supabase anon key

4. 部署！

### 3. 配置自定义域名（可选）

在 Vercel 项目设置中添加你的域名 `daystarwin.com`

## 本地开发

```bash
# 克隆项目
git clone https://github.com/GivingGetting/tetris-claude.git
cd tetris-claude

# 安装依赖
cd client && npm install

# 创建环境变量文件
cp .env.example .env.local
# 编辑 .env.local 填入你的 Supabase 配置

# 启动开发服务器
npm run dev
```

访问 http://localhost:5173

## 游戏操作

| 按键 | 操作 |
|------|------|
| `←` `→` | 左右移动 |
| `↑` | 旋转方块 |
| `↓` | 加速下落 |
| `空格` | 硬降（直接落到底部） |
| `P` | 暂停/继续 |
| `Enter` | 开始游戏 |

## 项目结构

```
tetris-claude/
├── client/                    # React 前端
│   ├── src/
│   │   ├── components/
│   │   │   ├── Game/          # 游戏核心组件
│   │   │   ├── Auth/          # 登录/注册组件
│   │   │   └── Stats/         # 统计组件
│   │   ├── hooks/
│   │   │   └── useTetris.js   # 游戏逻辑 Hook
│   │   ├── services/
│   │   │   ├── api.js         # API 函数
│   │   │   └── supabase.js    # Supabase 客户端
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example           # 环境变量示例
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
├── vercel.json                # Vercel 部署配置
├── package.json
└── README.md
```

## 计分规则

| 消除行数 | 基础分数 |
|----------|----------|
| 1 行 | 100 |
| 2 行 | 300 |
| 3 行 | 500 |
| 4 行 (Tetris) | 800 |

实际得分 = 基础分数 × (等级 + 1)

硬降额外加分：下落距离 × 2

## 等级系统

- 每消除 10 行升一级
- 等级越高，方块下落速度越快
- 速度公式：`1000ms - 等级 × 100ms`（最快 100ms）

## License

MIT

## 致谢

本项目由 Claude Code (Anthropic) 协助开发。
