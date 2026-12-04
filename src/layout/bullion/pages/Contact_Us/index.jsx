import { memo, useRef, useState } from 'react'
import { useSelector } from 'react-redux'
import { Link } from 'react-router-dom'
import { CommonButton, isValidEmail, isValidMobile, PageTitle } from '../../../../components/ReUseComponent'
import { CommonForm } from '../../../../components/CommonForm'
import { API_ENDPOINT, PROJECT_NAME } from '../../../../Config'
import { post } from '../../../../services/api'
import { toast } from 'react-toastify'

const initalForm = { name: "", email: "", number: "", sub: "", message: "" }

const Contact_Us = () => {
  const { contactDetails: cDetails } = useSelector(state => state?.user)
  const [form, setForm] = useState({ ...initalForm });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const formRef = useRef({})
  const { POST_FEEDBACK } = API_ENDPOINT

  const getData = (type, contactType = null) => {
    const key = Object.keys(cDetails)
    let data = []
    for (let i = 0; i < key?.length; i++) {
      const keyItem = key[i]
      const value = cDetails[keyItem]
      if (keyItem.includes(type) && value) {
        data.push({ value: value, link: contactType })
      }
    }
    return data ?? []
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
    setErrors((prev) => ({ ...prev, [name]: "" }))
  }

  const validateForm = () => {
    let tempErrors = {};

    if (!form.name.trim()) tempErrors.name = "Please enter your name";

    if (!form.email) tempErrors.email = "Please enter your Email";
    else if (!isValidEmail(form.email)) tempErrors.email = "Enter valid email address";

    if (!form.number) tempErrors.number = "Please enter your mobile number";
    else if (!isValidMobile(form.number)) tempErrors.number = "Enter valid 10 digit mobile number";


    if (!form.message.trim()) tempErrors.message = "Message is required";


    setErrors(tempErrors);
    if (Object.keys(tempErrors).length > 0) {
      const firstErrorField = Object.keys(tempErrors)[0];

      setTimeout(() => {
        const inputElement = formRef.current.querySelector(`[name="${firstErrorField}"]`);

        if (inputElement) {
          inputElement.focus();
          inputElement.scrollIntoView({ behavior: "smooth", block: "center" });
        }
      }, 100);

      return true;
    }

    return false;


  };

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (validateForm()) return null
    setLoading(true)
    try {
      const PAYLOAD = {
        user: PROJECT_NAME,
        name: form.name.trim(),
        email: form.email,
        mobile: form.number,
        subject: form.sub.trim(),
        message: form.message.trim()
      }
      const res = await post(POST_FEEDBACK, PAYLOAD)
      if (res && Number(res.code) === 200) {
        toast.success("Thank you for your feedback")
        setForm(initalForm)
        setErrors({})
      } else {
        toast.error(res.message)
      }
    } catch (error) {
      console.log('error an ', POST_FEEDBACK, error)
    } finally {
      setLoading(false)
    }
  }
  return (
    <>
      <div className="main-cover contact">
        <div className="container">
          <PageTitle title="CONTACT US" />

          <div className="feedback-main-wrapper">
            <div className="row">
              <div className="col-md-4">
                <div className="contact-details-cover">
                  <Card icon="map" name="ADDRESS" data={getData("address")} />
                  <Card icon="telephone-outbound" name="NUMBER" data={getData("number", "tel:")} />
                  <Card icon="envelope" name="E-MAIL" data={getData("email", "mailto:")} />
                </div>
              </div>
              <div className="col-md-8">
                <div className="feedback-form-cover">
                  <div className="title">
                    <h2>FEEDBACK FORM</h2>
                  </div>
                  <div className="feedback-form">
                    <form ref={formRef} onSubmit={handleSubmit}>
                      <div className="row">
                        <div className="col-md-6">
                          <CommonForm.Text
                            type="text"
                            className="form-control"
                            placeholder="Please enter your Name"
                            required={true}
                            value={form.name}
                            error={errors.name}
                            name={"name"}
                            onChange={handleChange}
                            label="Name"
                            inputMode="alphabet"

                          />
                        </div>
                        <div className="col-md-6">
                          <CommonForm.Text
                            type="email"
                            className="form-control"
                            placeholder="Please enter your Email"
                            required={true}
                            value={form.email}
                            error={errors.email}
                            name={"email"}
                            onChange={handleChange}
                            label="Email"
                          />
                        </div>
                        <div className="col-md-6">
                          <CommonForm.Text
                            type="text"
                            wrapperClass="mt-2"
                            className="form-control"
                            placeholder="Please enter your Phone"
                            required={true}
                            value={form.number}
                            error={errors.number}
                            name={"number"}
                            onChange={handleChange}
                            label="Phone"
                            inputMode="numeric"
                            maxLength={10}
                          />
                        </div>
                        <div className="col-md-6">
                          <CommonForm.Text
                            type="text"
                            wrapperClass="mt-2"
                            className="form-control"
                            placeholder="Please enter your Subject"
                            value={form.sub}
                            error={errors.sub}
                            name={"sub"}
                            onChange={handleChange}
                            label="Subject"
                          />
                        </div>
                        <div className="col-md-12">
                          <CommonForm.TextAria
                            wrapperClass="mt-2"
                            className="form-control mt-1"
                            placeholder="Please enter your Message"
                            value={form.message}
                            error={errors.message}
                            name={"message"}
                            onChange={handleChange}
                            label="Message"
                            rows="4"
                            required={true}
                          />
                        </div>
                      </div>
                      <div className="form-group text-center">
                        <CommonButton type="submit" value="Submit" className="common-btn mt-4" loading={loading} loadIconColor="#000" />
                      </div>
                    </form>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

    </>
  )
}

export default memo(Contact_Us)

const Card = ({ icon, name, data = [] }) => {
  return data?.length > 0 && (<p className="mb-3" key={name}>
    <i className={`bi bi-${icon}`} aria-hidden="true" />
    {/* <strong>{name}</strong> */}
    {data.map((item, ind) => {
      if (item.link) {
        return <a key={ind} href={`${item.link}+${item.value}`} rel="noopener noreferrer" style={{ color: "#11304c", textDecoration: "underline" }}>
          {item.value}
        </a>
      }
      return <span key={ind}>{item.value}</span>
    })}
  </p>)
}