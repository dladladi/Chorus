import sqlite3InitModule from '@sqlite.org/sqlite-wasm';
import schemaSql from './schema.sql?raw';
import { expose } from "comlink";

let db;
const databaseReady = (async () => {
  const sqlite3 = await sqlite3InitModule();
  console.log('Running SQLite3 version', sqlite3.version.libVersion);

  try{
    const poolUtil = await sqlite3.installOpfsSAHPoolVfs({preserveOnInitFailure: true,});
    db = new poolUtil.OpfsSAHPoolDb('/chorus.sqlite3');
    db.exec(schemaSql);
    console.log("database initilized");
  } catch (e) {
    if (e.name === 'NoModificationAllowedError' || e.message?.includes('Access Handle')) {
      console.warn('Database is already open in another tab.');
    } else {
      throw e;
    }
  }

}) ();


async function closeDB(){
  await databaseReady;
  if (db){
    db.close();
    console.log("db closed");
  }
}

async function insertDB(data){
  await databaseReady;
  if (db){

    db.transaction(() => {
      let albumID = db.selectValue(
        "SELECT id FROM albums WHERE title = ?",
        [data.album]
      );

      let artistID = db.selectValue(
        "SELECT id FROM artists WHERE name = ?",
        [data.artist]
      )

      if (!albumID) {
        const fetch = db.exec({
          sql: "INSERT INTO albums (title, release_year) VALUES (?, ?) RETURNING id",
          bind: [data.album, data.releaseYear],
          returnValue: "resultRows"
        });

        albumID = fetch[0][0];
      }
      db.exec({
        sql: "INSERT INTO songs (title, display_artist, path_to_file, album_id, duration, track_number, disc_number, cover_art_path ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
        bind: [data.title, data.artist, data.uniquePath, albumID, data.duration, data.trackNumber, data.discNumber, data.coverArtPath], 
      });

      if (!artistID) {
        db.exec({
          sql: "INSERT INTO artists (name) VALUES (?)",
          bind: [data.artist]
        });
      }

    })

  }
}

async function queryDB(sql, bind = []) {
  await databaseReady;
  if (!db) return [];
  return db.exec({
    sql,
    bind,
    returnValue: "resultRows",
    rowMode: "object"
  });
}

async function libraryExists(){
  await databaseReady;
  if (!db) return false;
  let libraryExists = db.selectValue(
    "SELECT * FROM albums"
  );

  if (libraryExists) {
    return true;
  } else return false;
}

async function selectDB(){
  await databaseReady;
  if (!db) return false;
  let library = db.selectObjects(
    "SELECT songs.* , albums.title AS album_name, albums.release_year FROM songs LEFT JOIN albums ON songs.album_id = albums.id"
  );
  return library;
}


expose({closeDB, insertDB, queryDB, libraryExists, selectDB})