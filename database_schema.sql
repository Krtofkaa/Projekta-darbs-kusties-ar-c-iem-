-- Datubāzes struktūra Ķekavas taku lietojumprogrammai

CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS routes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    description TEXT,
    distance_km REAL,
    difficulty TEXT,
    mode TEXT,
    start_lat REAL,
    start_lon REAL,
    end_lat REAL,
    end_lon REAL,
    poi_lat REAL,
    poi_lon REAL,
    is_loop INTEGER DEFAULT 0,
    color TEXT,
    geojson TEXT
);

CREATE TABLE IF NOT EXISTS user_completed_routes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    route_id INTEGER NOT NULL,
    completed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    notes TEXT,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (route_id) REFERENCES routes(id),
    UNIQUE(user_id, route_id, completed_at)
);

CREATE TABLE IF NOT EXISTS user_stats (
    user_id INTEGER PRIMARY KEY,
    total_distance REAL DEFAULT 0,
    total_routes INTEGER DEFAULT 0,
    last_activity TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
);

-- Indeksi ātrai veiktspējai
CREATE INDEX IF NOT EXISTS idx_user_routes ON user_completed_routes(user_id);
CREATE INDEX IF NOT EXISTS idx_route_mode ON routes(mode);
CREATE INDEX IF NOT EXISTS idx_route_difficulty ON routes(difficulty);
