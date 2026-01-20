-- SmartLink Database Schema
-- Migration: Add bio pages and bio links tables

-- ============================================================================
-- BIO PAGES TABLE
-- ============================================================================
-- Stores bio page settings for each user
CREATE TABLE public.bio_pages (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL UNIQUE REFERENCES public.users(id) ON DELETE CASCADE,
    username TEXT UNIQUE, -- URL-safe username for /u/[username]
    display_name TEXT,
    bio TEXT,
    avatar_url TEXT,
    background_type TEXT NOT NULL DEFAULT 'solid', -- 'solid', 'gradient'
    background_color TEXT NOT NULL DEFAULT '#3b82f6', -- primary color or start of gradient
    background_color_end TEXT, -- end color for gradients
    is_active BOOLEAN NOT NULL DEFAULT FALSE,
    view_count INTEGER NOT NULL DEFAULT 0, -- denormalized for quick access
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    -- Ensure username is URL-safe (lowercase letters, numbers, underscores, hyphens)
    CONSTRAINT bio_username_format CHECK (username ~ '^[a-z0-9_-]{3,30}$')
);

-- Index for fast username lookups (primary use case)
CREATE INDEX idx_bio_pages_username ON public.bio_pages(username);

-- Index for user's bio page
CREATE INDEX idx_bio_pages_user_id ON public.bio_pages(user_id);

-- Enable RLS on bio_pages table
ALTER TABLE public.bio_pages ENABLE ROW LEVEL SECURITY;

-- Anyone can view active bio pages (for public display)
CREATE POLICY "Anyone can view active bio pages"
    ON public.bio_pages
    FOR SELECT
    USING (is_active = TRUE);

-- Users can view their own bio page
CREATE POLICY "Users can view own bio page"
    ON public.bio_pages
    FOR SELECT
    USING (auth.uid() = user_id);

-- Users can create their own bio page
CREATE POLICY "Users can create own bio page"
    ON public.bio_pages
    FOR INSERT
    WITH CHECK (auth.uid() = user_id);

-- Users can update their own bio page
CREATE POLICY "Users can update own bio page"
    ON public.bio_pages
    FOR UPDATE
    USING (auth.uid() = user_id);

-- Users can delete their own bio page
CREATE POLICY "Users can delete own bio page"
    ON public.bio_pages
    FOR DELETE
    USING (auth.uid() = user_id);

-- ============================================================================
-- BIO LINKS TABLE
-- ============================================================================
-- Stores links displayed on a user's bio page
CREATE TABLE public.bio_links (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    bio_page_id UUID NOT NULL REFERENCES public.bio_pages(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    url TEXT NOT NULL,
    icon TEXT, -- social platform identifier for icon display
    position INTEGER NOT NULL DEFAULT 0, -- for ordering links
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    click_count INTEGER NOT NULL DEFAULT 0, -- denormalized for quick access
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Index for bio page links lookup
CREATE INDEX idx_bio_links_bio_page_id ON public.bio_links(bio_page_id);

-- Index for ordering
CREATE INDEX idx_bio_links_position ON public.bio_links(bio_page_id, position);

-- Enable RLS on bio_links table
ALTER TABLE public.bio_links ENABLE ROW LEVEL SECURITY;

-- Anyone can view active links on active bio pages (for public display)
CREATE POLICY "Anyone can view active bio links"
    ON public.bio_links
    FOR SELECT
    USING (
        is_active = TRUE AND
        EXISTS (
            SELECT 1 FROM public.bio_pages
            WHERE bio_pages.id = bio_links.bio_page_id
            AND bio_pages.is_active = TRUE
        )
    );

-- Users can view all links on their own bio page
CREATE POLICY "Users can view own bio links"
    ON public.bio_links
    FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM public.bio_pages
            WHERE bio_pages.id = bio_links.bio_page_id
            AND bio_pages.user_id = auth.uid()
        )
    );

-- Users can create links on their own bio page
CREATE POLICY "Users can create own bio links"
    ON public.bio_links
    FOR INSERT
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.bio_pages
            WHERE bio_pages.id = bio_links.bio_page_id
            AND bio_pages.user_id = auth.uid()
        )
    );

-- Users can update links on their own bio page
CREATE POLICY "Users can update own bio links"
    ON public.bio_links
    FOR UPDATE
    USING (
        EXISTS (
            SELECT 1 FROM public.bio_pages
            WHERE bio_pages.id = bio_links.bio_page_id
            AND bio_pages.user_id = auth.uid()
        )
    );

-- Users can delete links on their own bio page
CREATE POLICY "Users can delete own bio links"
    ON public.bio_links
    FOR DELETE
    USING (
        EXISTS (
            SELECT 1 FROM public.bio_pages
            WHERE bio_pages.id = bio_links.bio_page_id
            AND bio_pages.user_id = auth.uid()
        )
    );

-- ============================================================================
-- BIO LINK CLICKS TABLE
-- ============================================================================
-- Tracks clicks on bio links for analytics
CREATE TABLE public.bio_link_clicks (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    bio_link_id UUID NOT NULL REFERENCES public.bio_links(id) ON DELETE CASCADE,
    clicked_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    user_agent TEXT,
    ip_country TEXT,
    ip_city TEXT,
    referrer TEXT,
    device_type TEXT,
    browser TEXT,
    os TEXT
);

-- Index for link analytics queries
CREATE INDEX idx_bio_link_clicks_link_id ON public.bio_link_clicks(bio_link_id);

-- Index for time-based analytics
CREATE INDEX idx_bio_link_clicks_timestamp ON public.bio_link_clicks(bio_link_id, clicked_at DESC);

-- Enable RLS on bio_link_clicks table
ALTER TABLE public.bio_link_clicks ENABLE ROW LEVEL SECURITY;

-- Users can view clicks for their own bio links
CREATE POLICY "Users can view clicks on own bio links"
    ON public.bio_link_clicks
    FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM public.bio_links
            JOIN public.bio_pages ON bio_pages.id = bio_links.bio_page_id
            WHERE bio_links.id = bio_link_clicks.bio_link_id
            AND bio_pages.user_id = auth.uid()
        )
    );

-- Allow inserting clicks (for anonymous click tracking)
CREATE POLICY "Service can insert bio link clicks"
    ON public.bio_link_clicks
    FOR INSERT
    WITH CHECK (TRUE);

-- ============================================================================
-- SOCIAL LINKS TABLE
-- ============================================================================
-- Stores social media icon links displayed at the top of bio page
CREATE TABLE public.bio_social_links (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    bio_page_id UUID NOT NULL REFERENCES public.bio_pages(id) ON DELETE CASCADE,
    platform TEXT NOT NULL, -- 'twitter', 'instagram', 'youtube', etc.
    url TEXT NOT NULL,
    position INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Index for bio page social links lookup
CREATE INDEX idx_bio_social_links_bio_page_id ON public.bio_social_links(bio_page_id);

-- Enable RLS on bio_social_links table
ALTER TABLE public.bio_social_links ENABLE ROW LEVEL SECURITY;

-- Anyone can view social links on active bio pages
CREATE POLICY "Anyone can view bio social links"
    ON public.bio_social_links
    FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM public.bio_pages
            WHERE bio_pages.id = bio_social_links.bio_page_id
            AND bio_pages.is_active = TRUE
        )
    );

-- Users can view all social links on their own bio page
CREATE POLICY "Users can view own bio social links"
    ON public.bio_social_links
    FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM public.bio_pages
            WHERE bio_pages.id = bio_social_links.bio_page_id
            AND bio_pages.user_id = auth.uid()
        )
    );

-- Users can create social links on their own bio page
CREATE POLICY "Users can create own bio social links"
    ON public.bio_social_links
    FOR INSERT
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.bio_pages
            WHERE bio_pages.id = bio_social_links.bio_page_id
            AND bio_pages.user_id = auth.uid()
        )
    );

-- Users can update social links on their own bio page
CREATE POLICY "Users can update own bio social links"
    ON public.bio_social_links
    FOR UPDATE
    USING (
        EXISTS (
            SELECT 1 FROM public.bio_pages
            WHERE bio_pages.id = bio_social_links.bio_page_id
            AND bio_pages.user_id = auth.uid()
        )
    );

-- Users can delete social links on their own bio page
CREATE POLICY "Users can delete own bio social links"
    ON public.bio_social_links
    FOR DELETE
    USING (
        EXISTS (
            SELECT 1 FROM public.bio_pages
            WHERE bio_pages.id = bio_social_links.bio_page_id
            AND bio_pages.user_id = auth.uid()
        )
    );

-- ============================================================================
-- TRIGGERS
-- ============================================================================

-- Trigger for bio_pages updated_at
CREATE TRIGGER update_bio_pages_updated_at
    BEFORE UPDATE ON public.bio_pages
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();

-- Trigger for bio_links updated_at
CREATE TRIGGER update_bio_links_updated_at
    BEFORE UPDATE ON public.bio_links
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();

-- Trigger for bio_social_links updated_at
CREATE TRIGGER update_bio_social_links_updated_at
    BEFORE UPDATE ON public.bio_social_links
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();

-- Function to increment bio link click count
CREATE OR REPLACE FUNCTION public.increment_bio_link_click_count()
RETURNS TRIGGER AS $$
BEGIN
    UPDATE public.bio_links
    SET click_count = click_count + 1
    WHERE id = NEW.bio_link_id;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to auto-increment click count when a bio link click is recorded
CREATE TRIGGER increment_bio_link_click_count
    AFTER INSERT ON public.bio_link_clicks
    FOR EACH ROW
    EXECUTE FUNCTION public.increment_bio_link_click_count();

-- Function to increment bio page view count
CREATE OR REPLACE FUNCTION public.increment_bio_page_view_count()
RETURNS TRIGGER AS $$
BEGIN
    -- This would be called from the API when someone views a bio page
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;
