let classData = [];

async function loadClassData() {
    try {
        if (window.fs && window.fs.readFile) {
            const fileContent = await window.fs.readFile('classes_mr.json', { encoding: 'utf8' });
            classData = JSON.parse(fileContent);
            return classData;
        }
        
        const response = await fetch('classes_mr.json');
        if (!response.ok) {
            throw new Error('Failed to load classes_mr.json');
        }
        classData = await response.json();
        return classData;
    } catch (error) {
        console.error('Error loading class data:', error);
        document.getElementById('errorMessage').innerHTML = 
            '<div class="error-message">Error loading class schedule. Please run this on a local web server.</div>';
        return [];
    }
}

function formatTime(timeString) {
    const date = new Date(timeString);
    return date.toLocaleTimeString('en-AU', { hour: '2-digit', minute: '2-digit', hour12: true });
}

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-AU', { 
        weekday: 'long', 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
    });
}

function getClassesForDate(dateStr) {
    const targetDateStr = dateStr.includes('T') ? dateStr.split('T')[0] : dateStr;
    
    const filtered = classData.filter(cls => {
        if (!cls.start) return false;
        const classDateStr = cls.start.split('T')[0];
        return classDateStr === targetDateStr;
    });
    
    filtered.sort((a, b) => {
        if (!a.start || !b.start) return 0;
        return a.start.localeCompare(b.start);
    });
    
    return filtered;
}

function displayClasses(dateStr) {
    const classes = getClassesForDate(dateStr);
    const classList = document.getElementById('classList');
    const dateDisplay = document.getElementById('dateDisplay');
    
    dateDisplay.textContent = formatDate(dateStr);
    
    if (classes.length === 0) {
        classList.innerHTML = '<div class="no-classes">No classes scheduled for this date</div>';
        return;
    }
    
    classList.innerHTML = classes.map(cls => `
        <div class="class-item">
            <div class="class-header">
                <div class="class-name">${cls.summary}</div>
                <div class="class-time">${formatTime(cls.start)} - ${formatTime(cls.end)}</div>
            </div>
            <div class="class-info">
                <span><span class="info-label">Teacher:</span> ${cls.description}</span>
                <span><span class="info-label">Room:</span> ${cls.location}</span>
            </div>
        </div>
    `).join('');
}

function loadToday() {
    const today = new Date().toLocaleString('en-AU', { timeZone: 'Australia/Brisbane' });
    const brisDate = new Date(today);
    const dateString = brisDate.getFullYear() + '-' + 
                      String(brisDate.getMonth() + 1).padStart(2, '0') + '-' + 
                      String(brisDate.getDate()).padStart(2, '0');
    document.getElementById('dateInput').value = dateString;
    displayClasses(dateString);
}

document.getElementById('dateInput').addEventListener('change', (e) => {
    displayClasses(e.target.value);
});

(async () => {
    await loadClassData();
    loadToady();
})();