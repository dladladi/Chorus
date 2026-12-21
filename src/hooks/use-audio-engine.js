import { useEffect, useRef, useState } from "react";
import { useGainNode } from "@/hooks/use-gain-node.js";
import { useAudioContext } from "@/hooks/use-audio-context.jsx";
import { parseBlob, selectCover } from 'music-metadata';
import { disconnectFrom } from "./use-audio-analyser";

const sourceNodeMap = new WeakMap();

export function useAudioEngine( setTrackData, volume, mute, player, audioFiles ){
        
    const { context, resume } = useAudioContext();
    const sourceRef = useRef(null);
    const [songInfo, setSongInfo] = useState(
        {
            title: "Unknown Title",
            artist: "Unknown Artist",
            album: "Unknown Album",
            coverUrl: null,
            duration: "Unknown duration",
            trackNumber: "Unknown track number",
            discNumber: "Unknown disc number",
            releaseYear: "Unknow release year",
            artists: "Unknown artists",
            fileName: "Unknown file name",
        }
    );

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
        if (!audioFiles) return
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
                for ( let i = 0; i < audioFiles.length; i++){
                    const file = await fetch(audioFiles[0]);
                    const blob = await file.blob();
                    const metadata = await parseBlob(blob);
                    if (cancelled) return;

                    const cover = selectCover(metadata.common.picture);
                    coverUrl = cover ? URL.createObjectURL(new Blob([cover.data], { type: cover.format })) : null;
                    setSongInfo({
                        title: metadata.common.title || "Unknown Title",
                        artist: metadata.common.artist || "Unknown Artist",
                        album: metadata.common.album || "Unknown Album",
                        duration: metadata.format.duration || "Unknown Duration",
                        trackNumber: metadata.common.trackNumber || "Unknown Track Number",
                        discNumber: metadata.common.discNumber || "Unknown Disc Number",
                        releaseYear: metadata.common.year || "Unknown Release Year",
                        artists: metadata.common.artists || "Unknown Artists",
                        fileName: metadata.common.fileName || "Unknown File Name",
                        coverUrl
                    });
                }             
            } catch(e) {
                    console.error("Error parsing metadata:", e.message);
                }
        })
        return () => {
            cancelled = true;
            if (coverUrl) { URL.revokeObjectURL(coverUrl) };
        }

    }, [currentSong]);

    return { handlePlay, songInfo }
}