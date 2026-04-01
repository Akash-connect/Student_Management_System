from flask_sqlalchemy import SQLAlchemy


db = SQLAlchemy()


class Student(db.Model):
    """Student model for storing student records."""

    id = db.Column(db.Integer, primary_key=True)
    full_name = db.Column(db.String(120), nullable=False)
    email = db.Column(db.String(120), nullable=False, unique=True)
    phone = db.Column(db.String(30), nullable=False)
    department = db.Column(db.String(80), nullable=False)
    year = db.Column(db.Integer, nullable=False)


def seed_dummy_students():
    """Insert sample students only when the table is empty."""
    if Student.query.count() > 0:
        return

    dummy_students = [
        Student(
            full_name="Aarav Sharma",
            email="aarav.sharma@example.com",
            phone="9876543210",
            department="Computer Science",
            year=2,
        ),
        Student(
            full_name="Priya Nair",
            email="priya.nair@example.com",
            phone="9123456780",
            department="Electronics",
            year=3,
        ),
        Student(
            full_name="Rahul Verma",
            email="rahul.verma@example.com",
            phone="9988776655",
            department="Mechanical",
            year=1,
        ),
    ]

    db.session.bulk_save_objects(dummy_students)
    db.session.commit()
