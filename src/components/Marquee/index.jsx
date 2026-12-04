import './style.css';
const Marquee = ({ text }) => {
    return text && (
        <div className="mrq-cover">
            <marquee >
                {text}
            </marquee>
        </div>
    )
}

export default Marquee