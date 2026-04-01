from flask import Flask, jsonify, render_template, request
from sqlalchemy import or_

from models import Student, db, seed_dummy_students


app = Flask(__name__)
app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///students.db"
app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False

db.init_app(app)


def validate_student_input(data):
    """Validate incoming student payload and return cleaned data plus errors."""
    errors = {}

    full_name = (data.get("full_name") or "").strip()
    email = (data.get("email") or "").strip().lower()
    phone = (data.get("phone") or "").strip()
    department = (data.get("department") or "").strip()
    year_value = data.get("year")

    if not full_name:
        errors["full_name"] = "Full name is required."
    elif len(full_name) < 2:
        errors["full_name"] = "Full name must be at least 2 characters long."

    if not email:
        errors["email"] = "Email is required."
    elif "@" not in email or "." not in email.split("@")[-1]:
        errors["email"] = "Enter a valid email address."

    if not phone:
        errors["phone"] = "Phone is required."
    elif not phone.replace(" ", "").replace("-", "").isdigit():
        errors["phone"] = "Phone must contain only digits, spaces, or hyphens."

    if not department:
        errors["department"] = "Department is required."

    try:
        year = int(year_value)
        if year < 1 or year > 8:
            errors["year"] = "Year must be between 1 and 8."
    except (TypeError, ValueError):
        errors["year"] = "Year must be a valid number."
        year = None

    cleaned_data = {
        "full_name": full_name,
        "email": email,
        "phone": phone,
        "department": department,
        "year": year,
    }

    return cleaned_data, errors


def serialize_student(student):
    """Convert a Student model into a JSON-friendly dictionary."""
    return {
        "id": student.id,
        "full_name": student.full_name,
        "email": student.email,
        "phone": student.phone,
        "department": student.department,
        "year": student.year,
    }


@app.route("/")
def index():
    return render_template("index.html")


@app.route("/api/students", methods=["GET"])
def get_students():
    search_term = (request.args.get("search") or "").strip()
    query = Student.query

    if search_term:
        like_term = f"%{search_term}%"
        query = query.filter(
            or_(Student.full_name.ilike(like_term), Student.email.ilike(like_term))
        )

    students = query.order_by(Student.id.desc()).all()

    return (
        jsonify(
            {
                "success": True,
                "message": "Students fetched successfully.",
                "data": [serialize_student(student) for student in students],
            }
        ),
        200,
    )


@app.route("/api/students/<int:student_id>", methods=["GET"])
def get_student(student_id):
    student = db.session.get(Student, student_id)
    if not student:
        return (
            jsonify({"success": False, "message": "Student not found."}),
            404,
        )

    return (
        jsonify(
            {
                "success": True,
                "message": "Student fetched successfully.",
                "data": serialize_student(student),
            }
        ),
        200,
    )


@app.route("/api/students", methods=["POST"])
def create_student():
    data = request.get_json(silent=True) or {}
    cleaned_data, errors = validate_student_input(data)

    if errors:
        return (
            jsonify(
                {
                    "success": False,
                    "message": "Validation failed.",
                    "errors": errors,
                }
            ),
            400,
        )

    existing_student = Student.query.filter_by(email=cleaned_data["email"]).first()
    if existing_student:
        return (
            jsonify(
                {
                    "success": False,
                    "message": "A student with this email already exists.",
                }
            ),
            409,
        )

    student = Student(**cleaned_data)
    db.session.add(student)
    db.session.commit()

    return (
        jsonify(
            {
                "success": True,
                "message": "Student created successfully.",
                "data": serialize_student(student),
            }
        ),
        201,
    )


@app.route("/api/students/<int:student_id>", methods=["PUT"])
def update_student(student_id):
    student = db.session.get(Student, student_id)
    if not student:
        return (
            jsonify({"success": False, "message": "Student not found."}),
            404,
        )

    data = request.get_json(silent=True) or {}
    cleaned_data, errors = validate_student_input(data)

    if errors:
        return (
            jsonify(
                {
                    "success": False,
                    "message": "Validation failed.",
                    "errors": errors,
                }
            ),
            400,
        )

    duplicate_student = (
        Student.query.filter(Student.email == cleaned_data["email"], Student.id != student_id)
        .first()
    )
    if duplicate_student:
        return (
            jsonify(
                {
                    "success": False,
                    "message": "Another student already uses this email.",
                }
            ),
            409,
        )

    for key, value in cleaned_data.items():
        setattr(student, key, value)

    db.session.commit()

    return (
        jsonify(
            {
                "success": True,
                "message": "Student updated successfully.",
                "data": serialize_student(student),
            }
        ),
        200,
    )


@app.route("/api/students/<int:student_id>", methods=["DELETE"])
def delete_student(student_id):
    student = db.session.get(Student, student_id)
    if not student:
        return (
            jsonify({"success": False, "message": "Student not found."}),
            404,
        )

    db.session.delete(student)
    db.session.commit()

    return (
        jsonify(
            {
                "success": True,
                "message": "Student deleted successfully.",
            }
        ),
        200,
    )


with app.app_context():
    db.create_all()
    seed_dummy_students()


if __name__ == "__main__":
    app.run(debug=True)
