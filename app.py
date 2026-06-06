from fastapi import FastAPI, HTTPException
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime
import pandas as pd
import os
import json

app = FastAPI(title="Expense API")

DATA_FILE = "data.csv"

# Ensure data file exists
if not os.path.exists(DATA_FILE):
    with open(DATA_FILE, "w", encoding="utf-8") as f:
        f.write("date,amount,description\n")

class Expense(BaseModel):
    amount: float
    description: str
    date: Optional[str] = None

@app.post("/api/expenses")
def add_expense(expense: Expense):
    # Default to today if date is not provided
    if not expense.date:
        expense.date = datetime.today().strftime('%Y-%m-%d')
        
    try:
        new_row = pd.DataFrame([{
            "date": expense.date,
            "amount": expense.amount,
            "description": expense.description
        }])
        # Append to CSV
        new_row.to_csv(DATA_FILE, mode='a', header=False, index=False)
        return {"status": "success", "message": "Expense added successfully", "data": expense.dict()}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/expenses")
def get_expenses():
    if not os.path.exists(DATA_FILE):
        return []
    try:
        df = pd.read_csv(DATA_FILE)
        # Handle missing values
        df = df.fillna("")
        return df.to_dict(orient="records")
    except pd.errors.EmptyDataError:
        return []

# Serve Static files (HTML, CSS, JS)
@app.get("/")
def serve_index():
    return FileResponse("index.html")

@app.get("/{filename}")
def serve_file(filename: str):
    # Only serve allowed file extensions to prevent directory traversal
    allowed_extensions = [".html", ".css", ".js", ".csv"]
    if any(filename.endswith(ext) for ext in allowed_extensions) and os.path.exists(filename):
        return FileResponse(filename)
    raise HTTPException(status_code=404, detail="File not found")
