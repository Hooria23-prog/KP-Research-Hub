from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from sqlalchemy import or_
from app import db
from app.models.institution import Institution
from app.models.user import User

institution_bp = Blueprint('institutions', __name__)


def apply_pagination(query):
    page = int(request.args.get('page', 1))
    per_page = min(int(request.args.get('per_page', 10)), 100)
    paginated = query.paginate(page=page, per_page=per_page, error_out=False)
    return paginated


@institution_bp.route('/', methods=['GET'])
def list_institutions():
    """List and search institutions.
    Query params: q, city, type, verified, page, per_page
    """
    q = request.args.get('q')
    city = request.args.get('city')
    inst_type = request.args.get('type')
    verified = request.args.get('verified')

    query = Institution.query

    if q:
        like = f"%{q}%"
        query = query.filter(or_(Institution.name.ilike(like), Institution.short_name.ilike(like), Institution.description.ilike(like)))
    if city:
        query = query.filter(Institution.city.ilike(f"%{city}%"))
    if inst_type:
        query = query.filter(Institution.institution_type.ilike(f"%{inst_type}%"))
    if verified is not None:
        if verified.lower() in ['1', 'true', 'yes']:
            query = query.filter_by(is_verified=True)
        elif verified.lower() in ['0', 'false', 'no']:
            query = query.filter_by(is_verified=False)

    paginated = apply_pagination(query.order_by(Institution.name.asc()))
    return jsonify({
        'items': [i.to_dict() for i in paginated.items],
        'total': paginated.total,
        'page': paginated.page,
        'pages': paginated.pages
    })


@institution_bp.route('/<int:inst_id>', methods=['GET'])
def get_institution(inst_id):
    inst = Institution.query.get_or_404(inst_id)
    data = inst.to_dict()
    # optionally include counts
    data['researcher_count'] = len(inst.researchers)
    data['paper_count'] = len(inst.research_papers)
    return jsonify(data)


@institution_bp.route('/', methods=['POST'])
@jwt_required()
def create_institution():
    current_user = User.query.get(get_jwt_identity())
    if not current_user or not current_user.is_admin:
        return jsonify({'error': 'Admin privileges required'}), 403

    data = request.get_json() or {}
    if 'name' not in data:
        return jsonify({'error': 'Name is required'}), 400

    inst = Institution(
        name=data['name'],
        short_name=data.get('short_name'),
        description=data.get('description'),
        website=data.get('website'),
        logo_url=data.get('logo_url'),
        address=data.get('address'),
        city=data.get('city'),
        province=data.get('province'),
        country=data.get('country'),
        established_year=data.get('established_year'),
        institution_type=data.get('institution_type'),
        is_verified=bool(data.get('is_verified', False))
    )
    db.session.add(inst)
    db.session.commit()
    return jsonify(inst.to_dict()), 201


@institution_bp.route('/<int:inst_id>', methods=['PUT', 'PATCH'])
@jwt_required()
def update_institution(inst_id):
    current_user = User.query.get(get_jwt_identity())
    if not current_user or not current_user.is_admin:
        return jsonify({'error': 'Admin privileges required'}), 403

    inst = Institution.query.get_or_404(inst_id)
    data = request.get_json() or {}
    for field in ['name', 'short_name', 'description', 'website', 'logo_url', 'address', 'city', 'province', 'country', 'established_year', 'institution_type', 'is_verified']:
        if field in data:
            setattr(inst, field, data[field])
    db.session.commit()
    return jsonify(inst.to_dict())


@institution_bp.route('/<int:inst_id>', methods=['DELETE'])
@jwt_required()
def delete_institution(inst_id):
    current_user = User.query.get(get_jwt_identity())
    if not current_user or not current_user.is_admin:
        return jsonify({'error': 'Admin privileges required'}), 403
    inst = Institution.query.get_or_404(inst_id)
    db.session.delete(inst)
    db.session.commit()
    return jsonify({'message': 'Institution deleted'})
