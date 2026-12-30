export function check(songInfo){
    const errors = [];

    //Title
    if (songInfo.title === "Unknown Title" || typeof songInfo.title !== "string" || !songInfo.title.trim() ){
        errors.push("Invalid or missing song title");
    }

    //Artist
    if (songInfo.artist === "Unknown Artist" || typeof songInfo.artist !== "string" || !songInfo.artist.trim() ){
        errors.push("Invalid or missing artist name");
    }

    //path
    if (
        typeof songInfo.uniquePath !== "string" || !songInfo.uniquePath.trim()
    ) {
        errors.push("Invalid or missing file path");
    }

    //duration
    if (
        songInfo.duration != null && (!Number.isFinite(songInfo.duration) || songInfo.duration < 0)
    ) {
        errors.push("Invalid duration");
    }


    //trackNumber
    if (
        songInfo.trackNumber != null && (!Number.isInteger(songInfo.trackNumber) || songInfo.trackNumber < 1)
    ) {
        errors.push("Invalid track number");
    }

    //discNumber
    if (
        songInfo.discNumber != null && (!Number.isInteger(songInfo.discNumber) || songInfo.discNumber < 1)
    ) {
        errors.push("Invalid disc number");
    }

    if (errors.length > 0) {
        return {
            valid: false,
            errors
        };
    }

    return {
        valid: true,
        errors: []
    };
}