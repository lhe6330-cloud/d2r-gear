@echo off
chcp 65001 >/dev/null
echo 正在启动 D2R 装备管理器...
cd /d "%~dp0"
start "" "%~dp0node_modules\electron\dist\electron.exe" .
echo 启动完成！
