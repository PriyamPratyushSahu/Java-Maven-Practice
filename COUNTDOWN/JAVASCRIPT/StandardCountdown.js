// ==========================================
// 1. TARGET DATE & TIME
// ==========================================
const targetDate = new Date(window.StandardCountdown || "2026-12-18T00:00:00");

// ==========================================
// 2. 3D FLIP CARD CONTROLLER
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
        }, 500);
    }
}

const digits = {
    monthsTens: new FlipDigit(document.getElementById("months-tens")),
    monthsOnes: new FlipDigit(document.getElementById("months-ones")),
    daysTens: new FlipDigit(document.getElementById("days-tens")),
    daysOnes: new FlipDigit(document.getElementById("days-ones")),
    hoursTens: new FlipDigit(document.getElementById("hours-tens")),
    hoursOnes: new FlipDigit(document.getElementById("hours-ones")),
    minutesTens: new FlipDigit(document.getElementById("minutes-tens")),
    minutesOnes: new FlipDigit(document.getElementById("minutes-ones")),
    secondsTens: new FlipDigit(document.getElementById("seconds-tens")),
    secondsOnes: new FlipDigit(document.getElementById("seconds-ones")),
};

const groups = {
    months: document.getElementById("group-months"),
    days: document.getElementById("group-days"),
    hours: document.getElementById("group-hours"),
    minutes: document.getElementById("group-minutes"),
    seconds: document.getElementById("group-seconds"),
};

const clockHousing = document.getElementById("flip-clock-housing");
const expiredBox = document.getElementById("expired-message");
const expiredDateText = document.getElementById("expired-date-text");

// ==========================================
// 3. COUNTDOWN CALCULATION LOGIC
// ==========================================
let isFirstRender = true;

function pad(num) {
    return String(num).padStart(2, "0");
}

function setGroupVisibility(groupEl, shouldShow) {
    groupEl.classList.toggle("hidden", !shouldShow);
}

function formatTargetDate(dateObj) {
    return dateObj.toLocaleString(undefined, {
        dateStyle: "full",
        timeStyle: "medium",
    });
}

function updateCountdown() {
    const now = new Date();

    if (now >= targetDate) {
        clockHousing.style.display = "none";
        expiredDateText.textContent = `Target Date: ${formatTargetDate(targetDate)}`;
        expiredBox.classList.add("visible");
        return;
    }

    clockHousing.style.display = "flex";
    expiredBox.classList.remove("visible");

    let months = (targetDate.getFullYear() - now.getFullYear()) * 12 + (targetDate.getMonth() - now.getMonth());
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

    // Hide leading zero fields progressively (MONTHS -> DAYS -> HOURS -> MINUTES)
    const showMonths = months > 0;
    const showDays = showMonths || days > 0;
    const showHours = showDays || hours > 0;
    const showMinutes = showHours || minutes > 0;
    const showSeconds = true;

    setGroupVisibility(groups.months, showMonths);
    setGroupVisibility(groups.days, showDays);
    setGroupVisibility(groups.hours, showHours);
    setGroupVisibility(groups.minutes, showMinutes);
    setGroupVisibility(groups.seconds, showSeconds);

    const mStr = pad(months);
    const dStr = pad(days);
    const hStr = pad(hours);
    const minStr = pad(minutes);
    const sStr = pad(seconds);

    if (isFirstRender) {
        digits.monthsTens.setInitial(mStr[0]);
        digits.monthsOnes.setInitial(mStr[1]);
        digits.daysTens.setInitial(dStr[0]);
        digits.daysOnes.setInitial(dStr[1]);
        digits.hoursTens.setInitial(hStr[0]);
        digits.hoursOnes.setInitial(hStr[1]);
        digits.minutesTens.setInitial(minStr[0]);
        digits.minutesOnes.setInitial(minStr[1]);
        digits.secondsTens.setInitial(sStr[0]);
        digits.secondsOnes.setInitial(sStr[1]);
        isFirstRender = false;
    } else {
        digits.monthsTens.flipTo(mStr[0]);
        digits.monthsOnes.flipTo(mStr[1]);
        digits.daysTens.flipTo(dStr[0]);
        digits.daysOnes.flipTo(dStr[1]);
        digits.hoursTens.flipTo(hStr[0]);
        digits.hoursOnes.flipTo(hStr[1]);
        digits.minutesTens.flipTo(minStr[0]);
        digits.minutesOnes.flipTo(minStr[1]);
        digits.secondsTens.flipTo(sStr[0]);
        digits.secondsOnes.flipTo(sStr[1]);
    }
}

updateCountdown();
setInterval(updateCountdown, 100);