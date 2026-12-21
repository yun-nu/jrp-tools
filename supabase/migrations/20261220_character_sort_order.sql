-- Custom character order, saved to the user's account.
-- Run in the Supabase SQL editor. Safe to run again.
--
-- sortOrder is NULL until the user reorders: the app shows those characters
-- first, newest first, then the ordered ones by sortOrder (see
-- orderCharacters in app/_utils/character-list.ts).

BEGIN;

ALTER TABLE public.characters
  ADD COLUMN IF NOT EXISTS "sortOrder" integer;

-- Dropped first: an earlier draft returned void, and CREATE OR REPLACE can't
-- change a return type
DROP FUNCTION IF EXISTS public.reorder_characters(integer[]);

-- Sets each character's sortOrder to its position in ids (1, 2, 3…).
-- Only touches the caller's own characters; returns how many it updated.
CREATE FUNCTION public.reorder_characters(ids integer[])
RETURNS integer
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = ''
AS $function$
DECLARE
  updated integer;
BEGIN
  IF ids IS NULL THEN
    RETURN 0;
  END IF;

  IF EXISTS (
    SELECT 1
    FROM pg_catalog.unnest(ids) AS supplied(id)
    WHERE supplied.id IS NULL
  ) THEN
    RAISE EXCEPTION 'ids must not contain NULL values';
  END IF;

  IF pg_catalog.cardinality(ids) <> (
    SELECT pg_catalog.count(DISTINCT supplied.id)
    FROM pg_catalog.unnest(ids) AS supplied(id)
  ) THEN
    RAISE EXCEPTION 'ids must not contain duplicate values';
  END IF;

  UPDATE public.characters AS c
  SET "sortOrder" = supplied.position::integer
  FROM pg_catalog.unnest(ids) WITH ORDINALITY AS supplied(id, position)
  WHERE c.id = supplied.id
    AND c."userId" = auth.uid();

  GET DIAGNOSTICS updated = ROW_COUNT;
  RETURN updated;
END;
$function$;

-- Granted again after the DROP, which removed the old permissions
REVOKE EXECUTE ON FUNCTION public.reorder_characters(integer[])
  FROM PUBLIC, anon;

GRANT EXECUTE ON FUNCTION public.reorder_characters(integer[])
  TO authenticated;

COMMIT;
