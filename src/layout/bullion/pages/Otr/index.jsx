import { useRef, useState } from "react";
import { CommonForm } from "../../../../components/CommonForm";
import { CommonButton, isValidMobile, maskMobile, OTPInput } from "../../../../components/ReUseComponent";
import { post } from "../../../../services/api";
import { API_ENDPOINT, FEATURES, localStorageKey, PROJECT_NAME } from "../../../../Config";
import { toast } from "react-toastify";
import { LeftOutlined } from "@ant-design/icons";
import { Button } from "antd";
import logo from "../../../../assets/images/logo.png"

const Otr = () => {
  const initialForm = { name: "", firmName: "", mobile: "", city: "", otp: "" }
  const [formData, setFormData] = useState({ ...initialForm });
  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const otpFormRef = useRef(null)
  const { OTR_SUBMIT, OTR_OTP_SUBMIT } = API_ENDPOINT
  const { HAS_OTR_WITH_OTP, HAS_OTR_SKIP } = FEATURES

  const back = () => setStep(0)

  const handleSkip = () => {
    localStorage.setItem(localStorageKey.OTR, "true")
    window.location.reload()
  }

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData(prev => ({ ...prev, [name]: value }));
    setErrors(prev => ({ ...prev, [name]: "" }));
  };

  const handleChangeOTP = (value) => {
    setFormData((prev) => ({ ...prev, otp: value }))
    setErrors((prev) => ({ ...prev, otp: "" }))
  }

  const validate = () => {
    let newErrors = {};

    if (!formData.name.trim()) newErrors.name = "Please enter name";
    if (!formData.firmName.trim()) newErrors.firmName = "Please enter firm name";
    if (!formData.mobile.trim()) newErrors.mobile = "Please enter mobile number";
    else if (!isValidMobile(formData.mobile)) newErrors.mobile = "Enter valid 10 digit mobile number";
    if (!formData.city.trim()) newErrors.city = "Please enter city";

    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) {
      const firstErrorField = Object.keys(newErrors)[0];

      setTimeout(() => {
        const inputElement = otpFormRef.current?.querySelector(`[name="${firstErrorField}"]`);

        if (inputElement) {
          inputElement.focus();
          inputElement.scrollIntoView({
            behavior: "smooth",
            block: "center",
          });
        }
      }, 100);

      return true;
    }

    return false;
  };

  const validateOtp = () => {
    let newErrors = {};

    if (!formData.otp.trim()) newErrors.otp = "Please enter otp";
    else if (formData.otp.length < 4) newErrors.otp = "Please enter valid otp";
    setErrors(newErrors)
    return Object.keys(newErrors).length > 0
  }

  const otrDone = (msg = "Registration Successful ✅") => {
    localStorage.setItem(localStorageKey.OTR, "true")
    toast.success(msg);
    setTimeout(() => {
      window.location.href = "/"
    }, 700);
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (validate()) return null

    setIsLoading(true)
    try {
      const PAYLOAD = {
        "user": PROJECT_NAME,
        "name": formData?.name.trim(),
        "firmname": formData?.firmName.trim(),
        "mobile": formData?.mobile,
        "city": formData?.city.trim(),
      };
      const res = await post(OTR_SUBMIT, PAYLOAD)
      const msg = res?.message
      if (res && Number(res.code) === 200) {
        if (HAS_OTR_WITH_OTP) {
          setStep(1)
          toast.success(msg);
        } else {
          otrDone(msg)
        }
      } else {
        toast.error(msg)
      }
    } catch (error) {
      console.log('error an ', OTR_SUBMIT, error)
    } finally {
      setIsLoading(false)
    }

  };

  const handleOTPSubmit = async (e) => {
    e.preventDefault();
    if (validateOtp()) return null
    setIsLoading(true)
    try {
      const PAYLOAD = {
        "user": PROJECT_NAME,
        "mobile": formData?.mobile,
        "otp": formData?.otp.trim(),
      };
      const res = await post(OTR_OTP_SUBMIT, PAYLOAD)
      if (res && Number(res.code) === 200) {
        setStep(1)
        otrDone(res.message)
        setFormData({ ...initialForm })
      } else {
        toast.error(res.message)
      }
    } catch (error) {
      console.log('error an ', OTR_OTP_SUBMIT, error)
    } finally {
      setIsLoading(false)
    }

  };

  const title = step === 0 ? "One Time Registration" : "OTP Verification"

  const renderFrom = () => {
    if (step === 0) {
      return (<form onSubmit={handleSubmit} ref={otpFormRef}>
        
        <div className="row">
          <div className="col-md-6">
            <div className="form-group">
              <CommonForm.Text type="text" name="name" className="form-control" value={formData.name} onChange={handleChange} label="Name" error={errors.name} />
            </div>
          </div>
          <div className="col-md-6">
            <div className="form-group">
              <CommonForm.Text type="text" name="firmName" className="form-control" value={formData.firmName} onChange={handleChange} label="Firm Name" error={errors.firmName} />
            </div>
          </div>
          <div className="col-md-6">
            <div className="form-group">
              <CommonForm.Text type="text" name="mobile" inputMode="numeric" maxLength={10} className="form-control" value={formData.mobile} onChange={handleChange} label="Mobile" error={errors.mobile} />
            </div>
          </div>
          <div className="col-md-6">
            <div className="form-group">
              <CommonForm.Text type="text" name="city" className="form-control" value={formData.city} onChange={handleChange} label="City" error={errors.city} />
            </div>
          </div>
        </div>
        <CommonButton value={"SUBMIT"} type="submit" className="submit-btn" loading={isLoading} />
        {HAS_OTR_SKIP &&
          <div className="text-center">
            <button className="back-btn" type="button" onClick={handleSkip}>Skip</button>
          </div>}

      </form>)
    }
    if (step === 1 && HAS_OTR_WITH_OTP) {
      return (
        <form onSubmit={handleOTPSubmit} ref={otpFormRef}>
          {maskMobile(formData.mobile)}
          <div className="form-group">
            <OTPInput errorClass="d-block" otpGap="24" onChangeOTP={handleChangeOTP} inputMode="numeric" size={18} error={errors.otp} />
          </div>
          <CommonButton value={"VERIFY OTP"} type="submit" className="submit-btn mt-2" loading={isLoading} />
          <div className="text-center">
            {/* <button className="back-btn" type="button" onClick={back}><LeftOutlined /></button> */}
            <Button
              type="default"
              block
              onClick={back}
              style={{ marginTop: '10px' }}
            >
              ← Back to Details
            </Button>
          </div>
        </form>
      )
    }
    return null
  }

  return (
    <div className="otr-container">
      <div className={`otr-box ${step === 1 ? "otr-otp-box" : ""} `}>
        <div className="login-header text-center mb-2">
          <img src={logo} alt="logo" width={100} />
        </div>
        <h2>{title}</h2>
        {renderFrom()}
      </div>
    </div>
  );
};

export default Otr;
