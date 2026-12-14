@echo off
chcp 65001 >nul
title 团子大家族备忘录 · CLANNAD × K-ON!

echo ==================================================
echo   🌸🎸 欢迎来到 团子大家族备忘录 (CLANNAD × 轻音少女) ✨
echo ==================================================
echo.

set "FNM_NODE=C:\Users\ASUS\AppData\Roaming\fnm\node-versions\v24.15.0\installation"
if exist "%FNM_NODE%\node.exe" (
    set "PATH=%FNM_NODE%;%PATH%"
)

where node >nul 2>nul
if errorlevel 1 (
    echo [提示] 未检测到 Node.js，请先安装 Node.js 或通过 fnm 激活版本。
    pause
    exit /b 1
)

cd /d "%~dp0"

if not exist "node_modules" (
    echo 首次运行，正在安装依赖，请稍候...
    call npm install
)

if not exist "dist\index.html" (
    echo 正在打包生产版本...
    call npm run build
)

echo 正在启动手机备忘录服务（端口 4173）...
echo.
echo [电脑预览] 浏览器将自动打开 http://localhost:4173
echo [手机打开] 请确认手机连着家里的 Wi-Fi (CMCC-5cpn-5G)，打开：
echo           http://192.168.1.4:4173/
echo.
echo 注意：局域网模式下，关闭此黑框窗口或电脑休眠后手机将无法连接。
echo 按 Ctrl+C 可随时停止服务。
echo.

start "" cmd /c "timeout /t 2 /nobreak >nul && start http://localhost:4173"
call npx vite preview --host --port 4173
pause
