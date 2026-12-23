-- Facultatif. Activer Cron (pg_cron) dans Supabase avant ce script.
select cron.schedule('les-doubles-expiration','*/10 * * * *',
  $$delete from doubles_private.games where expires<=now();$$);
