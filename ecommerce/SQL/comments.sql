CREATE TABLE public.comment (
    id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    review_id INTEGER NOT NULL REFERENCES public.review(id) ON DELETE CASCADE,
    member_id INTEGER NOT NULL REFERENCES public.member(id),
    parent_comment_id INTEGER,
    comment_text TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMPTZ,

    UNIQUE (review_id, id),
    FOREIGN KEY (review_id, parent_comment_id)
        REFERENCES public.comment(review_id, id),

    CHECK (
        (deleted_at IS NULL
            AND comment_text IS NOT NULL
            AND comment_text ~ '[^[:space:]]')
        OR (deleted_at IS NOT NULL AND comment_text IS NULL)
    )
);

CREATE OR REPLACE FUNCTION public.create_comment(
    p_member_id INTEGER,
    p_review_id INTEGER,
    p_comment_text TEXT,
    p_parent_comment_id INTEGER DEFAULT NULL
)
RETURNS INTEGER
LANGUAGE plpgsql
AS $$
DECLARE
    v_review_author_id INTEGER;
    v_parent_author_id INTEGER;
    v_comment_id INTEGER;
BEGIN
    IF p_comment_text IS NULL OR p_comment_text !~ '[^[:space:]]' THEN
        RAISE EXCEPTION 'Comment text is required.';
    END IF;

    SELECT r.member_id INTO v_review_author_id
    FROM public.review AS r
    WHERE r.id = p_review_id;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Review does not exist.';
    END IF;

    IF p_parent_comment_id IS NULL THEN
        IF p_member_id = v_review_author_id THEN
            RAISE EXCEPTION 'You can only reply to comments on your own review.';
        END IF;
    ELSE
        SELECT c.member_id INTO v_parent_author_id
        FROM public.comment AS c
        WHERE c.id = p_parent_comment_id
          AND c.review_id = p_review_id
          AND c.deleted_at IS NULL;

        IF NOT FOUND THEN
            RAISE EXCEPTION 'The parent comment must be active and belong to this review.';
        END IF;

        IF p_member_id = v_review_author_id
           AND v_parent_author_id = p_member_id THEN
            RAISE EXCEPTION 'On your own review, you can only reply to another member.';
        END IF;
    END IF;

    INSERT INTO public.comment (
        review_id, member_id, parent_comment_id, comment_text
    )
    VALUES (
        p_review_id, p_member_id, p_parent_comment_id, BTRIM(p_comment_text)
    )
    RETURNING id INTO v_comment_id;

    RETURN v_comment_id;
END;
$$;

CREATE OR REPLACE FUNCTION public.get_comments(p_review_id INTEGER)
RETURNS TABLE (
    id INTEGER,
    parent_comment_id INTEGER,
    member_id INTEGER,
    username TEXT,
    comment_text TEXT,
    created_at TIMESTAMPTZ,
    is_deleted BOOLEAN
)
LANGUAGE sql
AS $$
    SELECT
        c.id,
        c.parent_comment_id,
        CASE WHEN c.deleted_at IS NULL THEN c.member_id END,
        CASE WHEN c.deleted_at IS NULL THEN m.username::TEXT END,
        COALESCE(c.comment_text, '[Deleted comment]'),
        c.created_at,
        c.deleted_at IS NOT NULL
    FROM public.comment AS c
    JOIN public.member AS m ON m.id = c.member_id
    WHERE c.review_id = p_review_id
    ORDER BY c.created_at, c.id;
$$;

CREATE OR REPLACE FUNCTION public.delete_comment(
    p_member_id INTEGER,
    p_comment_id INTEGER
)
RETURNS INTEGER
LANGUAGE plpgsql
AS $$
BEGIN
    UPDATE public.comment
    SET comment_text = NULL,
        deleted_at = CURRENT_TIMESTAMP
    WHERE id = p_comment_id
      AND member_id = p_member_id
      AND deleted_at IS NULL;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'You can only delete your own active comments.';
    END IF;

    RETURN p_comment_id;
END;
$$;