import React, { memo, useEffect, useRef, useState } from 'react';
import moment from 'moment';
import 'moment-timezone';

{/* <DateClock timezone={"Asia/Kolkata"} image={IndiaFlag} />
<DateClock timezone={"Europe/London"} image={UKFlag} />
<DateClock timezone={"America/New_York"} image={USAFlag} /> */}

const DateClock = ({ timezone, image }) => {

    const [dateTime, setDateTime] = useState("");
    const dateTimeIntervalRef = useRef("");

    const getDateTime = () => {
        // let date = moment().format('ddd hh:mm:ss A');
        let date = moment().tz(timezone).format('hh:mm:ss A');
        setDateTime(date);
    };

    useEffect(() => {
        dateTimeIntervalRef.current = setInterval(getDateTime, 1000);
        return () => {
            clearInterval(dateTimeIntervalRef.current);
        };
    }, []);

    return (
        <div className="flag"><img src={image} alt='Img' />
            <span id="date_time">{dateTime}</span>
        </div>
    );
};

export default memo(DateClock);