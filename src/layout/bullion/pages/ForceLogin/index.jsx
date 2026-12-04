import { useState } from 'react';
import { Input, message, Form } from 'antd';
import { UserOutlined, LockOutlined, EyeInvisibleOutlined, EyeTwoTone } from '@ant-design/icons';
import './style.css';
import logo from "../../../../assets/images/logo.png"
import { post } from '../../../../services/api';
import { CommonButton } from '../../../../components/ReUseComponent';
import { API_ENDPOINT, localStorageKey } from '../../../../Config';

const ForceLogin = () => {
    const [form] = Form.useForm();
    const [loading, setLoading] = useState(false);


    const handleLogin = async (values) => {
        setLoading(true);
        try {
            const PAYLOAD = { mobile: values.mobile, password: values.password }
            const res = await post(API_ENDPOINT.FORCE_LOGIN, PAYLOAD)
            if (res && res.isSuccess) {
                localStorage.setItem(localStorageKey.FORCE_LOGIN, JSON.stringify(res?.data))
                form.resetFields();
                message.success(res?.message ?? "Login success.")
                setTimeout(() => {
                    window.location.reload()
                }, 700)
            } else {
                message.error(res?.message ?? "Invalid credentials")
            }
        } catch (error) {
            console.log('error', error)
        } finally {
            setLoading(false)
        }
    };




    return (
        <div className="login-container">
            <div className="login-card">
                <div className="login-header">
                    <img src={logo} alt="logo" width={150} />
                </div>

                {/* Login Form */}
                <Form
                    form={form}
                    name="login"
                    onFinish={handleLogin}
                    layout="vertical"
                    validateTrigger="onChange"
                >
                    <Form.Item
                        label={
                            <span style={{ fontWeight: "500", fontSize: "16px" }}>
                                Mobile
                            </span>
                        }
                        name="mobile"
                        rules={[
                            { required: true, message: 'Please enter your mobile number!' },
                            { pattern: /^[6-9]\d{9}$/, message: 'Please enter valid 10-digit phone number!' }
                        ]}
                    >
                        <Input
                            prefix={<UserOutlined />}
                            placeholder="Enter your mobile number"
                            size="large"
                            onChange={(e) => {
                                const value = e.target.value.replace(/\D/g, "");
                                form.setFieldsValue({ mobile: value });
                            }}
                            maxLength={10}
                        />
                    </Form.Item>

                    <Form.Item
                        label={
                            <span style={{ fontWeight: "500", fontSize: "16px" }}>
                                Password
                            </span>
                        }
                        name="password"
                        rules={[
                            { required: true, message: 'Please enter your password!' },
                        ]}
                    >
                        <Input.Password
                            prefix={<LockOutlined />}
                            placeholder="Enter your password"
                            size="large"
                            iconRender={visible =>
                                visible ? <EyeTwoTone /> : <EyeInvisibleOutlined />
                            }
                        />
                    </Form.Item>

                    <Form.Item>
                        <CommonButton type="submit" block loading={loading} className="mt-3" value="Sign In" />
                    </Form.Item>
                </Form>
            </div>



        </div>
    );
};

export default ForceLogin;