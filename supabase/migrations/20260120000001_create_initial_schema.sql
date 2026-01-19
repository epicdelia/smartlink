-- SmartLink Database Schema
-- Migration: Create initial schema for users, links, and analytics

-- Enable UUID extension (should already be enabled in Supabase)
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================================
-- USERS TABLE
-- ============================================================================
-- Extends Supabase auth.users with application-specific fields
CREATE TABLE public.users (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT NOT NULL,
    full_name TEXT,
    avatar_url TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Enable RLS on users table
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;

-- Users can read their own data
CREATE POLICY "Users can view own profile"
    ON public.users
    FOR SELECT
    USING (auth.uid() = id);

-- Users can update their own data
CREATE POLICY "Users can update own profile"
    ON public.users
    FOR UPDATE
    USING (auth.uid() = id);

-- ============================================================================
-- LINKS TABLE
-- ============================================================================
CREATE TABLE public.links (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    short_code TEXT NOT NULL UNIQUE,
    original_url TEXT NOT NULL,
    platform TEXT, -- detected platform: 'youtube', 'spotify', 'apple_music', etc.
    title TEXT, -- optional title for the link
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    click_count INTEGER NOT NULL DEFAULT 0, -- denormalized for quick access
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    expires_at TIMESTAMPTZ, -- optional expiration

    -- Ensure short_code is URL-safe and reasonable length
    CONSTRAINT short_code_format CHECK (short_code ~ '^[a-zA-Z0-9_-]{3,32}$')
);

-- Index for fast short_code lookups (primary use case)
CREATE INDEX idx_links_short_code ON public.links(short_code);

-- Index for user's links
CREATE INDEX idx_links_user_id ON public.links(user_id);

-- Index for active links lookup
CREATE INDEX idx_links_active ON public.links(is_active) WHERE is_active = TRUE;

-- Enable RLS on links table
ALTER TABLE public.links ENABLE ROW LEVEL SECURITY;

-- Anyone can read active links (for redirect)
CREATE POLICY "Anyone can view active links"
    ON public.links
    FOR SELECT
    USING (is_active = TRUE);

-- Users can view all their own links
CREATE POLICY "Users can view own links"
    ON public.links
    FOR SELECT
    USING (auth.uid() = user_id);

-- Users can create their own links
CREATE POLICY "Users can create own links"
    ON public.links
    FOR INSERT
    WITH CHECK (auth.uid() = user_id);

-- Users can update their own links
CREATE POLICY "Users can update own links"
    ON public.links
    FOR UPDATE
    USING (auth.uid() = user_id);

-- Users can delete their own links
CREATE POLICY "Users can delete own links"
    ON public.links
    FOR DELETE
    USING (auth.uid() = user_id);

-- ============================================================================
-- CLICKS TABLE
-- ============================================================================
CREATE TABLE public.clicks (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    link_id UUID NOT NULL REFERENCES public.links(id) ON DELETE CASCADE,
    clicked_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    user_agent TEXT,
    ip_country TEXT, -- ISO country code from IP geolocation
    ip_city TEXT,
    referrer TEXT,
    device_type TEXT, -- 'mobile', 'tablet', 'desktop'
    browser TEXT,
    os TEXT
);

-- Index for link analytics queries
CREATE INDEX idx_clicks_link_id ON public.clicks(link_id);

-- Index for time-based analytics
CREATE INDEX idx_clicks_link_timestamp ON public.clicks(link_id, clicked_at DESC);

-- Index for geographic analytics
CREATE INDEX idx_clicks_country ON public.clicks(ip_country) WHERE ip_country IS NOT NULL;

-- Enable RLS on clicks table
ALTER TABLE public.clicks ENABLE ROW LEVEL SECURITY;

-- Users can view clicks for their own links
CREATE POLICY "Users can view clicks on own links"
    ON public.clicks
    FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM public.links
            WHERE links.id = clicks.link_id
            AND links.user_id = auth.uid()
        )
    );

-- Allow inserting clicks (for anonymous click tracking)
-- Service role will handle this, but we need a policy for the API
CREATE POLICY "Service can insert clicks"
    ON public.clicks
    FOR INSERT
    WITH CHECK (TRUE);

-- ============================================================================
-- FUNCTIONS & TRIGGERS
-- ============================================================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger for users table
CREATE TRIGGER update_users_updated_at
    BEFORE UPDATE ON public.users
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();

-- Trigger for links table
CREATE TRIGGER update_links_updated_at
    BEFORE UPDATE ON public.links
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();

-- Function to increment click count on links table
CREATE OR REPLACE FUNCTION public.increment_link_click_count()
RETURNS TRIGGER AS $$
BEGIN
    UPDATE public.links
    SET click_count = click_count + 1
    WHERE id = NEW.link_id;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to auto-increment click count when a click is recorded
CREATE TRIGGER increment_click_count
    AFTER INSERT ON public.clicks
    FOR EACH ROW
    EXECUTE FUNCTION public.increment_link_click_count();

-- Function to create user profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.users (id, email, full_name, avatar_url)
    VALUES (
        NEW.id,
        NEW.email,
        NEW.raw_user_meta_data->>'full_name',
        NEW.raw_user_meta_data->>'avatar_url'
    );
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to create user profile when auth.users row is created
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW
    EXECUTE FUNCTION public.handle_new_user();

-- ============================================================================
-- HELPER FUNCTIONS
-- ============================================================================

-- Function to generate a random short code
CREATE OR REPLACE FUNCTION public.generate_short_code(length INTEGER DEFAULT 7)
RETURNS TEXT AS $$
DECLARE
    chars TEXT := 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    result TEXT := '';
    i INTEGER;
BEGIN
    FOR i IN 1..length LOOP
        result := result || substr(chars, floor(random() * length(chars) + 1)::INTEGER, 1);
    END LOOP;
    RETURN result;
END;
$$ LANGUAGE plpgsql;
