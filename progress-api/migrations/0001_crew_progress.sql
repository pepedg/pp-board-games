CREATE TABLE crew_progress (
  player TEXT NOT NULL,
  mission INTEGER NOT NULL,
  tries INTEGER NOT NULL,
  done INTEGER NOT NULL,
  at INTEGER NOT NULL,
  PRIMARY KEY (player, mission)
) WITHOUT ROWID;
