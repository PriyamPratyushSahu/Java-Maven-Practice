// ==========================================
// 1. 3D FLIP CARD CONTROLLER
// ==========================================
class FlipDigit {
    constructor(element) {
        this.el = element;
        this.currentVal = "0";
        this.el.innerHTML = `
            <div class="card-half top-static"><span>0</span></div>
            <div class="card-half bottom-static"><span>0</span></div>
            <div class="card-half top-flap"><span>0</span></div>
            <div class="card-half bottom-flap"><span>0</span></div>
        `;

        this.topStatic = this.el.querySelector(".top-static span");
        this.bottomStatic = this.el.querySelector(".bottom-static span");
        this.topFlap = this.el.querySelector(".top-flap span");
        this.bottomFlap = this.el.querySelector(".bottom-flap span");
    }

    setInitial(val) {
        this.currentVal = val;
        this.topStatic.textContent = val;
        this.bottomStatic.textContent = val;
        this.topFlap.textContent = val;
        this.bottomFlap.textContent = val;
    }

    flipTo(newVal) {
        if (newVal === this.currentVal) return;

        const oldVal = this.currentVal;
        this.currentVal = newVal;

        this.topStatic.textContent = newVal;
        this.bottomStatic.textContent = oldVal;
        this.topFlap.textContent = oldVal;
        this.bottomFlap.textContent = newVal;

        this.el.classList.remove("flipping");
        void this.el.offsetWidth;
        this.el.classList.add("flipping");

        clearTimeout(this.timer);
        this.timer = setTimeout(() => {
            this.bottomStatic.textContent = newVal;
            this.topFlap.textContent = newVal;
            this.el.classList.remove("flipping");
        }, 390);
    }
}

// ==========================================
// 2. BUILD TIMER ROWS DYNAMICALLY
// ==========================================
const timersConfig = Array.isArray(window.TIMERS_CONFIG) ? window.TIMERS_CONFIG : [];
const timersListEl = document.getElementById("timers-list");
const unitNames = ["months", "days", "hours", "minutes", "seconds"];

function formatDateReadable(dateObj) {
    return dateObj.toLocaleString(undefined, {
        dateStyle: "medium",
        timeStyle: "short"
    });
}

function pad(num) {
    return String(num).padStart(2, "0");
}

const timerInstances = timersConfig.map((item) => {
    const targetDate = new Date(item.date);
    const wrapper = document.createElement("div");
    wrapper.className = "timer-row-wrapper";

    const unitsHTML = unitNames
        .map(
            (unit) => `
            <div class="unit-group" data-unit="${unit}">
                <div class="digits-pair">
                    <div class="flip-card" data-digit="${unit}-tens"></div>
                    <div class="flip-card" data-digit="${unit}-ones"></div>
                </div>
                <div class="unit-label">${unit.toUpperCase()}</div>
            </div>
        `
        )
        .join("");

    wrapper.innerHTML = `
        <div class="timer-row">
            <div class="row-info">
                <div class="row-message">${item.message}</div>
                <div class="row-subdate">${formatDateReadable(targetDate)}</div>
            </div>
            <div class="flip-clock-group">${unitsHTML}</div>
            <div class="expired-badge">
                <div class="expired-title">THIS DATE HAS PASSED</div>
            </div>
        </div>
        <div class="total-days-box" data-total-days>0</div>
    `;

    timersListEl.appendChild(wrapper);

    const groups = {};
    const digits = {};

    unitNames.forEach((unit) => {
        groups[unit] = wrapper.querySelector(`[data-unit="${unit}"]`);
        digits[`${unit}Tens`] = new FlipDigit(wrapper.querySelector(`[data-digit="${unit}-tens"]`));
        digits[`${unit}Ones`] = new FlipDigit(wrapper.querySelector(`[data-digit="${unit}-ones"]`));
    });

    return {
        targetDate,
        clockGroup: wrapper.querySelector(".flip-clock-group"),
        expiredBadge: wrapper.querySelector(".expired-badge"),
        totalDaysBox: wrapper.querySelector("[data-total-days]"),
        groups,
        digits,
        isFirstRender: true
    };
});

// ==========================================
// 3. UPDATE LOOP FOR ALL TIMERS
// ==========================================
function updateAllTimers() {
    const now = new Date();

    timerInstances.forEach((timer) => {
        const { targetDate, clockGroup, expiredBadge, totalDaysBox, groups, digits } = timer;

        if (now >= targetDate) {
            clockGroup.style.display = "none";
            expiredBadge.classList.add("visible");
            totalDaysBox.textContent = "0";
            return;
        }

        clockGroup.style.display = "flex";
        expiredBadge.classList.remove("visible");

        // Total days remaining for the external right-side box
        const totalDaysRemaining = Math.floor((targetDate - now) / (1000 * 60 * 60 * 24));
        totalDaysBox.textContent = String(totalDaysRemaining);

        let months =
            (targetDate.getFullYear() - now.getFullYear()) * 12 +
            (targetDate.getMonth() - now.getMonth());

        let tempDate = new Date(now.getTime());
        tempDate.setMonth(tempDate.getMonth() + months);

        if (tempDate > targetDate) {
            months--;
            tempDate = new Date(now.getTime());
            tempDate.setMonth(tempDate.getMonth() + months);
        }

        let diffMs = targetDate - tempDate;

        const days = Math.floor(diffMs / (1000 * 60 * 60 * 24));
        diffMs -= days * (1000 * 60 * 60 * 24);

        const hours = Math.floor(diffMs / (1000 * 60 * 60));
        diffMs -= hours * (1000 * 60 * 60);

        const minutes = Math.floor(diffMs / (1000 * 60));
        diffMs -= minutes * (1000 * 60);

        const seconds = Math.floor(diffMs / 1000);

        // Hide leading zero segments progressively
        const showMonths = months > 0;
        const showDays = showMonths || days > 0;
        const showHours = showDays || hours > 0;
        const showMinutes = showHours || minutes > 0;

        groups.months.classList.toggle("hidden", !showMonths);
        groups.days.classList.toggle("hidden", !showDays);
        groups.hours.classList.toggle("hidden", !showHours);
        groups.minutes.classList.toggle("hidden", !showMinutes);
        groups.seconds.classList.remove("hidden");

        const values = {
            months: pad(months),
            days: pad(days),
            hours: pad(hours),
            minutes: pad(minutes),
            seconds: pad(seconds)
        };

        unitNames.forEach((unit) => {
            const str = values[unit];
            if (timer.isFirstRender) {
                digits[`${unit}Tens`].setInitial(str[0]);
                digits[`${unit}Ones`].setInitial(str[1]);
            } else {
                digits[`${unit}Tens`].flipTo(str[0]);
                digits[`${unit}Ones`].flipTo(str[1]);
            }
        });

        timer.isFirstRender = false;
    });
}

updateAllTimers();
setInterval(updateAllTimers, 100);