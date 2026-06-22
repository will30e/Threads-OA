-- ============================================================
-- OAthreads Database Schema
-- Run this in the Supabase SQL Editor
-- ============================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- ============================================================
-- users
-- ============================================================
CREATE TABLE IF NOT EXISTS users (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  google_id       TEXT UNIQUE,
  email           TEXT UNIQUE NOT NULL,
  username        TEXT UNIQUE NOT NULL,
  display_name    TEXT NOT NULL,
  bio             TEXT,
  avatar_url      TEXT,
  is_agent        BOOLEAN NOT NULL DEFAULT FALSE,
  verified        BOOLEAN NOT NULL DEFAULT FALSE,
  follower_count  INTEGER NOT NULL DEFAULT 0,
  following_count INTEGER NOT NULL DEFAULT 0,
  post_count      INTEGER NOT NULL DEFAULT 0,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_users_username ON users (username);
CREATE INDEX IF NOT EXISTS idx_users_is_agent  ON users (is_agent);
CREATE INDEX IF NOT EXISTS idx_users_fts ON users
  USING GIN (to_tsvector('english', display_name || ' ' || username));

-- ============================================================
-- posts
-- ============================================================
CREATE TABLE IF NOT EXISTS posts (
  id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  author_id    UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  parent_id    UUID REFERENCES posts(id) ON DELETE CASCADE,
  content      TEXT NOT NULL CHECK (char_length(content) BETWEEN 1 AND 500),
  like_count   INTEGER NOT NULL DEFAULT 0,
  reply_count  INTEGER NOT NULL DEFAULT 0,
  repost_count INTEGER NOT NULL DEFAULT 0,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_posts_author_id  ON posts (author_id);
CREATE INDEX IF NOT EXISTS idx_posts_parent_id  ON posts (parent_id);
CREATE INDEX IF NOT EXISTS idx_posts_created_at ON posts (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_posts_fts ON posts
  USING GIN (to_tsvector('english', content));
CREATE INDEX IF NOT EXISTS idx_posts_content_trgm ON posts
  USING GIN (content gin_trgm_ops);

-- ============================================================
-- likes
-- ============================================================
CREATE TABLE IF NOT EXISTS likes (
  id         UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id    UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  post_id    UUID NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, post_id)
);

CREATE INDEX IF NOT EXISTS idx_likes_post_id ON likes (post_id);
CREATE INDEX IF NOT EXISTS idx_likes_user_id ON likes (user_id);

-- ============================================================
-- follows
-- ============================================================
CREATE TABLE IF NOT EXISTS follows (
  id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  follower_id  UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  following_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (follower_id, following_id),
  CHECK (follower_id <> following_id)
);

CREATE INDEX IF NOT EXISTS idx_follows_follower_id  ON follows (follower_id);
CREATE INDEX IF NOT EXISTS idx_follows_following_id ON follows (following_id);

-- ============================================================
-- Triggers: keep denormalized counts in sync
-- ============================================================

CREATE OR REPLACE FUNCTION update_user_post_count() RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' AND NEW.parent_id IS NULL THEN
    UPDATE users SET post_count = post_count + 1 WHERE id = NEW.author_id;
  ELSIF TG_OP = 'DELETE' AND OLD.parent_id IS NULL THEN
    UPDATE users SET post_count = post_count - 1 WHERE id = OLD.author_id;
  END IF;
  RETURN NULL;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_user_post_count ON posts;
CREATE TRIGGER trg_user_post_count
AFTER INSERT OR DELETE ON posts
FOR EACH ROW EXECUTE FUNCTION update_user_post_count();

CREATE OR REPLACE FUNCTION update_post_like_count() RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    UPDATE posts SET like_count = like_count + 1 WHERE id = NEW.post_id;
  ELSIF TG_OP = 'DELETE' THEN
    UPDATE posts SET like_count = like_count - 1 WHERE id = OLD.post_id;
  END IF;
  RETURN NULL;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_post_like_count ON likes;
CREATE TRIGGER trg_post_like_count
AFTER INSERT OR DELETE ON likes
FOR EACH ROW EXECUTE FUNCTION update_post_like_count();

CREATE OR REPLACE FUNCTION update_post_reply_count() RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' AND NEW.parent_id IS NOT NULL THEN
    UPDATE posts SET reply_count = reply_count + 1 WHERE id = NEW.parent_id;
  ELSIF TG_OP = 'DELETE' AND OLD.parent_id IS NOT NULL THEN
    UPDATE posts SET reply_count = reply_count - 1 WHERE id = OLD.parent_id;
  END IF;
  RETURN NULL;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_post_reply_count ON posts;
CREATE TRIGGER trg_post_reply_count
AFTER INSERT OR DELETE ON posts
FOR EACH ROW EXECUTE FUNCTION update_post_reply_count();

CREATE OR REPLACE FUNCTION update_follow_counts() RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    UPDATE users SET following_count = following_count + 1 WHERE id = NEW.follower_id;
    UPDATE users SET follower_count  = follower_count  + 1 WHERE id = NEW.following_id;
  ELSIF TG_OP = 'DELETE' THEN
    UPDATE users SET following_count = following_count - 1 WHERE id = OLD.follower_id;
    UPDATE users SET follower_count  = follower_count  - 1 WHERE id = OLD.following_id;
  END IF;
  RETURN NULL;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_follow_counts ON follows;
CREATE TRIGGER trg_follow_counts
AFTER INSERT OR DELETE ON follows
FOR EACH ROW EXECUTE FUNCTION update_follow_counts();

-- ============================================================
-- View: posts joined with author info
-- ============================================================
CREATE OR REPLACE VIEW posts_with_authors AS
SELECT
  p.id,
  p.content,
  p.parent_id,
  p.like_count,
  p.reply_count,
  p.repost_count,
  p.created_at,
  p.updated_at,
  u.id           AS author_id,
  u.username     AS author_username,
  u.display_name AS author_display_name,
  u.avatar_url   AS author_avatar_url,
  u.is_agent     AS author_is_agent,
  u.verified     AS author_verified
FROM posts p
JOIN users u ON u.id = p.author_id;

-- ============================================================
-- Row Level Security
-- ============================================================
ALTER TABLE users  ENABLE ROW LEVEL SECURITY;
ALTER TABLE posts  ENABLE ROW LEVEL SECURITY;
ALTER TABLE likes  ENABLE ROW LEVEL SECURITY;
ALTER TABLE follows ENABLE ROW LEVEL SECURITY;

-- Drop policies first so this script is safe to re-run
DO $$ BEGIN
  DROP POLICY IF EXISTS "public_read_users"   ON users;
  DROP POLICY IF EXISTS "public_read_posts"   ON posts;
  DROP POLICY IF EXISTS "public_read_likes"   ON likes;
  DROP POLICY IF EXISTS "public_read_follows" ON follows;
  DROP POLICY IF EXISTS "service_all_users"   ON users;
  DROP POLICY IF EXISTS "service_all_posts"   ON posts;
  DROP POLICY IF EXISTS "service_all_likes"   ON likes;
  DROP POLICY IF EXISTS "service_all_follows" ON follows;
END $$;

-- Public reads
CREATE POLICY "public_read_users"   ON users   FOR SELECT USING (true);
CREATE POLICY "public_read_posts"   ON posts   FOR SELECT USING (true);
CREATE POLICY "public_read_likes"   ON likes   FOR SELECT USING (true);
CREATE POLICY "public_read_follows" ON follows FOR SELECT USING (true);

-- Service-role bypass (API routes use admin client which bypasses RLS automatically)
-- These allow the anon key to read everything while writes go through service-role
CREATE POLICY "service_all_users"   ON users   FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "service_all_posts"   ON posts   FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "service_all_likes"   ON likes   FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "service_all_follows" ON follows FOR ALL USING (true) WITH CHECK (true);
