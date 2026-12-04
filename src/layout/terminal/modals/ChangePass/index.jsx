import { Button, Form, Input, Select, Space, Typography } from 'antd';
import { useContext, useState } from 'react'
import ResponsiveModal from '../../../../components/ResponsiveModal';
import { THEME_COLOR, THEME_TEXT, themeConfig } from '../../Global';
import { LockOutlined } from "@ant-design/icons";
import { post } from '../../../../services/api';
import { API_ENDPOINT } from '../../../../Config';
import { useDispatch, useSelector } from 'react-redux';
import { setChangePasswordModal } from '../../../../store/slices/terminal';
import { NotificationApi } from '../../layout';
const { Text } = Typography;

const ChangePassword = ({ open }) => {
  const api = useContext(NotificationApi)
  const changePasswordModal = useSelector(state => state.terminal?.changePasswordModal);
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const T = themeConfig();
  const dispatch = useDispatch()

  const closeModal = () => {
    dispatch(setChangePasswordModal(false))
    form.resetFields();
  }

  const onLogout = () => {
    localStorage.clear()
    setTimeout(() => {
      window.location.reload()
    }, 700)
  }
  const handleSave = async () => {
    try {
      const vals = await form.validateFields();
      if (vals.newPass !== vals.confirmPass) {
        form.setFields([{ name: "confirmPass", errors: ["Passwords do not match"] }]);
        return;
      }
      setLoading(true);
      const PAYLOAD = { oldPassword: vals.currPass, newPassword: vals.newPass };
      const res = await post(API_ENDPOINT.CHANGE_PASSWORD, PAYLOAD)
      if (Number(res.code) === 200) {
        api.success({ message: res.message || "Password updated successfully", placement: "topRight" })
        closeModal()
        onLogout()
      } else {
        api.error({ message: res.message || "Password updated failed", placement: "topRight" })
      }
    } catch (error) {
      console.log("error", error)
    } finally {
      setLoading(false);
    }
  };

  return (
    <ResponsiveModal
      open={changePasswordModal}
      onCancel={closeModal}
      footer={null} 
      drawerHeight={"460px"}
      width={380} centered title={null}
      styles={{
        content: { background: T.modalBg, border: `1px solid ${T.border}`, borderRadius: 14, padding: 0, overflow: "hidden" },
        mask: { backdropFilter: "blur(4px)" },
      }}
      loading={loading}
    >
      <div style={{ padding: "16px 20px", borderBottom: `1px solid ${T.border}`, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <Space>
          <LockOutlined style={{ color: THEME_COLOR }} />
          <Text style={{ color: T.text, fontWeight: 700, fontSize: 15 }}>Change Password</Text>
        </Space>
        {/* <Button type="text" onClick={() => { form.resetFields(); onClose(); }} style={{ color: T.textSec, fontSize: 18 }}>×</Button> */}
      </div>

      <div style={{ padding: "20px 20px 24px", background: T.modalBg }}>
        <Text style={{ color: T.textSec, fontSize: 12, display: "block", marginBottom: 16, lineHeight: 1.6 }}>
          Enter your current password and choose a strong new password.
        </Text>
        <Form form={form} layout="vertical" onFinish={handleSave} requiredMark={false}>

          <Form.Item
            name="currPass"
            label={<Text style={{ color: T.textSec, fontSize: 11, fontWeight: 600 }}>Current Password</Text>}
            rules={[{ required: true, message: "Required" }]}
          >
            <Input.Password placeholder="Enter current password" />
          </Form.Item>

          <Form.Item
            name="newPass"
            label={<Text style={{ color: T.textSec, fontSize: 11, fontWeight: 600 }}>New Password</Text>}
            rules={[
              { required: true, message: "Required" },
              // { min: 6, message: "Min 6 characters" }
            ]}
          >
            <Input.Password placeholder="New password" />
          </Form.Item>

          <Form.Item
            name="confirmPass"
            label={<Text style={{ color: T.textSec, fontSize: 11, fontWeight: 600 }}>Confirm Password</Text>}
            dependencies={["newPass"]}
            rules={[
              { required: true, message: "Required" },
              ({ getFieldValue }) => ({
                validator(_, value) {
                  if (!value || getFieldValue("newPass") === value) {
                    return Promise.resolve();
                  }
                  return Promise.reject(new Error("Passwords do not match"));
                },
              }),
            ]}
          >
            <Input.Password placeholder="Confirm new password" />
          </Form.Item>
          <Button
            block loading={loading} htmlType='submit'
            style={{ background: THEME_COLOR, border: "none", color: THEME_TEXT, fontWeight: 700, height: 42, borderRadius: 8, fontSize: 14 }}
          >
            Update Password
          </Button>
        </Form>
      </div>
    </ResponsiveModal>
  );
}

export default ChangePassword