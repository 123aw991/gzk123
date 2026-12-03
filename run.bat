@echo off
chcp 65001 >nul
title gzk 全栈项目启动器
cd /d "%~dp0backend"
echo ========================================
echo   gzk 全栈项目启动中...
echo   首页:   http://localhost:8019/
echo   数据库: http://localhost:8019/database.html
echo ========================================
node server.js
pause
