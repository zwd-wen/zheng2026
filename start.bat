@echo off
chcp 65001 >nul
rem 姓名：郑雯迪 | 学号：24001010525 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
rem 文件说明：一键启动「茶韵」项目，服务就绪后自动打开前端首页
title 茶韵 · 传统茶文化展示网站
cd /d "%~dp0backend"

if not exist "node_modules" (
    echo [1/2] 未检测到依赖，正在安装...
    call cnpm i
    if errorlevel 1 (
        echo cnpm 安装失败，改用 npm 安装...
        call npm i
    )
    if not exist "node_modules" (
        echo 依赖安装失败，请检查 Node.js 环境与网络后重试。
        pause
        exit /b 1
    )
)

echo [2/2] 正在启动后端服务...
echo.
echo     访问地址：http://localhost:525
echo     服务就绪后将自动打开浏览器，按 Ctrl+C 可停止服务。
echo.

rem 后台看门狗：轮询健康接口，就绪后打开默认浏览器（最多等待 10 秒）
start "" /b powershell -NoProfile -WindowStyle Hidden -Command "for ($i = 0; $i -lt 20; $i++) { try { Invoke-WebRequest -Uri 'http://localhost:525/api/health' -UseBasicParsing -TimeoutSec 1 | Out-Null; Start-Process 'http://localhost:525'; break } catch { Start-Sleep -Milliseconds 500 } }"

node app.js

pause
