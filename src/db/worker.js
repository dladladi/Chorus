import sqlite3InitModule from '@sqlite.org/sqlite-wasm';
import schemaSql from './schema.sql?raw';
import { expose } from "comlink";

const sqlite3 = await sqlite3InitModule();

console.log('Running SQLite3 version', sqlite3.version.libVersion);

const db = new sqlite3.oo1.OpfsDb('/chorus.sqlite3');

db.exec(schemaSql);
console.log("database initilized");

function closeDB(){
  db.close();
  console.log("db closed");
}

expose({closeDB})