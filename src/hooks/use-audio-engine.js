import { useEffect, useRef, useState } from "react";
import { useGainNode } from "@/hooks/use-gain-node.js";
import { useAudioContext } from "@/hooks/use-audio-context.jsx";
import { parseBlob, selectCover } from 'music-metadata';

const sourceNodeMap = new WeakMap();

export function useAudioEngine( setTrackData, volume, mute, player, currentSong ){
        
    const { context, resume } = useAudioContext();
    const sourceRef = useRef(null);
    const [songInfo, setSongInfo] = useState(
        {
            title: "Unknown Title",
            artist: "Unknown Artist",
            album: "Unknown Album",
            coverURL: null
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
        (async () => {
            const file = await fetch(currentSong);
            const blob = await file.blob();
            

            try{
                const metadata = await parseBlob(blob);
                const cover = selectCover(metadata.common.picture);
                const coverUrl = cover ? URL.createObjectURL(new Blob([cover.data], { type: cover.format })) : null;
                setSongInfo({
                    title: metadata.common.title || "Unknown Title",
                    artist: metadata.common.artist || "Unknown Artist",
                    album: metadata.common.album || "Unknown Album",
                    coverUrl
                });
            } catch (e) {
                console.error("Error parsing metadata:", e.message);
            }
        })(); 
    }, []);

    return { handlePlay, songInfo }
}