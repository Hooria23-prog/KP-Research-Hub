from flask import Blueprint, jsonify, current_app
from datetime import datetime
from app import db
from app.models.user import User
from app.models.research import ResearchPaper, ResearchArea
from app.models.institution import Institution
from app.models.user import ResearchInterest
from sqlalchemy import func
from datetime import timedelta

meta_bp = Blueprint('meta', __name__)

@meta_bp.route('/health', methods=['GET'])
def health():
    return jsonify({
        'status': 'ok',
        'time': datetime.utcnow().isoformat() + 'Z'
    })

@meta_bp.route('/metrics', methods=['GET'])
def metrics():
    users = db.session.query(User).count()
    papers = db.session.query(ResearchPaper).count()
    try:
        published_papers = db.session.query(ResearchPaper).filter_by(is_public=True).count()
    except Exception:
        # If is_public column doesn't exist in the model/schema
        published_papers = papers
    institutions = db.session.query(Institution).count()
    areas = db.session.query(ResearchArea).count()
    return jsonify({
        'users': users,
        'researchers': users,
        'papers': papers,
        'published_papers': published_papers,
        'institutions': institutions,
        'research_areas': areas
    })


@meta_bp.route('/seed-demo', methods=['POST'])
def seed_demo():
    """Seed demo data for local development. Not for production."""
    if current_app.config.get('ENV') == 'production':
        return jsonify({'error': 'Seeding disabled in production'}), 403

    # If already seeded, return early to avoid duplicates
    if db.session.query(User).count() > 0 and db.session.query(ResearchPaper).count() > 0:
        return jsonify({'message': 'Data already exists; skipping seed'}), 200

    # Institutions
    inst1 = Institution(name='University of Peshawar', short_name='UoP', city='Peshawar', institution_type='University', is_verified=True)
    inst2 = Institution(name='KP IT Board Research Center', short_name='KPITB RC', city='Peshawar', institution_type='Research Institute', is_verified=True)
    db.session.add_all([inst1, inst2])
    db.session.flush()

    # Users
    u1 = User(email='dr.ahmed@example.com', first_name='Ahmed', last_name='Khan', title='Dr.', bio='Machine Learning and Data Mining', institution_id=inst1.id)
    u1.set_password('Passw0rd!')
    u2 = User(email='prof.sara@example.com', first_name='Sara', last_name='Ali', title='Prof.', bio='Renewable Energy Systems', institution_id=inst2.id)
    u2.set_password('Passw0rd!')
    u3 = User(email='umer@example.com', first_name='Umer', last_name='Farid', title='Mr.', bio='Climate Informatics', institution_id=inst1.id)
    u3.set_password('Passw0rd!')
    db.session.add_all([u1, u2, u3])
    db.session.flush()

    # Research interests
    interests = [
        ResearchInterest(name='Machine Learning', user_id=u1.id),
        ResearchInterest(name='Data Mining', user_id=u1.id),
        ResearchInterest(name='Renewable Energy', user_id=u2.id),
        ResearchInterest(name='Solar PV', user_id=u2.id),
        ResearchInterest(name='Climate Change', user_id=u3.id),
    ]
    db.session.add_all(interests)

    # Research areas
    ra_ml = ResearchArea(name='Artificial Intelligence', description='AI and related fields')
    ra_energy = ResearchArea(name='Energy Systems', description='Power and renewables')
    ra_climate = ResearchArea(name='Climate', description='Climate science and informatics')
    db.session.add_all([ra_ml, ra_energy, ra_climate])
    db.session.flush()

    # Papers
    p1 = ResearchPaper(title='Deep Learning for Agriculture in KP', abstract='Applications of DL in crop yield prediction.', publication_venue='KP Journal of AI', author_id=u1.id, institution_id=inst1.id, is_public=True)
    p1.research_areas.extend([ra_ml])
    p2 = ResearchPaper(title='Solar Microgrids in Remote Areas', abstract='Design and deployment of solar microgrids.', publication_venue='Energy Today', author_id=u2.id, institution_id=inst2.id, is_public=True)
    p2.research_areas.extend([ra_energy])
    p3 = ResearchPaper(title='Climate Risk Modeling for KP', abstract='Assessing flood risks using data-driven models.', publication_venue='Climate Insights', author_id=u3.id, institution_id=inst1.id, is_public=True)
    p3.research_areas.extend([ra_climate])
    db.session.add_all([p1, p2, p3])

    db.session.commit()
    return jsonify({'message': 'Demo data seeded'}), 201


@meta_bp.route('/analytics', methods=['GET'])
def analytics():
    """Return simple analytics for dashboard charts.
    - users_monthly: last 6 months counts
    - papers_monthly: last 6 months counts
    - top_areas: top 5 research areas by paper count
    """
    try:
        # Build last 6 months labels like 'YYYY-MM'
        now = datetime.utcnow().replace(day=1)
        months = []
        for i in range(5, -1, -1):
            ref = (now - timedelta(days=30 * i))
            label = ref.strftime('%Y-%m')
            months.append(label)

        # SQLite-friendly monthly grouping using strftime
        def monthly_counts(model):
            results = (
                db.session.query(func.strftime('%Y-%m', model.created_at).label('m'), func.count('*'))
                .group_by('m')
                .all()
            )
            mapping = {m: c for (m, c) in results}
            return [int(mapping.get(m, 0)) for m in months]

        users_monthly = monthly_counts(User)
        papers_monthly = monthly_counts(ResearchPaper)

        # Top areas by paper count
        top_areas_q = (
            db.session.query(ResearchArea.name, func.count('*').label('c'))
            .select_from(ResearchArea)
            .join(ResearchArea.papers)
            .group_by(ResearchArea.id)
            .order_by(func.count('*').desc())
            .limit(5)
            .all()
        )
        top_areas = [{'name': name, 'count': int(c)} for name, c in top_areas_q]

        return jsonify({
            'months': months,
            'users_monthly': users_monthly,
            'papers_monthly': papers_monthly,
            'top_areas': top_areas,
        })
    except Exception:
        return jsonify({
            'months': [],
            'users_monthly': [],
            'papers_monthly': [],
            'top_areas': [],
        })
