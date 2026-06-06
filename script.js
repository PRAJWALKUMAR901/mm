document.addEventListener('DOMContentLoaded', () => {
    const loading = document.getElementById('loading');
    const dashboard = document.getElementById('dashboard');
    let spendingChartInstance = null;

    fetchData();

    // Poll for updates every 10 seconds (optional, but good for real-time automation)
    setInterval(fetchData, 10000);

    function fetchData() {
        fetch('/api/expenses')
            .then(response => response.json())
            .then(data => {
                if (data && data.length > 0) {
                    processData(data);
                } else {
                    loading.innerHTML = "<p style='font-size: 1.25rem; font-weight: 600; color: #94a3b8;'>No expenses found yet. Send your first expense via the API!</p>";
                }
            })
            .catch(error => {
                console.error('Error fetching data:', error);
                loading.innerHTML = "<p style='font-size: 1.25rem; font-weight: 600; color: #ef4444;'>Error loading data. Is the backend running?</p>";
            });
    }

    function processData(data) {
        const dates = [];
        const amounts = [];
        const descriptions = [];
        const weekdays = [];
        const weekdayCounts = {};

        const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

        data.forEach(row => {
            const dateStr = row.date;
            const amount = parseFloat(row.amount);
            const desc = row.description;

            if (!dateStr || isNaN(amount)) return;

            dates.push(dateStr);
            amounts.push(amount);
            descriptions.push(desc || 'Unknown');

            const dateObj = new Date(dateStr);
            if (!isNaN(dateObj.getTime())) {
                const dayName = days[dateObj.getDay()];
                weekdays.push(dayName);
                weekdayCounts[dayName] = (weekdayCounts[dayName] || 0) + 1;
            }
        });

        if (amounts.length === 0) return;

        // Calculate Stats
        let topDay = "N/A";
        let maxCount = 0;
        for (const [day, count] of Object.entries(weekdayCounts)) {
            if (count > maxCount) {
                maxCount = count;
                topDay = day;
            }
        }

        let maxSpend = amounts[0];
        let maxIndex = 0;
        let minSpend = amounts[0];
        let minIndex = 0;

        for (let i = 1; i < amounts.length; i++) {
            if (amounts[i] > maxSpend) {
                maxSpend = amounts[i];
                maxIndex = i;
            }
            if (amounts[i] < minSpend) {
                minSpend = amounts[i];
                minIndex = i;
            }
        }

        // Render Data
        document.getElementById('top-day-val').innerText = topDay;
        document.getElementById('top-day-sub').innerText = `${maxCount} transactions`;

        document.getElementById('high-spend-val').innerText = `₹${maxSpend.toFixed(2)}`;
        document.getElementById('high-spend-desc').innerText = `on ${dates[maxIndex]} (${descriptions[maxIndex]})`;

        document.getElementById('low-spend-val').innerText = `₹${minSpend.toFixed(2)}`;
        document.getElementById('low-spend-desc').innerText = `on ${dates[minIndex]} (${descriptions[minIndex]})`;

        const insightsList = document.getElementById('insights-list');
        insightsList.innerHTML = `
            <div class="insight-item">
                <div class="insight-icon">📅</div>
                <div class="insight-text">
                    <span class="insight-title">Highest Activity Day</span>
                    <span class="insight-desc">You make the most transactions on <strong>${topDay}</strong>.</span>
                </div>
            </div>
            <div class="insight-item">
                <div class="insight-icon">🔥</div>
                <div class="insight-text">
                    <span class="insight-title">Peak Expense</span>
                    <span class="insight-desc">Your highest single expense was <strong>₹${maxSpend.toFixed(2)}</strong> for <strong>${descriptions[maxIndex]}</strong>.</span>
                </div>
            </div>
            <div class="insight-item">
                <div class="insight-icon">✨</div>
                <div class="insight-text">
                    <span class="insight-title">Minimum Spend</span>
                    <span class="insight-desc">Your lowest expense was <strong>₹${minSpend.toFixed(2)}</strong> for <strong>${descriptions[minIndex]}</strong>.</span>
                </div>
            </div>
        `;

        // Render Chart
        renderChart(dates, amounts);

        // Show Dashboard
        loading.classList.add('hidden');
        dashboard.classList.remove('hidden');
    }

    function renderChart(dates, amounts) {
        const ctx = document.getElementById('spendingChart').getContext('2d');
        
        if (spendingChartInstance) {
            spendingChartInstance.destroy();
        }

        const chartDates = dates.length > 50 ? dates.slice(-50) : dates;
        const chartAmounts = amounts.length > 50 ? amounts.slice(-50) : amounts;

        spendingChartInstance = new Chart(ctx, {
            type: 'line',
            data: {
                labels: chartDates,
                datasets: [{
                    label: 'Amount Spent (₹)',
                    data: chartAmounts,
                    borderColor: '#3b82f6',
                    backgroundColor: 'rgba(59, 130, 246, 0.1)',
                    borderWidth: 2,
                    fill: true,
                    tension: 0.4,
                    pointRadius: 3,
                    pointBackgroundColor: '#3b82f6'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                animation: { duration: 0 }, // Disable animation on update to avoid flashing when polling
                plugins: {
                    legend: {
                        labels: { color: '#f8fafc' }
                    }
                },
                scales: {
                    y: {
                        grid: { color: 'rgba(255, 255, 255, 0.1)' },
                        ticks: { color: '#94a3b8' },
                        beginAtZero: true
                    },
                    x: {
                        grid: { color: 'rgba(255, 255, 255, 0.1)' },
                        ticks: { 
                            color: '#94a3b8',
                            maxRotation: 45,
                            minRotation: 45
                        }
                    }
                }
            }
        });
    }
});
