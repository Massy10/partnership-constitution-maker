-- Chat History Retention Policy
-- Keeps only the last N messages per user/couple to prevent database bloat
-- Run this in Supabase SQL Editor

-- ==============================================
-- メンターチャットのクリーンアップ関数 (ユーザーごとに50件保持)
-- ==============================================

CREATE OR REPLACE FUNCTION cleanup_old_mentor_chats()
RETURNS void AS $$
BEGIN
    DELETE FROM public.mentor_chats
    WHERE id IN (
        SELECT id FROM (
            SELECT id, ROW_NUMBER() OVER (
                PARTITION BY user_id 
                ORDER BY created_at DESC
            ) as rn
            FROM public.mentor_chats
        ) ranked
        WHERE rn > 50
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ==============================================
-- プライベートチャットのクリーンアップ関数 (カップルごとに200件保持)
-- ==============================================

CREATE OR REPLACE FUNCTION cleanup_old_private_chats()
RETURNS void AS $$
BEGIN
    DELETE FROM public.private_chats
    WHERE id IN (
        SELECT id FROM (
            SELECT id, ROW_NUMBER() OVER (
                PARTITION BY couple_id 
                ORDER BY created_at DESC
            ) as rn
            FROM public.private_chats
        ) ranked
        WHERE rn > 200
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ==============================================
-- 自動クリーンアップトリガー (mentor_chats)
-- ==============================================

CREATE OR REPLACE FUNCTION trigger_cleanup_mentor_chats()
RETURNS TRIGGER AS $$
BEGIN
    IF random() < 0.01 THEN
        PERFORM cleanup_old_mentor_chats();
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS cleanup_mentor_chats_trigger ON public.mentor_chats;
CREATE TRIGGER cleanup_mentor_chats_trigger
    AFTER INSERT ON public.mentor_chats
    FOR EACH ROW
    EXECUTE FUNCTION trigger_cleanup_mentor_chats();

-- ==============================================
-- 自動クリーンアップトリガー (private_chats)
-- ==============================================

CREATE OR REPLACE FUNCTION trigger_cleanup_private_chats()
RETURNS TRIGGER AS $$
BEGIN
    IF random() < 0.01 THEN
        PERFORM cleanup_old_private_chats();
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS cleanup_private_chats_trigger ON public.private_chats;
CREATE TRIGGER cleanup_private_chats_trigger
    AFTER INSERT ON public.private_chats
    FOR EACH ROW
    EXECUTE FUNCTION trigger_cleanup_private_chats();

-- ==============================================
-- 手動クリーンアップ（いつでも実行可能）
-- ==============================================
-- SELECT cleanup_old_mentor_chats();
-- SELECT cleanup_old_private_chats();
