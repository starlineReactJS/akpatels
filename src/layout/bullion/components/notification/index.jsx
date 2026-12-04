import React, { useEffect, useMemo, useState } from 'react';
import NotificationLogo from '../../../../assets/images/notification-icon.png';
import { useDispatch, useSelector } from 'react-redux';
import { setAlertDetails } from '../../../../store/slices/userSlice';
import './style.css';

const Notification = () => {
    const [modalClose, setModalClose] = useState(true);
    const notificationData = useSelector(state => state?.user.alertDetails) || {};  
    const dispatch = useDispatch();

    useEffect(() => {
        if (Object.keys(notificationData)?.length) {
            setModalClose(true);
        }
    }, [notificationData]);

    const handlePopup = () => {
        setModalClose(false);
        dispatch(setAlertDetails({}));
    };

    const renderpopUp = useMemo(() => {
        if (Object.keys(notificationData).length > 0 && modalClose) {
            return (
                <div className="popUp" data-bs-toggle="Popup" >
                    <div className='popup'>
                        <div className='container'>
                            <div className='popupCover'>
                                <img src={NotificationLogo} alt='notification-icon' />
                                <div className='popupContent'>
                                    <h4>{notificationData?.title}</h4>
                                    <p>{notificationData?.message}</p>
                                    <p>{notificationData?.description}</p>
                                    <div className="notification-okbtn">
                                        <span type="button" className="btn" data-bs-dismiss="Popup" aria-label="Close" onClick={handlePopup}>OK</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            );
        }
    }, [notificationData, modalClose]);

    return renderpopUp

}
export default Notification;