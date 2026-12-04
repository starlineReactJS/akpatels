import { useImperativeHandle, forwardRef, useState } from 'react';
import { Input, Button, message, Form } from 'antd';
import { LockOutlined, EyeInvisibleOutlined, EyeTwoTone } from '@ant-design/icons';
import { CommonButton, maskMobile, OTPInput } from '../../../../components/ReUseComponent';
import { API_ENDPOINT, PROJECT_NAME } from '../../../../Config';
import { post } from '../../../../services/api';
import ResponsiveModal from '../../../../components/ResponsiveModal';
import { useMediaQuery } from 'react-responsive';
import CommonSteps from '../../../../components/Steps';
import { toast } from 'react-toastify';

const ForgotPass = forwardRef((props, ref) => {

    const intialLoad = { forgotMobileVerify: false, forgotOtpVerify: false, createPassword: false }
    const { FORGOT_MOBILE_VERIFY, FORGOT_OTP_VERIFY, FORGOT_GENERATE_PASSWORD } = API_ENDPOINT;
    const initialForgot = { mobile: "", otp: "", newPass: "", confirmPass: "" }

    const [isForgotPassModal, setIsForgotPassModal] = useState(false);
    const [forgotPassStep, setForgotPassStep] = useState(1);
    const [forgotObj, setForgotObj] = useState({ ...initialForgot });
    const [errors, setErrors] = useState({});
    const [isLoading, setIsLoading] = useState({ ...intialLoad });
    const smDevice = useMediaQuery({ maxWidth: 575 })
    const [forgotFrom] = Form.useForm();
    const toggleLoader = (key, action) => setIsLoading((prev) => ({ ...prev, [key]: action }))




    const validateOtp = () => {
        let newErrors = {};

        if (!forgotObj.otp.trim()) newErrors.otp = "Please enter otp";
        else if (forgotObj.otp.length < 4) newErrors.otp = "Please enter valid otp";
        setErrors(newErrors)
        return Object.keys(newErrors).length > 0
    }

    const handleForgotModalCancel = () => {
        setIsForgotPassModal(false);
        forgotFrom.resetFields();
    };
    const handleForgotModalOpen = () => {
        setIsForgotPassModal(true);
        setForgotPassStep(1)
        setErrors({})
    };
    useImperativeHandle(ref, () => ({
        handleForgotModalOpen
    }));
    const handleForgotMobileVerify = async (value) => {
        toggleLoader("forgotMobileVerify", true)
        try {
            const PAYLOAD = { "user": PROJECT_NAME, "mobile": value.mobile }
            const { code, message: msg } = await post(FORGOT_MOBILE_VERIFY, PAYLOAD)
            if (Number(code) === 200) {
                toast.success(msg)
                setForgotPassStep(2)
                setForgotObj((prev) => ({ ...prev, mobile: value.mobile }))
            } else {
                toast.error(msg)
            }
        } catch (error) {
            console.log('error', error)
        } finally {
            toggleLoader("forgotMobileVerify", false)
        }
    }

    const handleForgotOTPVerify = async () => {
        if (validateOtp()) return null
        toggleLoader("forgotOtpVerify", true)
        try {
            const PAYLOAD = { "user": PROJECT_NAME, "mobile": forgotObj.mobile, "otp": forgotObj.otp }
            const { code, message: msg } = await post(FORGOT_OTP_VERIFY, PAYLOAD)
            if (Number(code) === 200) {
                toast.success(msg)
                setForgotPassStep(3)
            } else {
                toast.error(msg)
            }
        } catch (error) {
            console.log('error', error)
        } finally {
            toggleLoader("forgotOtpVerify", false)
        }
    }

    const handleResetPassword = async (values) => {
        const { newPassword, confirmPassword } = values;

        if (newPassword !== confirmPassword) {
            toast.error("Passwords do not match!");
            return;
        }
        toggleLoader("createPassword", true)
        try {

            const PAYLOAD = { "user": PROJECT_NAME, "mobile": forgotObj?.mobile, "newPassword": newPassword };

            const { code, message: msg } = await post(FORGOT_GENERATE_PASSWORD, PAYLOAD);
            if (Number(code) === 200) {
                toast.success(msg ?? "Password reset successfully!");
                setForgotPassStep(1);
                forgotFrom.resetFields()
            } else {
                toast.error(msg ?? "Failed to reset password");
            }
        } catch (error) {
            console.log('error', error)
        } finally {
            toggleLoader("createPassword", false)
        }
    };


    const renderForgotPassword = () => {
        if (forgotPassStep === 1) {
            return (
                <Form
                    form={forgotFrom}
                    name="forgot"
                    onFinish={handleForgotMobileVerify}
                    layout="vertical"
                >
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

                    <Form.Item>
                        <Button type="primary" htmlType='submit' size="large" block style={{ borderRadius: "4px" }} loading={isLoading.forgotMobileVerify}
                            className="mt-3">Verify</Button>
                    </Form.Item>
                </Form>
            )
        }
        if (forgotPassStep === 2) {
            return (
                <form onSubmit={handleForgotOTPVerify}>
                    {maskMobile(forgotObj?.mobile ?? "")}
                    <div className="form-group">
                        <OTPInput errorClass="d-block" onChangeOTP={(value) => { setForgotObj((prev) => ({ ...prev, "otp": value })), setErrors((prev) => ({ ...prev, otp: "" })) }} otpGap="24" inputMode="numeric" size={18} error={errors.otp} />
                    </div>

                    <Button type="primary" htmlType='submit' size="large" block style={{ borderRadius: "4px" }} className="mt-4" loading={isLoading.forgotOtpVerify}
                    >Verify OTP</Button>
                    <div className="text-center">
                        <Button
                            type="default"
                            block
                            onClick={() => setForgotPassStep(1)}
                            style={{ marginTop: '10px' }}
                        >
                            ← Back to Mobile
                        </Button>
                    </div>
                </form>
            )
        }
        if (forgotPassStep === 3) {
            return (
                <Form
                    form={forgotFrom}
                    name="resetPassword"
                    onFinish={handleResetPassword}
                    layout="vertical"
                >

                    {/* EK WARNING FIX KARNE KE LIYE YE INPUT RAKHA HAI  */}
                    {/* DO NOT REMOVE THIS CODE */}
                    <Form.Item name="username" style={{ display: 'none' }}>
                        <Input
                            autoComplete="username"
                            value={forgotObj?.mobile || ''}
                        />
                    </Form.Item>

                    <Form.Item
                        label="New Password"
                        name="newPassword"
                        rules={[
                            { required: true, message: 'Please enter new password!' },
                        ]}
                        hasFeedback
                    >
                        <Input.Password
                            prefix={<LockOutlined />}
                            placeholder="Enter new password"
                            size="large"
                            autoComplete="new-password"
                            iconRender={visible => visible ? <EyeTwoTone /> : <EyeInvisibleOutlined />}
                        />
                    </Form.Item>

                    <Form.Item
                        label="Confirm New Password"
                        name="confirmPassword"
                        dependencies={['newPassword']}
                        hasFeedback
                        rules={[
                            { required: true, message: 'Please confirm your password!' },
                            ({ getFieldValue }) => ({
                                validator(_, value) {
                                    if (!value || getFieldValue('newPassword') === value) {
                                        return Promise.resolve();
                                    }
                                    return Promise.reject(new Error('The two passwords do not match!'));
                                },
                            }),
                        ]}
                    >
                        <Input.Password
                            prefix={<LockOutlined />}
                            placeholder="Confirm new password"
                            size="large"
                            autoComplete="new-password"
                            iconRender={visible => visible ? <EyeTwoTone /> : <EyeInvisibleOutlined />}
                        />
                    </Form.Item>

                    <Form.Item>
                        <Button type="primary" htmlType='submit' className="mt-3" size="large" block style={{ borderRadius: "4px" }} loading={isLoading.createPassword}
                        >Reset Password</Button>
                    </Form.Item>
                </Form>
            )
        }
        return null
    }
    return (
        <>
            {/* <ResponsiveModal
                // title={
                //     forgotPassStep === 1 ? "Verify Mobile" :
                //         forgotPassStep === 2 ? "Verify OTP" :
                //             forgotPassStep === 3 && "Create New Password"}
                open={isForgotPassModal}
                onCancel={handleForgotModalCancel}
                footer={null}
                width={500}
                centered
                mask={{ closable: false }}
                destroyOnHidden={true}
                drawerHeight={smDevice ? "50%" : "42%"}
                loading={isLoading.forgotMobileVerify || isLoading.forgotOtpVerify || isLoading.createPassword}
            > */}
                {!smDevice && <div className={"mt-3"} />}
                <CommonSteps
                    current={forgotPassStep - 1}
                    style={{ marginBottom: '30px' }}
                    size="small"
                    items={["Verify Mobile", "OTP Verification", "Create Password"]} />
                {renderForgotPassword()}
                <div className="register-link">
                        <span
                            className="register-text"
                            onClick={props.handleForgotModalClose}
                        >
                            Back to Login
                        </span>
                        </div>

            {/* </ResponsiveModal> */}
        </>
    )
})

export default ForgotPass