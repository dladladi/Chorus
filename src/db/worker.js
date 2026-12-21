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
    db.exec({
      sql: "INSERT INTO songs (title, album_id, duration, track_number, disc_number) VALUES (?, ?, ?, ?, ?)",
      bind: [],
    })
  }
}

expose({closeDB})