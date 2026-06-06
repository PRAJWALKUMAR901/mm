@echo off
echo Starting FastAPI server for Expense Tracker...
echo The dashboard will automatically open in your browser.
echo You can also access the API docs at http://127.0.0.1:8000/docs
start http://127.0.0.1:8000
uvicorn app:app --host 127.0.0.1 --port 8000 --reload
