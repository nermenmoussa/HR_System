#!/bin/bash
echo "🚀 بدء تشغيل نظام الموارد البشرية..."
echo ""

# Start backend
echo "📦 تشغيل الباك إند على المنفذ 5000..."
cd backend && npm run dev &
BACKEND_PID=$!

sleep 2

# Start frontend
echo "🌐 تشغيل الفرونت إند على المنفذ 3000..."
cd ../frontend && npm run dev &
FRONTEND_PID=$!

echo ""
echo "✅ النظام يعمل!"
echo "   الفرونت إند: http://localhost:3000"
echo "   الباك إند:   http://localhost:5000"
echo "   بيانات الدخول: admin@hr.com / admin123"
echo ""
echo "اضغط Ctrl+C للإيقاف"

wait
