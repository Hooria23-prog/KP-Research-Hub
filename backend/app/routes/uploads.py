import os
from datetime import datetime
from flask import Blueprint, current_app, request, jsonify, send_from_directory, url_for
from flask_jwt_extended import jwt_required, get_jwt_identity
from werkzeug.utils import secure_filename
from app import db
from app.models.user import User
from app.models.research import ResearchPaper, ResearchArea

ALLOWED_EXTENSIONS = {'.pdf'}

uploads_bp = Blueprint('uploads', __name__)


def _allowed(filename: str):
    ext = os.path.splitext(filename)[1].lower()
    return ext in ALLOWED_EXTENSIONS


@uploads_bp.route('/uploads/<path:filename>', methods=['GET'])
def serve_upload(filename):
    return send_from_directory(current_app.config['UPLOAD_FOLDER'], filename, as_attachment=False)


@uploads_bp.route('/api/research/upload', methods=['POST'])
@jwt_required()
def upload_research():
    """Create a ResearchPaper from multipart form-data with optional PDF upload.
    Fields: title (req), abstract, doi, publication_venue, publication_date (YYYY-MM-DD),
            url, institution_id, research_areas[] (repeatable), author_id (admin override)
    File: file (PDF)
    """
    user = User.query.get(get_jwt_identity())
    if not user:
        return jsonify({'error': 'Unauthorized'}), 401

    form = request.form
    title = form.get('title')
    if not title:
        return jsonify({'error': 'title is required'}), 400

    # Build paper
    paper = ResearchPaper(
        title=title,
        abstract=form.get('abstract'),
        doi=form.get('doi'),
        publication_venue=form.get('publication_venue'),
        url=form.get('url'),
        author_id=form.get('author_id') or user.id,
        institution_id=form.get('institution_id') or user.institution_id,
    )
    pub_date = form.get('publication_date')
    if pub_date:
        try:
            paper.publication_date = datetime.fromisoformat(pub_date).date()
        except Exception:
            pass

    # Handle file upload
    f = request.files.get('file')
    if f and f.filename:
        if not _allowed(f.filename):
            return jsonify({'error': 'Only PDF files are allowed'}), 400
        safe_name = secure_filename(f"{datetime.utcnow().strftime('%Y%m%d%H%M%S')}_{f.filename}")
        dest = os.path.join(current_app.config['UPLOAD_FOLDER'], safe_name)
        f.save(dest)
        file_url = url_for('uploads.serve_upload', filename=safe_name, _external=False)
        paper.pdf_url = file_url

    db.session.add(paper)
    db.session.commit()

    # research areas
    areas = request.form.getlist('research_areas[]') or request.form.getlist('research_areas')
    for name in areas:
        if not name:
            continue
        area = ResearchArea.query.filter(ResearchArea.name.ilike(name)).first()
        if not area:
            area = ResearchArea(name=name)
            db.session.add(area)
            db.session.flush()
        paper.research_areas.append(area)
    db.session.commit()

    return jsonify(paper.to_dict()), 201
