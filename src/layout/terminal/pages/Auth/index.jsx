import { useEffect, useRef, useState } from 'react';
import { Input, Form, Checkbox, Button } from 'antd';
import { UserOutlined, LockOutlined, EyeInvisibleOutlined, EyeTwoTone } from '@ant-design/icons';
import './style.css';
import { API_ENDPOINT, PROJECT_NAME, ROUTE_PATH, TERMINAL_FEATURE } from '../../../../Config';
import { post } from '../../../../services/api';
import logo from '../../../../assets/images/logo.png'
import Register from './register';
import ForgotPass from './forgotPass';
import { useAuth } from '../../components/UseAuth';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';

const AuthPage = () => {
  const intialLoad = { login: false }
  const navigate = useNavigate()
  const { HAS_FORGOT_PASS, HAS_TERMINAL_SINGLE_LOGIN } = TERMINAL_FEATURE;
  const { LOGIN } = API_ENDPOINT;
  const { setToken, setLoginResponse } = useAuth()
  const [form] = Form.useForm();
  const [isLoading, setIsLoading] = useState({ ...intialLoad });
  const [isRegisterUser, setIsRegisterUser] = useState(false);
  const [isForgotPassword, setIsForgotPassword] = useState(false);

  const toggleLoader = (key, action) => setIsLoading((prev) => ({ ...prev, [key]: action }))

  useEffect(() => {
    const savedPass = localStorage.getItem("save_pass");

    if (savedPass) {
      try {
        const savedData = JSON.parse(savedPass);

        form.setFieldsValue({
          loginId: savedData.loginId,
          password: savedData.password,
          remember: true
        });
      } catch (e) {
        console.error("Saved data parse error", e);
      }
    }
  }, [form]);


  const handleRegisterModalOpen = () => {
    setIsRegisterUser(true);
  };
  const handleRegisterModalClose = () => {
    setIsRegisterUser(false);
  };
  const handleForgotModalOpen = () => {
    setIsForgotPassword(true)
  };
  const handleForgotModalClose = () => {
    setIsForgotPassword(false)
  };


  const handleLogin = async (values) => {
    const { loginId, password, remember } = values;
    toggleLoader("login", true)
    try {
      const PAYLOAD = { "user": PROJECT_NAME, "loginId": loginId, "password": password, ...(HAS_TERMINAL_SINGLE_LOGIN && { "mac": String(parseInt(Math.random() * 1000000)) }) }
      const { code, data, message: msg } = await post(LOGIN, PAYLOAD)
      if (Number(code) === 200) {
        const token = data.token;
        const loginResponse = { ...data, userId: loginId };
        localStorage.setItem("loginResponse", JSON.stringify(loginResponse))
        localStorage.setItem("token", token)
        setLoginResponse(loginResponse)
        setToken(token)
        if (remember) {
          localStorage.setItem("save_pass", JSON.stringify(PAYLOAD));
        } else {
          localStorage.removeItem("save_pass");
        }
        form.resetFields();
        navigate(ROUTE_PATH.LIVERATE, { replace: true })
        toast.success(msg ?? "Logged in successfully")

      } else {
        toast.error(msg)
      }
    } catch (error) {
      console.log('error', error)
    } finally {
      toggleLoader("login", false)
    }
  };

  return (
    <div className="login-container">
      <div className="login-card" style={{ padding: isRegisterUser && "0" }}>
        <div className="login-header">
          <img src={logo} alt="logo" />
        </div>

        {/* Login Form */}
        <h4 className="login-title mb-3 text-center"><strong>{isRegisterUser ? "Create Your Account" : isForgotPassword ? "Reset Your Password" : "Sign In"}</strong></h4>
        {isRegisterUser ? <Register  handleRegisterModalClose={handleRegisterModalClose}/> : isForgotPassword ? 
        <ForgotPass handleForgotModalClose={handleForgotModalClose} /> : <>
        <Form
          form={form}
          name="login"
          onFinish={handleLogin}
          layout="vertical"
          initialValues={{ remember: false }}
        >
          <Form.Item
            label="Login Id"
            name="loginId"
            rules={[
              { required: true, whitespace: true, message: 'Please enter your login id' },
              { type: 'text', message: 'Please enter a valid login id' }
            ]}
            onKeyPress={(e) => {
              if (!/[0-9]/.test(e.key)) {
                e.preventDefault();
              }
            }}
          >
            <Input
              prefix={<UserOutlined />}
              placeholder="Enter your login id"
              size="large"
              autoComplete="username"
              inputMode='numeric'
            />
          </Form.Item>

          <Form.Item
            label="Password"
            name="password"
            rules={[
              { required: true, message: 'Please enter your password!' },
            ]}
          >
            <Input.Password
              prefix={<LockOutlined />}
              placeholder="Enter your password"
              size="large"
              autoComplete="current-password"
              iconRender={visible =>
                visible ? <EyeTwoTone /> : <EyeInvisibleOutlined />
              }
            />
          </Form.Item>


          <div className="remember-forgot-row">
            <Form.Item name="remember" valuePropName="checked" noStyle>
              <Checkbox>Remember me</Checkbox>
            </Form.Item>

            {HAS_FORGOT_PASS && (
              <div className="forgot-password">
                <a href={"#"} onClick={handleForgotModalOpen}>Forgot Password?</a>
              </div>
            )}
          </div>
          <Form.Item>
            <Button type="primary" htmlType='submit' size="large" block loading={isLoading.login} style={{ borderRadius: "4px" }}>Sign In</Button>
          </Form.Item>
        </Form>

        {/* Register Link */}
        <div className="register-link">
          Don't have an account?
          <span
            className="register-text"
            onClick={handleRegisterModalOpen}
          >
            Create Account
          </span>
        </div></>}
      </div>

      
      
    </div>
  );
};

export default AuthPage;