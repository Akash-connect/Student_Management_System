# Student Management System

This is a beginner-friendly Student Management System built with Flask, SQLite, SQLAlchemy, HTML, CSS, and JavaScript.

## Features

- Add, edit, delete, and view students
- Search students by name or email
- View single student details
- RESTful JSON APIs with validation
- Dummy student data inserted automatically on first run

## Project Structure

```text
app.py
models.py
requirements.txt
templates/
  index.html
static/
  css/style.css
  js/script.js
```

## How to Run

1. Create a virtual environment:

```powershell
py -m venv venv
```

2. Activate the virtual environment:

```powershell
.\venv\Scripts\Activate.ps1
```

3. Install dependencies:

```powershell
pip install -r requirements.txt
```

4. Start the Flask app:

```powershell
py app.py
```

5. Open your browser and visit:

```text
http://127.0.0.1:5000
```

## API Endpoints

- `GET /api/students`
- `GET /api/students/<id>`
- `POST /api/students`
- `PUT /api/students/<id>`
- `DELETE /api/students/<id>`

## Notes

- The SQLite database file is created automatically on first run.
- Sample students are added only if the table is empty.
