from datetime import datetime
from app import db

class Institution(db.Model):
    """Academic and research institutions in KP"""
    __tablename__ = 'institutions'
    
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(200), nullable=False, unique=True)
    short_name = db.Column(db.String(50))
    description = db.Column(db.Text)
    website = db.Column(db.String(255))
    logo_url = db.Column(db.String(512))  # URL to institution logo
    address = db.Column(db.Text)
    city = db.Column(db.String(100))
    province = db.Column(db.String(100), default="Khyber Pakhtunkhwa")
    country = db.Column(db.String(100), default="Pakistan")
    established_year = db.Column(db.Integer)
    institution_type = db.Column(db.String(50))  # University, College, Research Institute, etc.
    is_verified = db.Column(db.Boolean, default=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationships
    researchers = db.relationship('User', backref='institution', lazy=True)
    research_papers = db.relationship('ResearchPaper', backref='publishing_institution', lazy=True)
    
    def __repr__(self):
        return f'<Institution {self.name}>'
    
    def to_dict(self):
        """Convert institution to dictionary for JSON serialization."""
        return {
            'id': self.id,
            'name': self.name,
            'short_name': self.short_name,
            'description': self.description,
            'website': self.website,
            'logo_url': self.logo_url,
            'address': self.address,
            'city': self.city,
            'province': self.province,
            'country': self.country,
            'established_year': self.established_year,
            'institution_type': self.institution_type,
            'is_verified': self.is_verified,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None
        }
