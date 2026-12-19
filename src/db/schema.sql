PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS artists (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL
) STRICT; 

CREATE TABLE IF NOT EXISTS albums (
    id INTEGER PRIMARY KEY,
    title TEXT NOT NULL,
    release_date TEXT
) STRICT;

CREATE TABLE IF NOT EXISTS songs (
    id INTEGER PRIMARY KEY,
    title TEXT NOT NULL,
    album_id INTEGER, 
    duration REAL,
    track_number INTEGER,
    disc_number INTEGER,
    file_name TEXT NOT NULL,

    FOREIGN KEY (album_id) REFERENCES albums(id)
) STRICT; 

CREATE TABLE IF NOT EXISTS song_artists (
    song_id INTEGER NOT NULL,
    artist_id INTEGER NOT NULL,
    role TEXT DEFAULT 'primary',
    position INTEGER DEFAULT 0,

    PRIMARY KEY (song_id, artist_id),

    FOREIGN KEY (song_id) REFERENCES songs(id),
    FOREIGN KEY (artist_id) REFERENCES artists(id)
) STRICT;