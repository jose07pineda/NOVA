-- NOVA / Esquema inicial PostgreSQL
-- Ejecutar una sola vez en una base de datos vacía.
-- Este esquema es una base para el backend futuro; el MVP frontend no se conecta todavía a PostgreSQL.

CREATE TYPE user_role AS ENUM ('user', 'editor', 'admin');
CREATE TYPE user_status AS ENUM ('active', 'blocked', 'pending');
CREATE TYPE content_kind AS ENUM ('movie', 'series', 'video');
CREATE TYPE content_status AS ENUM ('draft', 'processing', 'published', 'archived');
CREATE TYPE media_status AS ENUM ('uploaded', 'queued', 'processing', 'ready', 'failed');
CREATE TYPE comment_status AS ENUM ('pending', 'visible', 'hidden', 'rejected');
CREATE TYPE library_item_type AS ENUM ('favorite', 'watchlist');

CREATE TABLE users (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    display_name VARCHAR(100) NOT NULL,
    email VARCHAR(254) NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    role user_role NOT NULL DEFAULT 'user',
    status user_status NOT NULL DEFAULT 'pending',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE contents (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    kind content_kind NOT NULL,
    title VARCHAR(180) NOT NULL,
    slug VARCHAR(200) NOT NULL UNIQUE,
    description TEXT NOT NULL DEFAULT '',
    poster_url TEXT,
    backdrop_url TEXT,
    release_year SMALLINT CHECK (release_year IS NULL OR release_year BETWEEN 1888 AND 2200),
    duration_seconds INTEGER CHECK (duration_seconds IS NULL OR duration_seconds > 0),
    status content_status NOT NULL DEFAULT 'draft',
    is_featured BOOLEAN NOT NULL DEFAULT FALSE,
    creator_id BIGINT REFERENCES users(id) ON DELETE SET NULL,
    published_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CHECK (kind = 'series' OR duration_seconds IS NOT NULL OR status = 'draft')
);

CREATE INDEX idx_contents_kind_status ON contents(kind, status);
CREATE INDEX idx_contents_published_at ON contents(published_at DESC) WHERE status = 'published';
CREATE INDEX idx_contents_title_lower ON contents(LOWER(title));

CREATE TABLE seasons (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    series_id BIGINT NOT NULL REFERENCES contents(id) ON DELETE CASCADE,
    season_number INTEGER NOT NULL CHECK (season_number > 0),
    title VARCHAR(180) NOT NULL,
    description TEXT NOT NULL DEFAULT '',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (series_id, season_number)
);
CREATE INDEX idx_seasons_series ON seasons(series_id, season_number);

CREATE TABLE episodes (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    season_id BIGINT NOT NULL REFERENCES seasons(id) ON DELETE CASCADE,
    episode_number INTEGER NOT NULL CHECK (episode_number > 0),
    title VARCHAR(180) NOT NULL,
    description TEXT NOT NULL DEFAULT '',
    thumbnail_url TEXT,
    duration_seconds INTEGER CHECK (duration_seconds IS NULL OR duration_seconds > 0),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (season_id, episode_number)
);
CREATE INDEX idx_episodes_season_order ON episodes(season_id, episode_number);

-- Cada registro representa el archivo original o una versión procesada de un contenido O episodio.
CREATE TABLE media_assets (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    content_id BIGINT REFERENCES contents(id) ON DELETE CASCADE,
    episode_id BIGINT REFERENCES episodes(id) ON DELETE CASCADE,
    storage_key TEXT NOT NULL UNIQUE,
    mime_type VARCHAR(120) NOT NULL,
    file_size_bytes BIGINT CHECK (file_size_bytes IS NULL OR file_size_bytes >= 0),
    duration_seconds INTEGER CHECK (duration_seconds IS NULL OR duration_seconds > 0),
    status media_status NOT NULL DEFAULT 'uploaded',
    processing_error TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CHECK ((content_id IS NOT NULL) <> (episode_id IS NOT NULL))
);
CREATE INDEX idx_media_assets_content ON media_assets(content_id) WHERE content_id IS NOT NULL;
CREATE INDEX idx_media_assets_episode ON media_assets(episode_id) WHERE episode_id IS NOT NULL;

CREATE TABLE collections (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name VARCHAR(160) NOT NULL,
    slug VARCHAR(180) NOT NULL UNIQUE,
    description TEXT NOT NULL DEFAULT '',
    poster_url TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE collection_contents (
    collection_id BIGINT NOT NULL REFERENCES collections(id) ON DELETE CASCADE,
    content_id BIGINT NOT NULL REFERENCES contents(id) ON DELETE CASCADE,
    display_order INTEGER NOT NULL DEFAULT 0 CHECK (display_order >= 0),
    PRIMARY KEY (collection_id, content_id)
);
CREATE INDEX idx_collection_contents_order ON collection_contents(collection_id, display_order);

CREATE TABLE categories (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name VARCHAR(80) NOT NULL UNIQUE,
    slug VARCHAR(90) NOT NULL UNIQUE,
    description TEXT NOT NULL DEFAULT ''
);

CREATE TABLE content_categories (
    content_id BIGINT NOT NULL REFERENCES contents(id) ON DELETE CASCADE,
    category_id BIGINT NOT NULL REFERENCES categories(id) ON DELETE CASCADE,
    PRIMARY KEY (content_id, category_id)
);
CREATE INDEX idx_content_categories_category ON content_categories(category_id, content_id);

CREATE TABLE ratings (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    content_id BIGINT NOT NULL REFERENCES contents(id) ON DELETE CASCADE,
    score SMALLINT NOT NULL CHECK (score BETWEEN 1 AND 5),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (user_id, content_id)
);
CREATE INDEX idx_ratings_content ON ratings(content_id);

CREATE TABLE comments (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    content_id BIGINT NOT NULL REFERENCES contents(id) ON DELETE CASCADE,
    body VARCHAR(3000) NOT NULL CHECK (LENGTH(TRIM(body)) > 0),
    status comment_status NOT NULL DEFAULT 'pending',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_comments_content_status_date ON comments(content_id, status, created_at DESC);

-- Eventos para métricas de popularidad; las tendencias se calculan por ventana temporal.
CREATE TABLE play_events (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id BIGINT REFERENCES users(id) ON DELETE SET NULL,
    content_id BIGINT REFERENCES contents(id) ON DELETE CASCADE,
    episode_id BIGINT REFERENCES episodes(id) ON DELETE CASCADE,
    seconds_watched INTEGER NOT NULL DEFAULT 0 CHECK (seconds_watched >= 0),
    completed BOOLEAN NOT NULL DEFAULT FALSE,
    request_key UUID UNIQUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CHECK ((content_id IS NOT NULL) <> (episode_id IS NOT NULL))
);
CREATE INDEX idx_play_events_recent_content ON play_events(created_at DESC, content_id) WHERE content_id IS NOT NULL;
CREATE INDEX idx_play_events_recent_episode ON play_events(created_at DESC, episode_id) WHERE episode_id IS NOT NULL;
CREATE INDEX idx_play_events_user_date ON play_events(user_id, created_at DESC);

CREATE TABLE user_library (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    content_id BIGINT NOT NULL REFERENCES contents(id) ON DELETE CASCADE,
    item_type library_item_type NOT NULL DEFAULT 'watchlist',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (user_id, content_id, item_type)
);
CREATE INDEX idx_user_library_user_type ON user_library(user_id, item_type, created_at DESC);

CREATE TABLE watch_progress (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    content_id BIGINT REFERENCES contents(id) ON DELETE CASCADE,
    episode_id BIGINT REFERENCES episodes(id) ON DELETE CASCADE,
    position_seconds INTEGER NOT NULL DEFAULT 0 CHECK (position_seconds >= 0),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CHECK ((content_id IS NOT NULL) <> (episode_id IS NOT NULL))
);
CREATE UNIQUE INDEX uq_watch_progress_content ON watch_progress(user_id, content_id) WHERE content_id IS NOT NULL;
CREATE UNIQUE INDEX uq_watch_progress_episode ON watch_progress(user_id, episode_id) WHERE episode_id IS NOT NULL;

-- REGLAS QUE DEBE VALIDAR EL BACKEND:
-- 1. seasons.series_id debe apuntar a contents.kind = 'series'.
-- 2. media_assets.content_id no debe apuntar a una serie sin archivo reproducible propio.
-- 3. Solo se publican contenidos cuyos archivos requeridos tengan status = 'ready'.
-- 4. Solo usuarios autenticados pueden valorar; UNIQUE(user_id, content_id) limita a un voto vigente.
-- 5. Las consultas de tendencias deben agregar play_events recientes (por ejemplo, últimos 7 días),
--    deduplicar reintentos mediante request_key y aplicar controles antiabuso.
-- 6. El backend debe comprobar permisos por rol y derechos de distribución antes de publicar.
