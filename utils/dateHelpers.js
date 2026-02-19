/**
 * Returns today's date in YYYY-MM-DD format.
 */
export function getTodayDate() {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

/**
 * Returns today's weekday abbreviation, e.g. "Mon", "Tue", ..., "Sun"
 */
export function getTodayWeekday() {
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    return days[new Date().getDay()];
}

/**
 * Formats a time string (HH:MM) to 12-hour display format.
 * e.g. "14:30" → "2:30 PM"
 */
export function formatTime(timeStr) {
    if (!timeStr) return '';
    const [hourStr, minuteStr] = timeStr.split(':');
    const hour = parseInt(hourStr, 10);
    const minute = minuteStr || '00';
    const period = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour % 12 === 0 ? 12 : hour % 12;
    return `${displayHour}:${minute} ${period}`;
}

/**
 * Formats an optional time range for display.
 * Returns e.g. "9:00 AM – 10:30 AM" or "9:00 AM" or ""
 */
export function formatTimeRange(startTime, endTime) {
    if (startTime && endTime) {
        return `${formatTime(startTime)} – ${formatTime(endTime)}`;
    }
    if (startTime) return formatTime(startTime);
    if (endTime) return formatTime(endTime);
    return '';
}

/**
 * Converts a Date object from DateTimePicker to "HH:MM" string.
 */
export function dateToTimeString(date) {
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return `${hours}:${minutes}`;
}

/**
 * Formats a date string YYYY-MM-DD to readable form.
 */
export function formatDateDisplay(dateStr) {
    if (!dateStr) return '';
    const [year, month, day] = dateStr.split('-');
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return `${months[parseInt(month) - 1]} ${parseInt(day)}, ${year}`;
}
