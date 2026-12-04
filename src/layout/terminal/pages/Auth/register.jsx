import { useState, useImperativeHandle, forwardRef } from 'react'
import ResponsiveModal from '../../../../components/ResponsiveModal';
import { API_ENDPOINT, PROJECT_NAME, TERMINAL_FEATURE } from '../../../../Config';
import { Input, Button, message, Form } from 'antd';
import { useMediaQuery } from 'react-responsive';
import { UserOutlined, MailOutlined } from '@ant-design/icons';
import { CommonButton, maskMobile, OTPInput } from '../../../../components/ReUseComponent';
import { post } from '../../../../services/api';
import CommonSteps from '../../../../components/Steps';
import { responsiveDevice, THEME_COLOR, THEME_TEXT } from '../../Global';
import { toast } from 'react-toastify';

const Register = forwardRef((props, ref) => {

    const intialLoad = { register: false, registerVerify: false }
    const { HAS_REGISTER_WITH_OTP } = TERMINAL_FEATURE;
    const { REGISTER } = API_ENDPOINT;
    const initalRegister = { user: PROJECT_NAME, name: "", mobile: "", firmName: "", email: "", city: "", gst: "", otp: "" }
    const [registerForm] = Form.useForm();
    const [registerStep, setRegisterStep] = useState(1);
    const [registerObj, setRegisterObj] = useState({ ...initalRegister });
    const [isLoading, setIsLoading] = useState({ ...intialLoad });
    const smDevice = useMediaQuery({ maxWidth: 575 })
    const {mdDevice} = responsiveDevice()
    const [errors, setErrors] = useState({});

    const toggleLoader = (key, action) => setIsLoading((prev) => ({ ...prev, [key]: action }))


    const handleRegisterModalCancel = () => {
        props.handleRegisterModalClose()
    };

    const validateOtp = () => {
        let newErrors = {};

        if (!registerObj.otp.trim()) newErrors.otp = "Please enter otp";
        else if (registerObj.otp.length < 4) newErrors.otp = "Please enter valid otp";
        setErrors(newErrors)
        return Object.keys(newErrors).length > 0
    }

    const handleRegister = async (value) => {
        toggleLoader("register", true)
        try {
            const PAYLOAD = { ...value, user: PROJECT_NAME }
            const { code, message:msg } = await post(API_ENDPOINT.REGISTER, PAYLOAD);
            if (Number(code) === 200) {
                if (HAS_REGISTER_WITH_OTP) {
                    setRegisterStep(2)
                } else {
                    handleRegisterModalCancel()
                }
                toast.success(msg);
                setRegisterObj({ ...PAYLOAD })
            } else {
                toast.error(msg)
            }
        } catch (error) {
            console.log('error', error)
        } finally {
            toggleLoader("register", false)
        }
    };

    const handleFailed = ({ errorFields }) => {
    if (!errorFields.length) return;

    const firstErrorField = errorFields[0].name;

    registerForm.scrollToField(firstErrorField, {
        behavior: "smooth",
        block: "center",
    });
    
 
    setTimeout(() => {
        const instance = registerForm.getFieldInstance(firstErrorField);
        instance?.focus?.();
    }, 150);
};

    const handleRegisterOtpVerify = async (e) => {
        e.preventDefault()
        if (validateOtp()) return null
        toggleLoader("registerVerify", true)
        try {
            const PAYLOAD = {
                user: PROJECT_NAME,
                mobile: registerObj.mobile,
                otp: registerObj.otp
            }
            const { code, message: msg } = await post(REGISTER, PAYLOAD)
            if (Number(code) === 200) {
                toast.success(msg)
                registerForm.resetFields()
                setRegisterObj({ ...initalRegister })
                setRegisterStep(1)
            } else {
                toast.error(msg)
            }
        } catch (error) {
            console.log('error', error)
        } finally {
            toggleLoader("registerVerify", false)
        }
    }

    const renderRegister = () => {
        // ==================== STEP 1: Registration Form ====================
        if (registerStep === 1) {
            return (
                <>
                    <Form
                        form={registerForm}
                        name="register"
                        onFinishFailed={handleFailed}
                        onFinish={handleRegister}
                        layout="vertical"
                        scrollToFirstError
                        validateTrigger={['onSubmit', 'onChange', 'onBlur']}  
                        style={{position: "relative"}}
                    >
                        <div className="row g-3">
                            <div className="col-md-6">
                                <Form.Item
                                    label="Name"
                                    name="name"
                                    rules={[{ required: true, whitespace: true, message: 'Please enter your name!' }]}
                                    style={{ marginBottom: "6px" }}
                                >
                                    <Input
                                        prefix={<UserOutlined />}
                                        placeholder=""
                                        size="large"
                                        type="text"
                                    />
                                </Form.Item>
                            </div>

                            <div className="col-md-6">
                                <Form.Item
                                    label="Firm Name"
                                    name="firmName"
                                    rules={[{ required: true, whitespace: true, message: 'Please enter your firm name!' }]}
                                    style={{ marginBottom: "6px" }}
                                >
                                    <Input
                                        placeholder=""
                                        size="large"
                                        type="text"
                                    />
                                </Form.Item>
                            </div>

                            <div className="col-md-6">
                                <Form.Item
                                    label="Email Address"
                                    name="email"
                                    rules={[
                                        { required: true, message: 'Please enter your email!' },
                                        { type: 'email', message: 'Please enter a valid email!' }
                                    ]}
                                    style={{ marginBottom: "6px" }}
                                >
                                    <Input
                                        prefix={<MailOutlined />}
                                        placeholder=""
                                        size="large"
                                        type="email"
                                    />
                                </Form.Item>
                            </div>

                            <div className="col-md-6">
                                <Form.Item
                                    label="Phone Number"
                                    name="mobile"
                                    rules={[
                                        { required: true, message: 'Please enter your phone number!' },
                                        { pattern: /^[6-9]\d{9}$/, message: 'Please enter valid 10-digit phone number!' }
                                    ]}
                                    style={{ marginBottom: "6px" }}
                                >
                                    <Input
                                        prefix="🇮🇳 +91"
                                        placeholder=""
                                        size="large"
                                        maxLength={10}
                                        type="tel"
                                        onKeyPress={(e) => {
                                            if (!/[0-9]/.test(e.key)) {
                                                e.preventDefault();
                                            }
                                        }}
                                    />
                                </Form.Item>
                            </div>

                            <div className="col-md-6">
                                <Form.Item
                                    label="City"
                                    name="city"
                                    rules={[{ required: true, whitespace: true, message: 'Please enter your city!' }]}
                                    style={{ marginBottom: "6px" }}
                                >
                                    <Input
                                        placeholder=""
                                        size="large"
                                        type="text"
                                    />
                                </Form.Item>
                            </div>

                            <div className="col-md-6" style={{paddingBottom: mdDevice && "65px"}}>
                                <Form.Item
                                    label="GST Number"
                                    name="gst"
                                    rules={[
                                        { required: true, whitespace: true,message: 'Please enter your GST number!' },
                                        //  {
                                        //     len: 15,
                                        //     transform: (value) => value?.trim(),
                                        //     message: 'GST number must be 15 characters!',
                                        // },
                                        // {
                                        //     pattern: /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/,
                                        //     message: 'Please enter valid GST number!',
                                        // },
                                       
                                    ]}
                                    style={{ marginBottom: "6px" }}
                                >
                                    <Input
                                        placeholder=""
                                        size="large"
                                        maxLength={15}
                                          onChange={(e) => {
                                            registerForm.setFieldsValue({
                                                gst: e.target.value.toUpperCase()
                                            });
                                        }}
                                        type="text"
                                    />
                                </Form.Item>
                            </div>
                        </div>

                        <div className="col-md-12" style={{
                        borderRadius: "4px",
                        position: mdDevice && "fixed",
                        bottom: mdDevice && "0",
                        left: mdDevice && "50%",
                        transform: mdDevice && "translateX(-50%)",
                        width: mdDevice && "95.5%",
                        background: mdDevice&&  "#fff"
                        }}>
                        <Form.Item >
                            
                            <Button type="primary" htmlType='submit' size="large" block loading={isLoading.register} style={{borderRadius: "4px"}}
                            className="mt-3 ">{HAS_REGISTER_WITH_OTP ? "Send OTP" : "Create Account"}</Button>
                        </Form.Item>
                        </div>
                    </Form>
                    <div className="register-link">
                        <span
                            className="register-text"
                            onClick={props.handleRegisterModalClose}
                        >
                            Back to Login
                        </span>
                        </div>
                </>
            )
        }
        // ==================== STEP 2: OTP Verification ====================
        if (HAS_REGISTER_WITH_OTP && registerStep === 2) {
            return (
                <form onSubmit={handleRegisterOtpVerify} >
                    {maskMobile(registerObj?.mobile ?? "")}
                    <div className="form-group">
                        <OTPInput errorClass="d-block" onChangeOTP={(value) => { setRegisterObj((prev) => ({ ...prev, "otp": value })), setErrors((prev) => ({ ...prev, otp: "" })) }} error={errors.otp} otpGap="24" inputMode="numeric" size={18} />
                    </div>

                    <Button  htmlType='submit' style={{background: THEME_COLOR, color: THEME_TEXT, border: "none", borderRadius: "4px"}} size="large" block className="mt-4" loading={isLoading.registerVerify} 
                            >Verify OTP</Button>
                    <div className="text-center">
                        <Button
                            type="default"
                            block
                            onClick={() => setRegisterStep(1)}
                            style={{ marginTop: '20px', height: "38px", marginBottom: smDevice && "20px" }}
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
        <>
             {/* <ResponsiveModal
            //    title={false}
            //    title={registerStep === 1 ? "Create Your Account" : "OTP Verification"}
                open={isRegisterModalOpen}
                onCancel={handleRegisterModalCancel}
                zIndex={1070}
                footer={null}
                width={registerStep === 1 ? 720 : 500}
                centered
                mask={{ closable: false }}
                destroyOnHidden={true}
                drawerHeight={smDevice && registerStep === 1 ? "630px" : "350px"}
                loading={isLoading.register || isLoading.registerVerify}
            > */}
               {HAS_REGISTER_WITH_OTP && <>
                    {!smDevice && <div className={"mt-3"} />}
                    <CommonSteps
                        current={registerStep - 1}
                        style={{ marginBottom: !smDevice && '30px' }}
                        size="small"
                        items={["Sign Up", "OTP Verification"]} />
                </>}
                {renderRegister()}

            {/* </ResponsiveModal> */}
        </>
    )
})

export default Register
