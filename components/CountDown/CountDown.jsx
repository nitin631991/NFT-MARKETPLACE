import React, { useState, useEffect } from 'react';

const Countdown = ({
    initialDays = 0,
    initialHours = 0,
    initialMinutes = 0,
    initialSeconds = 0,
    initialPrice = 10, // Starting price
    priceDecreaseRate = 0.01, // Price decrease per second
    onPriceChange // Callback to handle the updated price
}) => {
    const [time, setTime] = useState({
        days: initialDays,
        hours: initialHours,
        minutes: initialMinutes,
        seconds: initialSeconds,
    });

    const [price, setPrice] = useState(initialPrice);

    useEffect(() => {
        const timer = setInterval(() => {
            const { days, hours, minutes, seconds } = time;

            if (seconds > 0) {
                setTime((prevTime) => ({ ...prevTime, seconds: prevTime.seconds - 1 }));
            } else if (minutes > 0) {
                setTime((prevTime) => ({
                    ...prevTime,
                    minutes: prevTime.minutes - 1,
                    seconds: 59,
                }));
            } else if (hours > 0) {
                setTime((prevTime) => ({
                    ...prevTime,
                    hours: prevTime.hours - 1,
                    minutes: 59,
                    seconds: 59,
                }));
            } else if (days > 0) {
                setTime((prevTime) => ({
                    ...prevTime,
                    days: prevTime.days - 1,
                    hours: 23,
                    minutes: 59,
                    seconds: 59,
                }));
            } else {
                clearInterval(timer); // Stop the timer when it reaches zero
            }

            // Decrease the price if it's greater than zero
            setPrice((prevPrice) => {
                const newPrice = prevPrice > 0 ? prevPrice - priceDecreaseRate : 0;
                if (onPriceChange) {
                    onPriceChange(newPrice); // Trigger callback with new price
                }
                return newPrice;
            });
        }, 1000);

        // Cleanup interval on component unmount
        return () => clearInterval(timer);
    }, [time, onPriceChange]);

    return (
        <div>
            <h1>
                {time.days}d : {time.hours}h : {time.minutes}m : {time.seconds}s
            </h1>
        </div>
    );
};

export default Countdown;
