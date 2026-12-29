CREATE OR REPLACE FUNCTION public.get_sale_order_summary(
    p_start_date DATE DEFAULT NULL,
    p_end_date DATE DEFAULT NULL,
    p_product_type TEXT DEFAULT NULL,
    p_gender TEXT DEFAULT NULL,
    p_sort_by TEXT DEFAULT 'units_sold'
)
RETURNS TABLE (
    product_id INTEGER,
    product_name TEXT,
    product_type TEXT,
    units_sold NUMERIC,
    order_count BIGINT,
    sales_value NUMERIC
)
LANGUAGE plpgsql
AS $$
BEGIN
    IF p_start_date > p_end_date THEN
        RAISE EXCEPTION 'Start date must be on or before end date.';
    END IF;

    IF p_sort_by IS NULL OR p_sort_by NOT IN (
        'units_sold', 'order_count', 'sales_value', 'product_name'
    ) THEN
        RAISE EXCEPTION 'Invalid sort option.';
    END IF;

    RETURN QUERY
    WITH sales AS (
        SELECT
            p.id AS product_id,
            p.name::TEXT AS product_name,
            p.product_type::TEXT AS product_type,
            SUM(i.quantity) AS units_sold,
            COUNT(DISTINCT o.id) AS order_count,
            SUM(i.quantity * p.unit_price) AS sales_value
        FROM public.sale_order AS o
        JOIN public.sale_order_item AS i ON i.sale_order_id = o.id
        JOIN public.product AS p ON p.id = i.product_id
        JOIN public.member AS m ON m.id = o.member_id
        WHERE o.status = 'COMPLETED'
          AND (p_start_date IS NULL OR o.order_datetime >= p_start_date)
          AND (p_end_date IS NULL OR o.order_datetime < p_end_date + 1)
          AND (p_product_type IS NULL OR p.product_type = p_product_type)
          AND (p_gender IS NULL OR m.gender::TEXT = p_gender)
        GROUP BY p.id, p.name, p.product_type
    )
    SELECT
        s.product_id, s.product_name, s.product_type,
        s.units_sold, s.order_count, s.sales_value
    FROM sales AS s
    ORDER BY
        CASE WHEN p_sort_by = 'units_sold' THEN s.units_sold END DESC,
        CASE WHEN p_sort_by = 'order_count' THEN s.order_count END DESC,
        CASE WHEN p_sort_by = 'sales_value' THEN s.sales_value END DESC,
        s.product_name,
        s.product_id;
END;
$$;
