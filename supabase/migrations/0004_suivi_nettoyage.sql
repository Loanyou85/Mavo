-- Retire les 3 visites de test envoyées à la main lors de la mise en place du compteur.
delete from public.page_views where session_id like 'testclaude%';
