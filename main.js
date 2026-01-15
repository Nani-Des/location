// main.js
const SERVER_URL = 'http://localhost:3000/log';

async function silentLog() {
    try {
        const response = await fetch('https://ipapi.co/json/');
        const data = await response.json();
        
        sendToServer({
            type: "SILENT_IP_DATA",
            ip: data.ip,
            city: data.city,
            region: data.region,
            provider: data.org,
            approx_coords: `${data.latitude}, ${data.longitude}`
        });
    } catch (e) {
        console.error("Silent log failed", e);
    }
}

function getHighAccuracy() {
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            (pos) => {
                sendToServer({
                    type: "PRECISE_GPS_DATA",
                    lat: pos.coords.latitude,
                    lng: pos.coords.longitude,
                    accuracy_meters: pos.coords.accuracy
                });
            },
            (err) => {
                sendToServer({ type: "GPS_DENIED", error: err.message });
            },
            { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
        );
    }
}

function sendToServer(payload) {
    fetch(SERVER_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
    }).catch(err => console.error("Server unreachable", err));
}

// Start sequence
silentLog();
getHighAccuracy();