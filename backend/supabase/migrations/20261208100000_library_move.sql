-- Library building block 2 (docs/Karteikarten-Wissen.md section 4a): sort the existing decks into the
-- fixed levels department > shelf > book > chapter > section.
--
-- Per organization:
-- - fixed departments Sprachen, Beruf und IT, Naturwissenschaften, Sonstiges
-- - area "Deutsch" -> shelf in Sprachen; its children -> books ("Vokabeln" = old Anki deck -> "Anki-Altbestand");
--   notes/cards directly on "Deutsch" -> new book "Allgemein"
-- - area "SAP TM" -> book in new shelf "SAP" (Beruf und IT); area "Tageslektionen" -> chapter of SAP TM
-- - any other top-level area -> book in shelf "Allgemein" of Sonstiges
-- - below that each level gets the next tier (book -> chapter -> section)
-- - every lesson gets its own section deck below its current deck; notes and cards of the lesson that lie
--   on that deck move along (cards of daily lessons in other decks stay where they are)
-- - books with cards lie on the desk
-- Then: at most one lesson per section (unique index) and decks.subject (20261204090000) is dropped.
--
-- updated_at is raised on every touched row so the devices take the new state ("newer wins").
-- Rollout order: sync all devices, then this migration, then the app update right away (local migration 7
-- pulls decks, lessons, notes and cards again). The old app can no longer send decks (column subject).

do $$
declare
  org record;
  item record;
  stamp timestamptz := clock_timestamp();
  dep_lang uuid;
  dep_it uuid;
  dep_misc uuid;
  german uuid;
  sap_tm uuid;
  daily uuid;
  shelf uuid;
  book uuid;
  section uuid;
  next_position integer;
begin
  for org in select distinct organization_id as id from public.decks loop
    dep_misc := null;
    shelf := null;

    insert into public.decks (organization_id, name, tier, position, created_at, updated_at)
      values (org.id, 'Sprachen', 'department', 0, stamp, stamp) returning id into dep_lang;
    insert into public.decks (organization_id, name, tier, position, created_at, updated_at)
      values (org.id, 'Beruf und IT', 'department', 1, stamp, stamp) returning id into dep_it;
    insert into public.decks (organization_id, name, tier, position, created_at, updated_at)
      values (org.id, 'Naturwissenschaften', 'department', 2, stamp, stamp);
    insert into public.decks (organization_id, name, tier, position, created_at, updated_at)
      values (org.id, 'Sonstiges', 'department', 3, stamp, stamp) returning id into dep_misc;

    -- Deutsch -> shelf
    select id into german from public.decks
     where organization_id = org.id and parent_id is null and tier is null and deleted_at is null
       and name = 'Deutsch'
     order by created_at limit 1;
    if german is not null then
      update public.decks
         set parent_id = dep_lang, tier = 'shelf', position = 0,
             updated_at = greatest(stamp, updated_at + interval '1 millisecond')
       where id = german;
      update public.decks
         set name = 'Anki-Altbestand', updated_at = greatest(stamp, updated_at + interval '1 millisecond')
       where parent_id = german and name = 'Vokabeln' and deleted_at is null;

      if exists (select 1 from public.notes where deck_id = german)
         or exists (select 1 from public.cards where deck_id = german) then
        select coalesce(max(position) + 1, 0) into next_position from public.decks where parent_id = german;
        insert into public.decks (organization_id, parent_id, name, kind, lang, config_id, tier, position,
                                  created_at, updated_at)
          select organization_id, id, 'Allgemein', kind, lang, config_id, 'book', next_position, stamp, stamp
            from public.decks where id = german
          returning id into book;
        update public.notes set deck_id = book, updated_at = greatest(stamp, updated_at + interval '1 millisecond')
         where deck_id = german;
        update public.cards set deck_id = book, updated_at = greatest(stamp, updated_at + interval '1 millisecond')
         where deck_id = german;
      end if;
    end if;

    -- SAP TM -> book in shelf SAP; Tageslektionen -> chapter of SAP TM
    select id into sap_tm from public.decks
     where organization_id = org.id and parent_id is null and tier is null and deleted_at is null
       and name = 'SAP TM'
     order by created_at limit 1;
    if sap_tm is not null then
      insert into public.decks (organization_id, parent_id, name, tier, position, created_at, updated_at)
        values (org.id, dep_it, 'SAP', 'shelf', 0, stamp, stamp) returning id into shelf;
      update public.decks
         set parent_id = shelf, tier = 'book', position = 0,
             updated_at = greatest(stamp, updated_at + interval '1 millisecond')
       where id = sap_tm;

      select id into daily from public.decks
       where organization_id = org.id and parent_id is null and tier is null and deleted_at is null
         and name = 'Tageslektionen'
       order by created_at limit 1;
      if daily is not null then
        select coalesce(max(position) + 1, 0) into next_position from public.decks where parent_id = sap_tm;
        update public.decks
           set parent_id = sap_tm, tier = 'chapter', position = next_position,
               updated_at = greatest(stamp, updated_at + interval '1 millisecond')
         where id = daily;
      end if;
    end if;

    -- any other top-level area -> book in shelf "Allgemein" of Sonstiges
    shelf := null;
    next_position := 0;
    for item in
      select id from public.decks
       where organization_id = org.id and parent_id is null and tier is null and deleted_at is null
       order by position, name
    loop
      if shelf is null then
        insert into public.decks (organization_id, parent_id, name, tier, position, created_at, updated_at)
          values (org.id, dep_misc, 'Allgemein', 'shelf', 0, stamp, stamp) returning id into shelf;
      end if;
      update public.decks
         set parent_id = shelf, tier = 'book', position = next_position,
             updated_at = greatest(stamp, updated_at + interval '1 millisecond')
       where id = item.id;
      next_position := next_position + 1;
    end loop;

    -- below a sorted deck each level gets the next tier; deeper than section stays section
    loop
      update public.decks c
         set tier = case p.tier
                      when 'department' then 'shelf'
                      when 'shelf' then 'book'
                      when 'book' then 'chapter'
                      else 'section'
                    end,
             updated_at = greatest(stamp, c.updated_at + interval '1 millisecond')
        from public.decks p
       where c.parent_id = p.id and c.organization_id = org.id and c.tier is null and p.tier is not null;
      exit when not found;
    end loop;

    -- one section deck per lesson
    for item in
      select l.id, l.deck_id, l.code, l.title from public.lessons l
       where l.organization_id = org.id and l.deleted_at is null
       order by l.deck_id, l.level, l.position, l.code
    loop
      select coalesce(max(position) + 1, 0) into next_position from public.decks where parent_id = item.deck_id;
      insert into public.decks (organization_id, parent_id, name, kind, lang, config_id, tier, position,
                                created_at, updated_at)
        select organization_id, id, rtrim(left(item.code || ' ' || item.title, 100)), kind, lang, config_id,
               'section', next_position, stamp, stamp
          from public.decks where id = item.deck_id
        returning id into section;
      update public.lessons set deck_id = section, updated_at = greatest(stamp, updated_at + interval '1 millisecond')
       where id = item.id;
      update public.cards set deck_id = section, updated_at = greatest(stamp, updated_at + interval '1 millisecond')
       where deck_id = item.deck_id
         and note_id in (select id from public.notes where lesson_id = item.id);
      update public.notes set deck_id = section, updated_at = greatest(stamp, updated_at + interval '1 millisecond')
       where lesson_id = item.id and deck_id = item.deck_id;
    end loop;

    -- books with cards lie on the desk
    for item in
      select id from public.decks where organization_id = org.id and tier = 'book' and deleted_at is null
    loop
      if exists (
        with recursive sub (id) as (
          select item.id
          union all
          select d.id from public.decks d join sub on d.parent_id = sub.id where d.deleted_at is null
        )
        select 1 from public.cards c join sub on c.deck_id = sub.id where c.deleted_at is null
      ) then
        update public.decks set on_desk = true, updated_at = greatest(stamp, updated_at + interval '1 millisecond')
         where id = item.id;
      end if;
    end loop;
  end loop;
end;
$$;

-- at most one (not deleted) lesson per section deck
create unique index lessons_deck_unique_idx on public.lessons (organization_id, deck_id) where deleted_at is null;

-- subject is replaced by the shelf/book levels
alter table public.decks drop column subject;
