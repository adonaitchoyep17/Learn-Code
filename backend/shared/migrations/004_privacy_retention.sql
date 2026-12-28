-- Confidentialité : index pour purger les journaux de connexion selon la durée de rétention.

ALTER TABLE login_events
  ADD KEY idx_login_events_created (created_at);
