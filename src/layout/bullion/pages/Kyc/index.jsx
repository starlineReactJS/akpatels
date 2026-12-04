import React, { useState } from "react";
import {
  Form,
  Input,
  Button,
  Row,
  Col,
  Card,
  Typography,
  Upload,
  Space,
  Divider,
  Modal,
  Image,
} from "antd";

import {
  UploadOutlined,
  BankOutlined,
  UserOutlined,
  FileTextOutlined,
  EyeOutlined,
} from "@ant-design/icons";

import { toast } from "react-toastify";
import { post } from "../../../../services/api";
import { API_ENDPOINT, PROJECT_NAME } from "../../../../Config";

const { Title, Text } = Typography;
const { TextArea } = Input;

const Kyc = () => {
  const [form] = Form.useForm();

  const [loading, setLoading] = useState(false);

  // =========================
  // PREVIEW STATES
  // =========================

  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewFile, setPreviewFile] = useState("");
  const [previewType, setPreviewType] = useState("");
  const [previewTitle, setPreviewTitle] = useState("");

  // =========================
  // VALIDATION REGEX
  // =========================

  const PAN_REGEX = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;

  const GST_REGEX = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;

  // =========================
  // HELPERS
  // =========================

  const getBase64 = (file) =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();

      reader.readAsDataURL(file);

      reader.onload = () => resolve(reader.result);

      reader.onerror = (error) => reject(error);
    });

  // =========================
  // INPUT FORMATTERS
  // =========================

  const onlyAlphabet = (e) => {
    const value = e.target.value.replace(/[^a-zA-Z\s]/g, "");

    form.setFieldsValue({
      [e.target.name]: value,
    });
  };

  const onlyNumber = (e) => {
    const value = e.target.value.replace(/\D/g, "");

    form.setFieldsValue({
      [e.target.name]: value,
    });
  };

  // =========================
  // FILE PREVIEW
  // =========================

  const handlePreview = async (file) => {
    const originFile = file.originFileObj || file;

    const preview = await getBase64(originFile);

    setPreviewFile(preview);

    setPreviewType(originFile.type);

    setPreviewTitle(originFile.name);

    setPreviewOpen(true);
  };

  // =========================
  // FILE VALIDATION
  // =========================

  const beforeUpload = (file) => {
    const isAllowed =
      file.type.includes("image") ||
      file.type === "application/pdf";

    if (!isAllowed) {
      toast.error("Only Image or PDF allowed");
      return Upload.LIST_IGNORE;
    }

    const isLt5MB = file.size / 1024 / 1024 < 5;

    if (!isLt5MB) {
      toast.error("File must be smaller than 5MB");
      return Upload.LIST_IGNORE;
    }

    return false;
  };

  // =========================
  // SUBMIT
  // =========================

  const handleSubmit = async (values) => {
    try {
      setLoading(true);

      const payload = {
        clientId: 1,
        user: PROJECT_NAME,
        ...values,
      };

      const formData = new FormData();

      Object.keys(payload).forEach((key) => {
        if (
          [
            "addressCopy",
            "panCopy",
            "gstCopy",
            "partnershipCopy",
          ].includes(key)
        ) {
          if (payload[key]?.[0]?.originFileObj) {
            formData.append(
              key,
              payload[key][0].originFileObj
            );
          }
        } else if (payload[key]) {
          formData.append(key, payload[key]);
        }
      });

      const res = await post(
        API_ENDPOINT.KYC_SUBMIT,
        formData,
        true
      );

      if (res?.code === 200) {
        toast.success(res.message || "KYC submitted successfully");

        form.resetFields();
      } else {
        toast.error(res?.message || "Something went wrong");
      }
    } catch (error) {
      console.log("KYC Submit Error:", error);

      toast.error("Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  // =========================
  // COMMON UPLOAD COMPONENT
  // =========================

  const UploadBox = ({ label, name }) => (
    <Form.Item
      label={label}
      name={name}
      valuePropName="fileList"
      getValueFromEvent={(e) => e?.fileList}
    >
      <Upload
        beforeUpload={beforeUpload}
        maxCount={1}
        listType="picture-card"
        onPreview={handlePreview}
      >
        <div>
          <UploadOutlined />
          <div style={{ marginTop: 8 }}>Upload</div>
        </div>
      </Upload>
    </Form.Item>
  );

  return (

    

    <div className="main-cover kyc-page">
      <div className="container mb-4 kyc-container">
        <Card
          variant="borderless"
          className="kyc-main-card"
        >
          {/* HEADER */}
          <div className="kyc-header">
            <div className="kyc-header-icon">
              <FileTextOutlined />
            </div>

            <div className="kyc-header-content">
              <Title level={2}>KYC Registration</Title>
              <Text>
                Please fill all required information carefully.
              </Text>
            </div>

            <div className="kyc-status">
              <span className="kyc-status-dot"></span>
              Registration
            </div>
          </div>

          <Form
            form={form}
            layout="vertical"
            onFinish={handleSubmit}
            scrollToFirstError
          >
            {/* COMPANY DETAILS */}
            <Divider className="kyc-divider" orientation="left">
              <Space>
                <BankOutlined />
                Company Details
              </Space>
            </Divider>

            <Row gutter={[20, 0]}>
              <Col xs={24}>
                <Form.Item label="Company Name" name="companyName">
                  <Input
                    size="large"
                    placeholder="Enter Company Name"
                    name="companyName"
                    onChange={onlyAlphabet}
                  />
                </Form.Item>
              </Col>

              <Col xs={24}>
                <Form.Item label="Company Address" name="companyAddress">
                  <TextArea rows={3} placeholder="Enter Company Address" />
                </Form.Item>
              </Col>
            </Row>

            {/* PARTNER DETAILS */}
            <Divider className="kyc-divider" orientation="left">
              <Space>
                <UserOutlined />
                Proprietor / Partners
              </Space>
            </Divider>

            <Row gutter={[20, 0]}>
              <Col xs={24} md={12}>
                <Form.Item
                  label="Name 1"
                  name="name"
                  rules={[
                    {
                      required: true,
                      whitespace: true,
                      message: "Please enter name",
                    },
                  ]}
                >
                  <Input
                    size="large"
                    placeholder="Enter Name"
                    name="name"
                    onChange={onlyAlphabet}
                  />
                </Form.Item>
              </Col>

              <Col xs={24} md={12}>
                <Form.Item
                  label="Mobile 1"
                  name="mobile"
                  rules={[
                    { required: true, message: "Please enter mobile number" },
                    { pattern: /^[0-9]{10}$/, message: "Enter valid mobile number" },
                  ]}
                >
                  <Input
                    size="large"
                    maxLength={10}
                    placeholder="Enter Mobile Number"
                    name="mobile"
                    onChange={onlyNumber}
                  />
                </Form.Item>
              </Col>

              <Col xs={24} md={12}>
                <Form.Item label="Name 2" name="partnerName">
                  <Input
                    size="large"
                    placeholder="Enter Partner Name"
                    name="partnerName"
                    onChange={onlyAlphabet}
                  />
                </Form.Item>
              </Col>

              <Col xs={24} md={12}>
                <Form.Item
                  label="Mobile 2"
                  name="partnerMobile"
                  rules={[
                    { pattern: /^[0-9]{10}$/, message: "Enter valid mobile number" },
                  ]}
                >
                  <Input
                    size="large"
                    maxLength={10}
                    placeholder="Enter Partner Mobile"
                    name="partnerMobile"
                    onChange={onlyNumber}
                  />
                </Form.Item>
              </Col>
            </Row>

            {/* CONTACT DETAILS */}
            <Divider className="kyc-divider" orientation="left">
              Contact Details
            </Divider>

            <Row gutter={[20, 0]}>
              <Col xs={24} md={12}>
                <Form.Item label="Office Mobile 1" name="officeMobile1">
                  <Input
                    size="large"
                    maxLength={10}
                    placeholder="Enter Office Mobile"
                    name="officeMobile1"
                    onChange={onlyNumber}
                  />
                </Form.Item>
              </Col>

              <Col xs={24} md={12}>
                <Form.Item label="Office Mobile 2" name="officeMobile2">
                  <Input
                    size="large"
                    maxLength={10}
                    placeholder="Enter Office Mobile"
                    name="officeMobile2"
                    onChange={onlyNumber}
                  />
                </Form.Item>
              </Col>

              <Col xs={24} md={12}>
                <Form.Item label="Residence Address" name="residenceAddress">
                  <Input size="large" placeholder="Enter Residence Address" />
                </Form.Item>
              </Col>

              <Col xs={24} md={12}>
                <Form.Item
                  label="Email"
                  name="mail"
                  rules={[
                    { required: true, message: "Please enter email" },
                    { type: "email", message: "Please enter valid email" },
                  ]}
                >
                  <Input size="large" placeholder="Enter Email" />
                </Form.Item>
              </Col>
            </Row>

            {/* BANK DETAILS */}
            <Divider className="kyc-divider" orientation="left">
              <Space>
                <BankOutlined />
                Bank Details
              </Space>
            </Divider>

            <Row gutter={[20, 0]}>
              <Col xs={24} md={12}>
                <Form.Item label="Bank Name" name="bankName">
                  <Input
                    size="large"
                    placeholder="Enter Bank Name"
                    name="bankName"
                    onChange={onlyAlphabet}
                  />
                </Form.Item>
              </Col>

              <Col xs={24} md={12}>
                <Form.Item label="Branch Name" name="branchName">
                  <Input
                    size="large"
                    placeholder="Enter Branch Name"
                    name="branchName"
                    onChange={onlyAlphabet}
                  />
                </Form.Item>
              </Col>

              <Col xs={24} md={12}>
                <Form.Item label="Account Number" name="accountNumber">
                  <Input
                    size="large"
                    placeholder="Enter Account Number"
                    onChange={onlyNumber}
                  />
                </Form.Item>
              </Col>

              <Col xs={24} md={12}>
                <Form.Item label="IFSC Code" name="ifsc">
                  <Input
                    size="large"
                    placeholder="Enter IFSC Code"
                    style={{ textTransform: "uppercase" }}
                  />
                </Form.Item>
              </Col>

              <Col xs={24} md={12}>
                <Form.Item
                  label="GST Number"
                  name="gstNumber"
                  rules={[
                    { pattern: GST_REGEX, message: "Please enter valid GST number" },
                  ]}
                >
                  <Input
                    size="large"
                    placeholder="Enter GST Number"
                    style={{ textTransform: "uppercase" }}
                  />
                </Form.Item>
              </Col>

              <Col xs={24} md={12}>
                <Form.Item
                  label="PAN Number"
                  name="panNumber"
                  rules={[
                    { pattern: PAN_REGEX, message: "Please enter valid PAN number" },
                  ]}
                >
                  <Input
                    size="large"
                    placeholder="Enter PAN Number"
                    style={{ textTransform: "uppercase" }}
                  />
                </Form.Item>
              </Col>

              <Col xs={24}>
                <Form.Item label="Reference" name="reference">
                  <Input size="large" placeholder="Enter Reference" />
                </Form.Item>
              </Col>
            </Row>

            {/* DOCUMENTS */}
            <Divider className="kyc-divider" orientation="left">
              <Space>
                <FileTextOutlined />
                Documents Required
              </Space>
            </Divider>

            <Row gutter={[20, 0]}>
              <Col xs={24} md={12} xl={6}>
                <UploadBox label="Address Proof Copy" name="addressCopy" />
              </Col>

              <Col xs={24} md={12} xl={6}>
                <UploadBox label="PAN Copy" name="panCopy" />
              </Col>

              <Col xs={24} md={12} xl={6}>
                <UploadBox label="GST Copy" name="gstCopy" />
              </Col>

              <Col xs={24} md={12} xl={6}>
                <UploadBox label="Partnership Deed Copy" name="partnershipCopy" />
              </Col>
            </Row>

            {/* SUBMIT */}
            <div className="kyc-submit-wrapper">
              <Button
                className="kyc-submit-btn"
                htmlType="submit"
                size="large"
                loading={loading}
              >
                Submit KYC
              </Button>
            </div>
          </Form>
        </Card>

        {/* PREVIEW MODAL */}
        <Modal
          open={previewOpen}
          title={previewTitle}
          footer={null}
          width={900}
          onCancel={() => setPreviewOpen(false)}
        >
          {previewType === "application/pdf" ? (
            <iframe
              src={previewFile}
              title="PDF Preview"
              width="100%"
              height="700px"
              style={{ border: "none", borderRadius: 10 }}
            />
          ) : (
            <Image
              alt="preview"
              src={previewFile}
              width="100%"
              preview={false}
              style={{ borderRadius: 10 }}
            />
          )}
        </Modal>
      </div>
    </div>

  );
};

export default Kyc;