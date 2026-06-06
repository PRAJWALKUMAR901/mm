@echo off
echo Starting web server for the Spending Insights App...
echo Please open http://localhost:8000 in your browser if it doesn't open automatically.
start http://localhost:8000
python -m http.server 8000
