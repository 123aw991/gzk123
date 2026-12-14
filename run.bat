@echo off
chcp 65001 >nul
title gzk 全栈项目启动器
cd /d "%~dp0backend"

where node >nul 2>nul
if errorlevel 1 (
  if exist "D:\gitee\node.exe" (
    set "NODE_EXE=D:\gitee\node.exe"
  ) else (
    echo [错误] 未找到 Node.js，请先安装 Node.js 并加入环境变量 PATH
    echo.
    pause
    exit /b 1
  )
) else (
  set "NODE_EXE=node"
)

echo ========================================
echo   gzk 全栈项目启动中...
echo   首页:   http://localhost:8019/
echo   数据库: http://localhost:8019/database.html
echo   后台:   http://localhost:8019/admin/admin-login.html
echo ========================================
echo   提示：这个黑窗口不能关闭，关闭即停止服务
echo.

start "" cmd /c "timeout /t 3 >nul & start http://localhost:8019/"
"%NODE_EXE%" server.js

echo.
echo [提示] 服务已退出。如果上方有红色报错，请截图发给开发者。
pause
