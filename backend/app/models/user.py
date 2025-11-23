from datetime import datetime
from werkzeug.security import generate_password_hash, check_password_hash
from app import db

class User(db.Model):
    """User model for researchers and administrators"""
    __tablename__ = 'users'
    
    id = db.Column(db.Integer, primary_key=True)
    email = db.Column(db.String(120), unique=True, nullable=False, index=True)
    password_hash = db.Column(db.String(255), nullable=False)
    first_name = db.Column(db.String(50), nullable=False)
    last_name = db.Column(db.String(50), nullable=False)
    title = db.Column(db.String(50))  # Dr., Prof., etc.
    bio = db.Column(db.Text)
    profile_image = db.Column(db.String(255))  # URL to profile image
    orcid_id = db.Column(db.String(50), unique=True)  # ORCID ID for researchers
    google_scholar_id = db.Column(db.String(255))  # Google Scholar ID
    is_admin = db.Column(db.Boolean, default=False)
    is_active = db.Column(db.Boolean, default=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationships
    institution_id = db.Column(db.Integer, db.ForeignKey('institutions.id'), nullable=True)
    research_papers = db.relationship('ResearchPaper', backref='author', lazy=True)
    research_interests = db.relationship('ResearchInterest', backref='researcher', lazy=True)
    
    def __repr__(self):
        return f'<User {self.email}>'
    
    def set_password(self, password):
        """Create hashed password."""
        self.password_hash = generate_password_hash(password)
    
    def check_password(self, password):
        """Check hashed password."""
        return check_password_hash(self.password_hash, password)
    
    def to_dict(self):
        """Convert user object to dictionary for JSON serialization."""
        return {
            'id': self.id,
            'email': self.email,
            'first_name': self.first_name,
            'last_name': self.last_name,
            'title': self.title,
            'bio': self.bio,
            'profile_image': self.profile_image,
            'orcid_id': self.orcid_id,
            'google_scholar_id': self.google_scholar_id,
            'is_admin': self.is_admin,
            'institution_id': self.institution_id,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None
        }


class ResearchInterest(db.Model):
    """Research interests of users"""
    __tablename__ = 'research_interests'
    
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    
    def __repr__(self):
        return f'<ResearchInterest {self.name}>'
    
    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'user_id': self.user_id
        }
