import sqlite3InitModule from '@sqlite.org/sqlite-wasm';
import schemaSql from './schema.sql?raw';
import { expose } from "comlink";

const sqlite3 = await sqlite3InitModule();
console.log('Running SQLite3 version', sqlite3.version.libVersion);
let db;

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


function closeDB(){
  if (db){
    db.close();
    console.log("db closed");
  }
}

function insertDB(data){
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
        sql: "INSERT INTO songs (title, display_artist, path_to_file, album_id, duration, track_number, disc_number ) VALUES (?, ?, ?, ?, ?, ?, ?)",
        bind: [data.title, data.artist, data.uniquePath, albumID, data.duration, data.trackNumber, data.discNumber], 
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

function queryDB(sql, bind = []) {
  if (!db) return [];
  return db.exec({
    sql,
    bind,
    returnValue: "resultRows",
    rowMode: "object"
  });
}

expose({closeDB, insertDB, queryDB})