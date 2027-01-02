PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS artists (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL UNIQUE
) STRICT; 

CREATE TABLE IF NOT EXISTS albums (
    id INTEGER PRIMARY KEY,
    title TEXT NOT NULL,
    release_year INTEGER
) STRICT;

CREATE TABLE IF NOT EXISTS songs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    display_artist TEXT NOT NULL,
    path_to_file TEXT NOT NULL UNIQUE,
    album_id INTEGER, 
    duration REAL,
    track_number INTEGER,
    disc_number INTEGER,
    cover_art_path TEXT,

    FOREIGN KEY (album_id) REFERENCES albums(id)
) STRICT; 

CREATE TABLE IF NOT EXISTS song_artists (
    song_id INTEGER NOT NULL,
    artist_id INTEGER NOT NULL,
    position INTEGER DEFAULT 0,

    PRIMARY KEY (song_id, artist_id),

    FOREIGN KEY (song_id) REFERENCES songs(id),
    FOREIGN KEY (artist_id) REFERENCES artists(id)
) STRICT;