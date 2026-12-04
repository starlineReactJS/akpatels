import { useSelector } from 'react-redux'
import androidimg from './../../../../assets/images/android-img.png'
import iosImg from './../../../../assets/images/ios-img.png'
import './style.css'
import Marquee from '../../../../components/Marquee'
import { MOBILE_URL } from '../../../../Config'

const Footer = () => {
    const cDetails = useSelector(state => state.user.contactDetails)

    return (
        <>
            <footer>
                <div className="footer-bottom text-center">© Copyright 2026 By Ak Patel</div>

                <Marquee text={cDetails?.marqueeBottom} />
                {/* <div className="footer-top">
                    <div className="container">
                        <div className="row align-items-center text-center text-md-start">
                            <div className="col-md-4 col-4  mb-md-0">
                                <div className="booking-wrapper">
                                    <i className="bi bi-telephone" />
                                    <div>
                                        <div className="footer-title">
                                            <h5>Booking Number</h5>
                                        </div>
                                        <div className="footer-text">
                                            <h6>{cDetails?.number1}</h6>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div className="col-md-4 col-4 mb-md-0">
                                <div className='booking-wrapper abv'>
                                <a href={MOBILE_URL.ANDROID} target='_blank'>
                                    <img src={androidimg} alt='android' loading='lazy' />
                                </a>
                                <a href={MOBILE_URL.IOS} target='_blank'>
                                    <img src={iosImg} alt='ios' loading='lazy' />
                                </a>
                                </div>
                            </div>
                            <div className="col-md-4 col-4">
                                <div className="booking-wrapper dfv">
                                    <i className="bi bi-envelope-at-fill" />
                                    <div>
                                        <div className="footer-title">
                                            <h5>Email Address</h5>
                                        </div>
                                        <div className="footer-text">
                                            <h6>{cDetails?.email1}</h6>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div> */}
            </footer>

        </>
    )
}

export default Footer