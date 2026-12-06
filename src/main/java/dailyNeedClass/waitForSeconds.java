package dailyNeedClass;

import java.time.LocalDateTime;
import java.util.concurrent.TimeUnit;

class waitForSeconds {

    public static void waitTime(int seconds) {
        LocalDateTime startTime = LocalDateTime.now();
        System.out.println("Start Time: " + startTime);
        long targetTime = System.nanoTime() + TimeUnit.SECONDS.toNanos(seconds);
        int modSeconds = seconds % 5;
        System.out.println(modSeconds);
        while (System.nanoTime() < targetTime) {
            long newCurrentTime = System.nanoTime();
            newCurrentTime += TimeUnit.SECONDS.toNanos(5);
            if(newCurrentTime < targetTime)

                System.out.println("5 Seconds passed");
            else
                break;

            // Wait
            //while (System.nanoTime() < targetTime) {
        }
        System.out.println("End Time: " + LocalDateTime.now());
        // Continue execution here
    }

    public static void main(String[] args) {
        waitTime(15);
    }

}