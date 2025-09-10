// src/scripts/calendar-init.js
import { Calendar } from '@fullcalendar/core';
import dayGridPlugin from '@fullcalendar/daygrid';

function initializeCalendar() {
    const calendarEl = document.getElementById('calendar');
    // We now look for a div with the ID 'calendar-data-container'
    const dataContainer = document.getElementById('calendar-data-container'); 

    if (calendarEl && dataContainer) {
        // We read the data from the 'data-events' attribute.
        const rawData = dataContainer.dataset.events;

        try {
            const events = JSON.parse(rawData);
            const calendar = new Calendar(calendarEl, {
                plugins: [dayGridPlugin],
                initialView: 'dayGridMonth',
                headerToolbar: {
                    left: 'prev,next today',
                    center: 'title',
                    right: '' 
                },
                events: events,
            });
            calendar.render();
        } catch (error) {
            console.error("Failed to parse calendar event JSON from data attribute!", error);
            console.error("The problematic data string was:", rawData);
        }
    }
}

document.addEventListener('DOMContentLoaded', initializeCalendar);