#!/bin/bash

echo "🎮 教育游戏平台后端设置向导"
echo "================================"

# 检查 Node.js
if ! command -v node &> /dev/null; then
    echo "❌ Node.js 未安装。请先安装 Node.js 18+ 版本。"
    exit 1
fi

echo "✅ Node.js $(node --version) 已安装"

# 检查 .env 文件
if [ ! -f ".env" ]; then
    echo "📝 创建环境变量文件..."
    cp .env.example .env
    echo "⚠️  请编辑 .env 文件并添加你的 Supabase 凭证："
    echo "   - SUPABASE_URL"
    echo "   - SUPABASE_ANON_KEY" 
    echo "   - SUPABASE_SERVICE_ROLE_KEY"
    echo "   - JWT_SECRET"
    echo ""
    echo "完成后请重新运行此脚本。"
    exit 0
fi

echo "✅ 环境变量文件存在"

# 检查依赖
if [ ! -d "node_modules" ]; then
    echo "📦 安装依赖包..."
    npm install
fi

echo "✅ 依赖已安装"

# 提示数据库设置
echo ""
echo "🗄️ 数据库设置:"
echo "1. 运行 'npm run migrate' 创建数据库表"
echo "2. 运行 'npm run seed' 插入示例数据（可选）"
echo "3. 运行 'npm run dev' 启动开发服务器"
echo ""
echo "📚 示例账户（需要先运行 seed）:"
echo "   教师: teacher001 / password123"
echo "   学生: student001-006 / password123"
echo ""
echo "🚀 准备就绪！运行 'npm run dev' 启动服务器"