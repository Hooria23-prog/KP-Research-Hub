from datetime import datetime
from app import db

class ResearchPaper(db.Model):
    """Research papers and publications"""
    __tablename__ = 'research_papers'
    
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(255), nullable=False)
    abstract = db.Column(db.Text)
    doi = db.Column(db.String(100), unique=True)  # Digital Object Identifier
    publication_date = db.Column(db.Date)
    publication_venue = db.Column(db.String(255))  # Journal/Conference name
    url = db.Column(db.String(512))  # Link to the paper
    pdf_url = db.Column(db.String(512))  # Link to PDF if available
    citation_count = db.Column(db.Integer, default=0)
    is_public = db.Column(db.Boolean, default=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationships
    author_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    institution_id = db.Column(db.Integer, db.ForeignKey('institutions.id'))
    research_areas = db.relationship('ResearchArea', secondary='paper_research_areas', lazy='subquery',
                                   backref=db.backref('papers', lazy=True))
    
    def __repr__(self):
        return f'<ResearchPaper {self.title}>'
    
    def to_dict(self):
        """Convert research paper to dictionary for JSON serialization."""
        return {
            'id': self.id,
            'title': self.title,
            'abstract': self.abstract,
            'doi': self.doi,
            'publication_date': self.publication_date.isoformat() if self.publication_date else None,
            'publication_venue': self.publication_venue,
            'url': self.url,
            'pdf_url': self.pdf_url,
            'citation_count': self.citation_count,
            'is_public': self.is_public,
            'author_id': self.author_id,
            'institution_id': self.institution_id,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None,
            'research_areas': [area.to_dict() for area in self.research_areas]
        }


class ResearchArea(db.Model):
    """Research areas/topics for categorizing research"""
    __tablename__ = 'research_areas'
    
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False, unique=True)
    description = db.Column(db.Text)
    
    def __repr__(self):
        return f'<ResearchArea {self.name}>'
    
    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'description': self.description
        }


# Association table for many-to-many relationship between papers and research areas
paper_research_areas = db.Table('paper_research_areas',
    db.Column('paper_id', db.Integer, db.ForeignKey('research_papers.id'), primary_key=True),
    db.Column('research_area_id', db.Integer, db.ForeignKey('research_areas.id'), primary_key=True),
    db.Column('created_at', db.DateTime, default=datetime.utcnow)
)
