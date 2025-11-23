from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from sqlalchemy import or_, and_
from datetime import datetime
from app import db
from app.models.research import ResearchPaper, ResearchArea
from app.models.user import User

research_bp = Blueprint('research', __name__)


def apply_pagination(query):
    page = int(request.args.get('page', 1))
    per_page = min(int(request.args.get('per_page', 10)), 100)
    paginated = query.paginate(page=page, per_page=per_page, error_out=False)
    return paginated


@research_bp.route('/', methods=['GET'])
def list_papers():
    """List and search research papers.
    Query params: q, author_id, institution_id, area, from, to, page, per_page
    """
    q = request.args.get('q')
    author_id = request.args.get('author_id')
    institution_id = request.args.get('institution_id')
    area = request.args.get('area')
    date_from = request.args.get('from')
    date_to = request.args.get('to')

    query = ResearchPaper.query

    if q:
        like = f"%{q}%"
        query = query.filter(or_(ResearchPaper.title.ilike(like), ResearchPaper.abstract.ilike(like), ResearchPaper.publication_venue.ilike(like)))
    if author_id:
        query = query.filter_by(author_id=author_id)
    if institution_id:
        query = query.filter_by(institution_id=institution_id)
    if area:
        query = query.join(ResearchPaper.research_areas).filter(ResearchArea.name.ilike(f"%{area}%"))
    if date_from or date_to:
        conditions = []
        if date_from:
            try:
                conditions.append(ResearchPaper.publication_date >= datetime.fromisoformat(date_from).date())
            except Exception:
                pass
        if date_to:
            try:
                conditions.append(ResearchPaper.publication_date <= datetime.fromisoformat(date_to).date())
            except Exception:
                pass
        if conditions:
            query = query.filter(and_(*conditions))

    paginated = apply_pagination(query.order_by(ResearchPaper.publication_date.desc().nullslast()))
    return jsonify({
        'items': [p.to_dict() for p in paginated.items],
        'total': paginated.total,
        'page': paginated.page,
        'pages': paginated.pages
    })


@research_bp.route('/<int:paper_id>', methods=['GET'])
def get_paper(paper_id):
    paper = ResearchPaper.query.get_or_404(paper_id)
    return jsonify(paper.to_dict())


@research_bp.route('/', methods=['POST'])
@jwt_required()
def create_paper():
    current_user_id = get_jwt_identity()
    current_user = User.query.get(current_user_id)
    if not current_user:
        return jsonify({'error': 'Unauthorized'}), 401

    data = request.get_json() or {}
    required = ['title']
    if any(r not in data for r in required):
        return jsonify({'error': 'Missing required fields'}), 400

    paper = ResearchPaper(
        title=data['title'],
        abstract=data.get('abstract'),
        doi=data.get('doi'),
        publication_venue=data.get('publication_venue'),
        url=data.get('url'),
        pdf_url=data.get('pdf_url'),
        is_public=data.get('is_public', True),
        author_id=data.get('author_id') or current_user.id,
        institution_id=data.get('institution_id') or current_user.institution_id,
    )
    pub_date = data.get('publication_date')
    if pub_date:
        try:
            paper.publication_date = datetime.fromisoformat(pub_date).date()
        except Exception:
            pass

    db.session.add(paper)
    db.session.commit()

    # research areas
    if isinstance(data.get('research_areas'), list):
        for name in data['research_areas']:
            area = ResearchArea.query.filter(ResearchArea.name.ilike(name)).first()
            if not area:
                area = ResearchArea(name=name)
                db.session.add(area)
                db.session.flush()
            paper.research_areas.append(area)
        db.session.commit()

    return jsonify(paper.to_dict()), 201


@research_bp.route('/<int:paper_id>', methods=['PUT', 'PATCH'])
@jwt_required()
def update_paper(paper_id):
    current_user_id = get_jwt_identity()
    current_user = User.query.get(current_user_id)
    paper = ResearchPaper.query.get_or_404(paper_id)

    if not current_user or (paper.author_id != current_user.id and not current_user.is_admin):
        return jsonify({'error': 'Not authorized'}), 403

    data = request.get_json() or {}
    for field in ['title', 'abstract', 'doi', 'publication_venue', 'url', 'pdf_url', 'citation_count', 'is_public', 'institution_id']:
        if field in data:
            setattr(paper, field, data[field])
    if 'publication_date' in data:
        try:
            paper.publication_date = datetime.fromisoformat(data['publication_date']).date()
        except Exception:
            pass

    if 'research_areas' in data and isinstance(data['research_areas'], list):
        paper.research_areas.clear()
        for name in data['research_areas']:
            area = ResearchArea.query.filter(ResearchArea.name.ilike(name)).first()
            if not area:
                area = ResearchArea(name=name)
                db.session.add(area)
                db.session.flush()
            paper.research_areas.append(area)

    db.session.commit()
    return jsonify(paper.to_dict())


@research_bp.route('/<int:paper_id>', methods=['DELETE'])
@jwt_required()
def delete_paper(paper_id):
    current_user_id = get_jwt_identity()
    current_user = User.query.get(current_user_id)
    paper = ResearchPaper.query.get_or_404(paper_id)

    if not current_user or (paper.author_id != current_user.id and not current_user.is_admin):
        return jsonify({'error': 'Not authorized'}), 403

    db.session.delete(paper)
    db.session.commit()
    return jsonify({'message': 'Paper deleted'})
