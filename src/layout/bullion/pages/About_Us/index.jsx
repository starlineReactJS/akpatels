import aboutImg from '../../../../assets/images/about-us.png'

const About_Us = () => {

  return (
    <>
      <div className="page-wrapper">
        <div className="main-cover">
          <div className="about-wrapper"><img src={aboutImg} alt='about-us' /></div>
        </div>
      </div>
    </>
  )
}

export default About_Us