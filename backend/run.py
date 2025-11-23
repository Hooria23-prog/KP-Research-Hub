from app import create_app, db
from app.models.user import User
from app.models.research import ResearchPaper
from app.models.institution import Institution

def create_db():
    with app.app_context():
        db.create_all()
        print("Database tables created successfully!")

app = create_app()

if __name__ == '__main__':
    # Ensure tables exist before starting the server
    create_db()
    app.run(debug=True, port=5000)
