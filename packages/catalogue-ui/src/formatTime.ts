/** 75 becomes "1:15", and 3675 becomes "1:01:15". */
export function formatTime(seconds: number) {
    const whole = Math.floor(seconds);
    const hours = Math.floor(whole / 3600);
    const minutes = Math.floor(whole / 60) % 60;
    const twoDigits = (value: number) => String(value).padStart(2, "0");

    return hours > 0
        ? `${hours}:${twoDigits(minutes)}:${twoDigits(whole % 60)}`
        : `${minutes}:${twoDigits(whole % 60)}`;
}
