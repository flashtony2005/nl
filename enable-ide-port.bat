@echo off
chcp 936 >nul
title 开启微信开发者工具服务端口
echo.
echo   即将请求开发者工具开启「服务端口」。
echo   如果出现确认提示，请输入  y  然后回车。
echo.
cd /d "D://Program Files (x86)//Tencent//微信web开发者工具"
call cli.bat islogin
echo.
echo   ---- 上面这行就是结果 ----
echo.
pause
