-- Dritte Lektionsspur "daily" (Tageslektionen): eine kurze Lektion je Tag aus dem, was in den
-- Claude-Sitzungen gelernt wurde (Nummer D + Datum, z. B. D20261203). Erklaerung:
-- docs/lernen/23-tageslektionen-und-textbloecke.md
--
-- Reihenfolge beim Ausliefern: erst diese Migration in die Cloud, dann das App-Update.

alter table public.lessons drop constraint lessons_track_check;
alter table public.lessons add constraint lessons_track_check
  check (track in ('process', 'technical', 'daily'));

comment on column public.lessons.code is
  'Nummer: P001 (Prozess), T001 (Technik) oder D20261203 (Tageslektion, D + Datum).';
comment on column public.lessons.track is
  'Spur: process (Lehrplan Prozess), technical (Lehrplan Technik), daily (Tageslektion).';
