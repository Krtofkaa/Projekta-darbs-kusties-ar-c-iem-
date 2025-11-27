from flask import Flask, request, jsonify, session, send_from_directory
from flask_cors import CORS
import sqlite3
import hashlib
import secrets
import os


app = Flask(__name__)
app.secret_key = secrets.token_hex(32)
CORS(app, supports_credentials=True)

DATABASE = 'kekava_trails.db'

def get_db():
    conn = sqlite3.connect(DATABASE)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    """Inicializē datubāzi"""
    conn = get_db()
    with open('database_schema.sql', 'r', encoding='utf-8') as f:
        conn.executescript(f.read())
    
    # Pārbauda vai maršruti jau eksistē
    cursor = conn.execute('SELECT COUNT(*) as count FROM routes')
    if cursor.fetchone()['count'] == 0:
        # Ievieto sākotnējos maršrutus
        insert_default_routes(conn)
    
    conn.commit()
    conn.close()

def insert_default_routes(conn):
    """Ievieto noklusētos maršrutus datubāzē"""
    routes = [
        # KĀJĀM maršruti
        {
            'name': 'Ķekavas parka aplis',
            'description': 'Īss un viegls maršruts pa Ķekavas parku ar skaistām takām gar upīti.',
            'distance_km': 2.4,
            'difficulty': 'viegla',
            'mode': 'walk',
            'start_lat': 56.82876,
            'start_lon': 24.23881,
            'end_lat': 56.82650,
            'end_lon': 24.23980,
            'color': '#FF6B35'
        },
        {
            'name': 'Titurgas ezera aplis',
            'description': 'Mierīga pastaigu taka ap Titurgas ezeru Baložos ar divām pludmalēm.',
            'distance_km': 1.5,
            'difficulty': 'viegla',
            'mode': 'walk',
            'start_lat': 56.872932,
            'start_lon': 24.132822,
            'end_lat': 56.873578,
            'end_lon': 24.138160,
            'color': '#4ECDC4'
        },
        {
            'name': 'Meža galerija',
            'description': 'Unikāla 1.5 km mākslas taka mežā ar 34 gleznām. Piemērota ģimenēm.',
            'distance_km': 1.5,
            'difficulty': 'viegla',
            'mode': 'walk',
            'start_lat': 56.7478,
            'start_lon': 24.3975,
            'end_lat': 56.7478,
            'end_lon': 24.3975,
            'color': '#95E1D3'
        },
        {
            'name': 'Daugmales pilskalns',
            'description': 'Vēsturiska pastaigu taka pie 10.-12. gs. pilskalna ar skaistu skatu uz Daugavu.',
            'distance_km': 3.0,
            'difficulty': 'vidēja',
            'mode': 'walk',
            'start_lat': 56.88857,
            'start_lon': 24.40652,
            'end_lat': 56.88857,
            'end_lon': 24.40652,
            'color': '#F38181'
        },
        {
            'name': 'Medema purva taka',
            'description': 'Dabas taka ar spoguļu soliņiem un 230m koka laipām cauri purvam.',
            'distance_km': 4.5,
            'difficulty': 'vidēja',
            'mode': 'walk',
            'start_lat': 56.875,
            'start_lon': 24.125,
            'end_lat': 56.875,
            'end_lon': 24.125,
            'color': '#AA96DA'
        },
        {
            'name': 'Baldones Mazais loks',
            'description': 'Marķēta taka ar 9 audio gida punktiem. Iet cauri galvenajiem Baldones objektiem.',
            'distance_km': 8.0,
            'difficulty': 'vidēja',
            'mode': 'walk',
            'start_lat': 56.7445,
            'start_lon': 24.4008,
            'end_lat': 56.7445,
            'end_lon': 24.4008,
            'color': '#FCBAD3'
        },
        {
            'name': 'Riekstukalna taka',
            'description': 'Taka līdz 19.2m skatu tornim un Baldones observatorijai. Skaisti skati!',
            'distance_km': 10.0,
            'difficulty': 'vidēja',
            'mode': 'walk',
            'start_lat': 56.77502,
            'start_lon': 24.4017,
            'end_lat': 56.7734,
            'end_lon': 24.4041,
            'color': '#FFFFD2'
        },
        {
            'name': 'Valdlauči-Ķekava',
            'description': 'Garāks maršruts cauri daudzveidīgiem ainavas tipiem. Piemērots pieredzējušiem.',
            'distance_km': 14.9,
            'difficulty': 'grūta',
            'mode': 'walk',
            'start_lat': 56.904055,
            'start_lon': 24.150663,
            'end_lat': 56.82876,
            'end_lon': 24.23881,
            'color': '#A8D8EA'
        },
        {
            'name': 'Baldones Lielais loks',
            'description': 'Pilns 20 km aplis ar 16 audio punktiem cauri mežiem un purviem. Izaicinājums!',
            'distance_km': 20.0,
            'difficulty': 'grūta',
            'mode': 'walk',
            'start_lat': 56.7445,
            'start_lon': 24.4008,
            'end_lat': 56.7445,
            'end_lon': 24.4008,
            'color': '#AA96DA'
        },
        
        # RITENIS maršruti
        {
            'name': 'Baldones veloceļš',
            'description': 'Līdzens grants ceļš cauri Baldones takām. Piemērots ģimenēm.',
            'distance_km': 8.0,
            'difficulty': 'viegla',
            'mode': 'bike',
            'start_lat': 56.7445,
            'start_lon': 24.4008,
            'end_lat': 56.7445,
            'end_lon': 24.4008,
            'color': '#4C9F70'
        },
        {
            'name': 'Baložu-Ķekava veloceļš',
            'description': 'Asfaltēts un grants ceļš cauri abām pilsētām ar labu infrastruktūru.',
            'distance_km': 12.0,
            'difficulty': 'viegla',
            'mode': 'bike',
            'start_lat': 56.872932,
            'start_lon': 24.132822,
            'end_lat': 56.82876,
            'end_lon': 24.23881,
            'color': '#45B7D1'
        },
        {
            'name': 'Daugavas krasta velotaka',
            'description': 'Brauciens gar Daugavu no Daugmales līdz Katlakalna priedēm.',
            'distance_km': 15.0,
            'difficulty': 'vidēja',
            'mode': 'bike',
            'start_lat': 56.88857,
            'start_lon': 24.40652,
            'end_lat': 56.900,
            'end_lon': 24.350,
            'color': '#96CEB4'
        },
        {
            'name': 'Baldones kalnu loks',
            'description': 'Izaicinošs kalnu velosipēdu maršruts pa Baldones morenajiem kalniem.',
            'distance_km': 25.0,
            'difficulty': 'vidēja',
            'mode': 'bike',
            'start_lat': 56.7445,
            'start_lon': 24.4008,
            'end_lat': 56.7445,
            'end_lon': 24.4008,
            'color': '#FFEAA7'
        },
        {
            'name': 'Ķekavas velomaratons',
            'description': '45 km: asfalts + grants. Ejot cauri Ķekavas, Baložu un Baldones novadiem.',
            'distance_km': 45.0,
            'difficulty': 'grūta',
            'mode': 'bike',
            'start_lat': 56.82876,
            'start_lon': 24.23881,
            'end_lat': 56.82876,
            'end_lon': 24.23881,
            'color': '#DFE6E9'
        },
        {
            'name': 'Lielais Ķekavas aplis',
            'description': 'Pilns 93.8 km maršruts ap visu Ķekavas novadu. Tikai pieredzējušiem!',
            'distance_km': 93.8,
            'difficulty': 'grūta',
            'mode': 'bike',
            'start_lat': 56.82876,
            'start_lon': 24.23881,
            'end_lat': 56.82876,
            'end_lon': 24.23881,
            'color': '#74B9FF'
        },
        
        # SKRITUĻSLIDES maršruti
        {
            'name': 'Ķekavas parks - asfalta loks',
            'description': 'Gluds asfalta aplis pa parka galvenajām takām. Ideāls skrituļslidām.',
            'distance_km': 1.8,
            'difficulty': 'viegla',
            'mode': 'skate',
            'start_lat': 56.82876,
            'start_lon': 24.23881,
            'end_lat': 56.82876,
            'end_lon': 24.23881,
            'color': '#FF6B6B'
        },
        {
            'name': 'Baložu centra taka',
            'description': 'Asfaltēta taka cauri Baložu centram līdz Titurgas ezeram.',
            'distance_km': 3.5,
            'difficulty': 'viegla',
            'mode': 'skate',
            'start_lat': 56.872932,
            'start_lon': 24.132822,
            'end_lat': 56.873578,
            'end_lon': 24.138160,
            'color': '#4ECDC4'
        },
        {
            'name': 'Baldones bruģis',
            'description': 'Bruģēti ceļi cauri Baldones vēsturiskajam centram.',
            'distance_km': 5.0,
            'difficulty': 'vidēja',
            'mode': 'skate',
            'start_lat': 56.7445,
            'start_lon': 24.4008,
            'end_lat': 56.7445,
            'end_lon': 24.4008,
            'color': '#95E1D3'
        },
        
        # SKRIEŠANA maršruti
        {
            'name': 'Ķekavas parka 5K',
            'description': 'Ātra 5 km skriešanas taka pa parka takām un blakus esošajām ielām.',
            'distance_km': 5.0,
            'difficulty': 'viegla',
            'mode': 'run',
            'start_lat': 56.82876,
            'start_lon': 24.23881,
            'end_lat': 56.82876,
            'end_lon': 24.23881,
            'color': '#F8B500'
        },
        {
            'name': 'Baložu ezera kross',
            'description': 'Skriešanas taka ap Titurgas ezeru un pa blakus mežiem. Labs treniņš!',
            'distance_km': 7.5,
            'difficulty': 'vidēja',
            'mode': 'run',
            'start_lat': 56.872932,
            'start_lon': 24.132822,
            'end_lat': 56.872932,
            'end_lon': 24.132822,
            'color': '#20BF55'
        },
        {
            'name': 'Baldones puskalnains 10K',
            'description': 'Skriešanas maršruts cauri Baldones kalnainajam reljefam. Izaicinošs!',
            'distance_km': 10.0,
            'difficulty': 'vidēja',
            'mode': 'run',
            'start_lat': 56.7445,
            'start_lon': 24.4008,
            'end_lat': 56.7445,
            'end_lon': 24.4008,
            'color': '#01A3A4'
        },
        {
            'name': 'Meža takasskriešana',
            'description': 'Tehniska skriešana pa mežiem un dabīgām takām. Pieredzējušiem!',
            'distance_km': 12.0,
            'difficulty': 'grūta',
            'mode': 'run',
            'start_lat': 56.77502,
            'start_lon': 24.4017,
            'end_lat': 56.7734,
            'end_lon': 24.4041,
            'color': '#2C3A47'
        },
        {
            'name': 'Ķekavas pus-maratons',
            'description': '21 km izturības skrējiens cauri visiem novada objektiem.',
            'distance_km': 21.1,
            'difficulty': 'grūta',
            'mode': 'run',
            'start_lat': 56.82876,
            'start_lon': 24.23881,
            'end_lat': 56.82876,
            'end_lon': 24.23881,
            'color': '#B33771'
        },
        
        # RATIŅKRĒSLI maršruti
        {
            'name': 'Ķekavas parks - pieejamais aplis',
            'description': 'Īss asfalta aplis pa parka līdzenajām takām. Pieejams ratiņkrēsliem.',
            'distance_km': 1.2,
            'difficulty': 'viegla',
            'mode': '',
            'start_lat': 56.82876,
            'start_lon': 24.23881,
            'end_lat': 56.82876,
            'end_lon': 24.23881,
            'color': '#5F27CD'
        },
        {
            'name': 'Titurgas ezera pludmale',
            'description': 'Bruģēta piekļuve līdz ezera pludmalei ar labām ērtībām.',
            'distance_km': 0.8,
            'difficulty': 'viegla',
            'mode': 'wheelchair',
            'start_lat': 56.872932,
            'start_lon': 24.132822,
            'end_lat': 56.873578,
            'end_lon': 24.138160,
            'color': '#0ABDE3'
        },
        {
            'name': 'Baldones centra taka',
            'description': 'Bruģēta taka cauri Baldones centram ar apskates objektiem.',
            'distance_km': 2.0,
            'difficulty': 'viegla',
            'mode': 'wheelchair',
            'start_lat': 56.7445,
            'start_lon': 24.4008,
            'end_lat': 56.7421,
            'end_lon': 24.3937,
            'color': '#10AC84'
        },
        {
            'name': 'Baložu pilsētas taka',
            'description': 'Asfaltēta taka cauri Baložu centram ar veikaliem un pakalpojumiem.',
            'distance_km': 3.0,
            'difficulty': 'vidēja',
            'mode': 'wheelchair',
            'start_lat': 56.872932,
            'start_lon': 24.132822,
            'end_lat': 56.872932,
            'end_lon': 24.132822,
            'color': '#EE5A6F'
        }
    ]
    
    for route in routes:
        conn.execute('''
            INSERT INTO routes (name, description, distance_km, difficulty, mode, 
                              start_lat, start_lon, end_lat, end_lon, color)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ''', (route['name'], route['description'], route['distance_km'], 
              route['difficulty'], route['mode'], route['start_lat'], 
              route['start_lon'], route['end_lat'], route['end_lon'], route['color']))

def hash_password(password):
    """Hashē paroli"""
    return hashlib.sha256(password.encode()).hexdigest()

# API endpoints

@app.route('/')
def index():
    return send_from_directory('.', 'index.html')

@app.route('/<path:path>')
def serve_static(path):
    return send_from_directory('.', path)

@app.route('/api/register', methods=['POST'])
def register():
    data = request.json
    username = data.get('username')
    email = data.get('email')
    password = data.get('password')
    
    if not username or not email or not password:
        return jsonify({'error': 'Visi lauki ir obligāti'}), 400
    
    conn = get_db()
    try:
        password_hash = hash_password(password)
        cursor = conn.execute(
            'INSERT INTO users (username, email, password_hash) VALUES (?, ?, ?)',
            (username, email, password_hash)
        )
        user_id = cursor.lastrowid
        
        # Izveido lietotāja statistiku
        conn.execute('INSERT INTO user_stats (user_id) VALUES (?)', (user_id,))
        conn.commit()
        
        session['user_id'] = user_id
        session['username'] = username
        
        return jsonify({
            'success': True,
            'user': {'id': user_id, 'username': username, 'email': email}
        })
    except sqlite3.IntegrityError:
        return jsonify({'error': 'Lietotājvārds vai e-pasts jau eksistē'}), 400
    finally:
        conn.close()

@app.route('/api/login', methods=['POST'])
def login():
    data = request.json
    username = data.get('username')
    password = data.get('password')
    
    if not username or not password:
        return jsonify({'error': 'Lietotājvārds un parole ir obligāti'}), 400
    
    conn = get_db()
    password_hash = hash_password(password)
    
    user = conn.execute(
        'SELECT * FROM users WHERE username = ? AND password_hash = ?',
        (username, password_hash)
    ).fetchone()
    conn.close()
    
    if user:
        session['user_id'] = user['id']
        session['username'] = user['username']
        return jsonify({
            'success': True,
            'user': {'id': user['id'], 'username': user['username'], 'email': user['email']}
        })
    else:
        return jsonify({'error': 'Nepareizs lietotājvārds vai parole'}), 401

@app.route('/api/logout', methods=['POST'])
def logout():
    session.clear()
    return jsonify({'success': True})

@app.route('/api/check-session', methods=['GET'])
def check_session():
    if 'user_id' in session:
        return jsonify({
            'logged_in': True,
            'user': {'id': session['user_id'], 'username': session['username']}
        })
    return jsonify({'logged_in': False})

@app.route('/api/routes', methods=['GET'])
def get_routes():
    mode = request.args.get('mode', 'walk')
    
    conn = get_db()
    routes = conn.execute(
        'SELECT * FROM routes WHERE mode = ? ORDER BY distance_km',
        (mode,)
    ).fetchall()
    conn.close()
    
    return jsonify([dict(route) for route in routes])

@app.route('/api/routes/<int:route_id>/complete', methods=['POST'])
def complete_route(route_id):
    if 'user_id' not in session:
        return jsonify({'error': 'Nav autorizēts'}), 401
    
    data = request.json
    notes = data.get('notes', '')
    
    conn = get_db()
    try:
        # Pievieno pabeigto maršrutu
        conn.execute('''
            INSERT INTO user_completed_routes (user_id, route_id, notes)
            VALUES (?, ?, ?)
        ''', (session['user_id'], route_id, notes))
        
        # Atjauno statistiku
        route = conn.execute('SELECT distance_km FROM routes WHERE id = ?', (route_id,)).fetchone()
        conn.execute('''
            UPDATE user_stats 
            SET total_distance = total_distance + ?,
                total_routes = total_routes + 1,
                last_activity = CURRENT_TIMESTAMP
            WHERE user_id = ?
        ''', (route['distance_km'], session['user_id']))
        
        conn.commit()
        return jsonify({'success': True})
    except sqlite3.IntegrityError:
        return jsonify({'error': 'Šis maršruts jau ir pievienots šodien'}), 400
    finally:
        conn.close()

@app.route('/api/user/stats', methods=['GET'])
def get_user_stats():
    if 'user_id' not in session:
        return jsonify({'error': 'Nav autorizēts'}), 401
    
    conn = get_db()
    stats = conn.execute(
        'SELECT * FROM user_stats WHERE user_id = ?',
        (session['user_id'],)
    ).fetchone()
    
    completed = conn.execute('''
        SELECT r.name, r.distance_km, r.mode, c.completed_at, c.notes
        FROM user_completed_routes c
        JOIN routes r ON c.route_id = r.id
        WHERE c.user_id = ?
        ORDER BY c.completed_at DESC
        LIMIT 10
    ''', (session['user_id'],)).fetchall()
    
    conn.close()
    
    return jsonify({
        'stats': dict(stats) if stats else {'total_distance': 0, 'total_routes': 0},
        'recent_routes': [dict(r) for r in completed]
    })


if __name__ == '__main__':
    if not os.path.exists(DATABASE):
        init_db()
    # Allow overriding the port via the PORT environment variable (useful for dev)
    port = int(os.environ.get('PORT', 5000))
    app.run(debug=True, port=port)
