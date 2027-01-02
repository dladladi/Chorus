import { useEffect, useRef, useState } from "react";
import { useGainNode } from "@/hooks/use-gain-node.js";
import { useAudioContext } from "@/hooks/use-audio-context.jsx";
import { parseBlob } from 'music-metadata';
import { check } from '@/hooks/checker.js';
import { useAudioEngineContext } from "@/components/ui/audio-engine-provider";

const sourceNodeMap = new WeakMap();

export function useAudioEngine( setTrackData, volume, mute, player, audioFiles, database, setLibUpdate) {
        
    const { context, resume } = useAudioContext();
    const sourceRef = useRef(null);

    useEffect(() => {
        if (!context || !player.element) return;

        let source = sourceNodeMap.get(player.element);
        if (!source) {
            source = context.createMediaElementSource(player.element);
            sourceNodeMap.set(player.element, source);
        }

        sourceRef.current = source;
    }, [context, player.element]);

    const gain = useGainNode({
        input: sourceRef.current,
        gain: mute ? 0 : volume
    });

    async function handlePlay(){
            await resume();
            if (!sourceRef.current) return;
            setTrackData(gain);
        if (player.playing) {
            player.pause();
        } else {
            await player.play();
        }
    }

    useEffect(() => {
        if (!audioFiles?.length) return
        let coverUrl = null;
        let cancelled = false;

        /*(async () => {
            try{
                const file = await fetch(currentSong);
                const blob = await file.blob();
                const metadata = await parseBlob(blob);
                if (cancelled) return;

                const cover = selectCover(metadata.common.picture);
                coverUrl = cover ? URL.createObjectURL(new Blob([cover.data], { type: cover.format })) : null;


                setSongInfo({
                    title: metadata.common.title || "Unknown Title",
                    artist: metadata.common.artist || "Unknown Artist",
                    album: metadata.common.album || "Unknown Album",
                    coverUrl
                });
            } catch (e) {
                console.error("Error parsing metadata:", e.message);
            }
        })();*/
        (async () => {
            try{
                const root = await navigator.storage.getDirectory();
                const library = await root.getDirectoryHandle("library", { create: true });
                for ( let i = 0; i < audioFiles.length; i++){
                    const metadata = await parseBlob(audioFiles[i]);
                    const cover = metadata.common.picture?.[0] ?? null;

                    let coverArtPath = null;

                    if (cover) {
                        const imageExtensions = {
                            "image/jpeg": "jpg",
                            "image/png": "png",
                            "image/webp": "webp",
                            "image/gif": "gif",
                        };

                        const mimeType = cover.format.toLowerCase().split(";")[0];
                        const imageExtension = imageExtensions[mimeType];

                        if (imageExtension) {
                            const coverFileName = `${crypto.randomUUID()}.${imageExtension}`;

                            const coverHandle = await library.getFileHandle(
                                coverFileName,
                                { create: true }
                            );

                            const coverWritable = await coverHandle.createWritable();

                            await coverWritable.write(
                                new Blob([cover.data], { type: mimeType })
                            );

                            await coverWritable.close();

                            coverArtPath = `library/${coverFileName}`;
                        }
                    }
                    if (cancelled) return;




                    const extension = audioFiles[i].name.split(".").pop();
                    const uniqueFileName = `${crypto.randomUUID()}.${extension}`;

                    const fileHandle = await library.getFileHandle(uniqueFileName, { create: true });
                    const writable  = await fileHandle.createWritable();
                    await audioFiles[i].stream().pipeTo(writable);

                    const uniquePath = `library/${uniqueFileName}`;
                    const songInfo = {
                        title: metadata.common.title || "Unknown Title",
                        artist: metadata.common.artist || "Unknown Artist",
                        album: metadata.common.album || "Unknown Album",
                        duration: metadata.format.duration ?? null,
                        trackNumber: metadata.common.trackNumber ?? metadata.common.track?.no ?? null,
                        discNumber: metadata.common.discNumber ?? metadata.common.disk?.no ?? null,
                        releaseYear: metadata.common.year ?? null,
                        uniquePath,
                        coverArtPath
                    };
                    const validate = check(songInfo);
                    if (validate.valid){
                        await database.insertDB(songInfo);
                        console.log("SUCCESS");
                    } else {
                        console.log(validate.errors);
                    }
                }
                const songs = await database.queryDB("SELECT * FROM songs");
                const albums = await database.queryDB("SELECT * FROM albums");
                const artists = await database.queryDB("SELECT * FROM artists");

                console.table(songs);
                console.table(albums);
                console.table(artists); 
                setLibUpdate(true);
            } catch(e) {
                    console.error("Error parsing metadata:", e.message);
                }
        })();
        return () => {
            cancelled = true;
            if (coverUrl) { URL.revokeObjectURL(coverUrl) };
        }

    }, [audioFiles]);

    return { handlePlay }
}