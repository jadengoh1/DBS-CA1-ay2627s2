CREATE TABLE public.review (
    id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    member_id INTEGER NOT NULL REFERENCES public.member(id),
    product_id INTEGER NOT NULL REFERENCES public.product(id),
    rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
    review_text TEXT NOT NULL CHECK (review_text ~ '[^[:space:]]'),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT review_member_product_unique UNIQUE (member_id, product_id)
);

CREATE OR REPLACE FUNCTION public.create_review(
    p_member_id INTEGER,
    p_product_id INTEGER,
    p_rating INTEGER,
    p_review_text TEXT
)
RETURNS INTEGER
LANGUAGE plpgsql
AS $$
DECLARE
    v_review_id INTEGER;
BEGIN
    IF p_rating IS NULL OR p_rating NOT BETWEEN 1 AND 5 THEN
        RAISE EXCEPTION 'Rating must be between 1 and 5.';
    END IF;

    IF p_review_text IS NULL OR p_review_text !~ '[^[:space:]]' THEN
        RAISE EXCEPTION 'Review text is required.';
    END IF;

    IF NOT EXISTS (
        SELECT 1
        FROM public.sale_order AS orders
        JOIN public.sale_order_item AS items
            ON items.sale_order_id = orders.id
        WHERE orders.member_id = p_member_id
          AND items.product_id = p_product_id
          AND orders.status = 'COMPLETED'
    ) THEN
        RAISE EXCEPTION 'You can only review a product from a completed order.';
    END IF;

    INSERT INTO public.review (member_id, product_id, rating, review_text)
    VALUES (p_member_id, p_product_id, p_rating, BTRIM(p_review_text))
    ON CONFLICT ON CONSTRAINT review_member_product_unique DO NOTHING
    RETURNING id INTO v_review_id;

    IF v_review_id IS NULL THEN
        RAISE EXCEPTION 'You already have a review for this product.';
    END IF;

    RETURN v_review_id;
END;
$$;