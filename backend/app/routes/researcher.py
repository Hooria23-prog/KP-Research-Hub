from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from sqlalchemy import or_
from app import db
from app.models.user import User, ResearchInterest

researcher_bp = Blueprint('researchers', __name__)


def apply_pagination(query):
    page = int(request.args.get('page', 1))
    per_page = min(int(request.args.get('per_page', 10)), 100)
    paginated = query.paginate(page=page, per_page=per_page, error_out=False)
    return paginated


@researcher_bp.route('/', methods=['GET'])
def list_researchers():
    """List and search researchers.
    Query params: q, institution_id, interest, page, per_page
    """
    q = request.args.get('q')
    institution_id = request.args.get('institution_id')
    interest = request.args.get('interest')

    query = User.query

    if q:
        like = f"%{q}%"
        query = query.filter(or_(User.first_name.ilike(like), User.last_name.ilike(like), User.bio.ilike(like)))
    if institution_id:
        query = query.filter_by(institution_id=institution_id)
    if interest:
        query = query.join(ResearchInterest).filter(ResearchInterest.name.ilike(f"%{interest}%"))

    paginated = apply_pagination(query.order_by(User.created_at.desc()))
    items = []
    for u in paginated.items:
        d = u.to_dict()
        d['research_interests'] = [ri.to_dict() for ri in u.research_interests]
        items.append(d)
    return jsonify({
        'items': items,
        'total': paginated.total,
        'page': paginated.page,
        'pages': paginated.pages
    })


@researcher_bp.route('/<int:user_id>', methods=['GET'])
def get_researcher(user_id):
    user = User.query.get_or_404(user_id)
    data = user.to_dict()
    data['research_interests'] = [ri.to_dict() for ri in user.research_interests]
    return jsonify(data)


@researcher_bp.route('/', methods=['POST'])
@jwt_required()
def create_researcher():
    """Admins can create researcher accounts manually."""
    current_user_id = get_jwt_identity()
    current_user = User.query.get(current_user_id)
    if not current_user or not current_user.is_admin:
        return jsonify({'error': 'Admin privileges required'}), 403

    data = request.get_json() or {}
    required = ['email', 'first_name', 'last_name', 'password']
    if any(r not in data for r in required):
        return jsonify({'error': 'Missing required fields'}), 400

    if User.query.filter_by(email=data['email']).first():
        return jsonify({'error': 'Email already registered'}), 409

    user = User(
        email=data['email'],
        first_name=data['first_name'],
        last_name=data['last_name'],
        title=data.get('title'),
        bio=data.get('bio'),
        institution_id=data.get('institution_id'),
    )
    user.set_password(data['password'])
    db.session.add(user)
    db.session.commit()

    # interests
    for name in data.get('research_interests', []) or []:
        db.session.add(ResearchInterest(name=name, user_id=user.id))
    db.session.commit()

    return jsonify(user.to_dict()), 201


@researcher_bp.route('/<int:user_id>', methods=['PUT', 'PATCH'])
@jwt_required()
def update_researcher(user_id):
    current_user_id = get_jwt_identity()
    current_user = User.query.get(current_user_id)

    user = User.query.get_or_404(user_id)
    if not current_user or (current_user.id != user.id and not current_user.is_admin):
        return jsonify({'error': 'Not authorized'}), 403

    data = request.get_json() or {}
    for field in ['first_name', 'last_name', 'title', 'bio', 'profile_image', 'orcid_id', 'google_scholar_id', 'institution_id', 'is_active']:
        if field in data:
            setattr(user, field, data[field])
    if 'password' in data and data['password']:
        user.set_password(data['password'])

    if 'research_interests' in data and isinstance(data['research_interests'], list):
        # replace interests
        ResearchInterest.query.filter_by(user_id=user.id).delete()
        for name in data['research_interests']:
            db.session.add(ResearchInterest(name=name, user_id=user.id))

    db.session.commit()
    return jsonify(user.to_dict())


@researcher_bp.route('/<int:user_id>', methods=['DELETE'])
@jwt_required()
def delete_researcher(user_id):
    current_user_id = get_jwt_identity()
    current_user = User.query.get(current_user_id)
    if not current_user or not current_user.is_admin:
        return jsonify({'error': 'Admin privileges required'}), 403

    user = User.query.get_or_404(user_id)
    db.session.delete(user)
    db.session.commit()
    return jsonify({'message': 'User deleted'})
