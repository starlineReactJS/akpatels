import { Button, Form, InputNumber, Typography } from 'antd';
import React, { useContext, useEffect, useState } from 'react'
import ResponsiveModal from '../../../../components/ResponsiveModal';
import { NotificationApi } from '../../layout';
import { THEME_COLOR, themeConfig } from '../../Global';
const { Text } = Typography;


const UpdateOrderModal = ({ open, order, onClose, onUpdate, loading = false }) => {
  const [form] = Form.useForm();
  const api = useContext(NotificationApi);
  const T = themeConfig();

  useEffect(() => {
    if (open && order) {
      form.setFieldsValue({
        limitPrice: order.rate,
        qty: order.volume,
      });
    }
  }, [open, order, form]);

  const handleSubmit = async () => {
    try {
      await form.validateFields();
      const values = form.getFieldsValue();

      const updatedOrder = { ...order, limitPrice: values.limitPrice };
      onUpdate(updatedOrder);

    } catch (error) {
      console.log("Validation failed");
    }
  };

  if (!order) return null;


  return (
    <ResponsiveModal
      open={open}
      drawerHeight={"380px"}
      onCancel={onClose}
      footer={null}
      width={420}
      centered
      styles={{
        content: {
          background: T.modalBg,
          border: `1px solid ${T.border}`,
          borderRadius: 14,
          padding: 0
        },
        mask: { backdropFilter: "blur(6px)" },
      }}
      loading={loading}
    >
      <div style={{ padding: "20px 24px 24px" }}>
        <div style={{ textAlign: "center", marginBottom: 20 }}>
          <Text style={{ fontSize: 18, fontWeight: 700, color: T.text }}>
            Edit Limit Order
          </Text>
          <div style={{ marginTop: 6 }}>
            <Text style={{ color: T.textSec, fontSize: 13 }}>
              {order.symbolName} • {order.tradeTypeView} • Qty: {order.volume}
            </Text>
          </div>
        </div>

        <Form form={form} layout="vertical">
          <Form.Item
            name="limitPrice"
            label={<Text style={{ color: T.textSec, fontSize: 12, fontWeight: 600 }}>New Limit Price (₹)</Text>}
            rules={[{ required: true, message: "Please enter limit price" }]}
          >

            {/* <InputNumber
              style={{ width: "100%", fontFamily: "'JetBrains Mono', monospace", fontSize: 16 }}
              min={1}
              size="large"
              controls={false}
              formatter={(v) => v ? `₹ ${v}`.replace(/\B(?=(\d{3})+(?!\d))/g, ",") : ""}
              parser={(v) => v ? v.replace(/[^\d]/g, "") : ""}
              inputMode="numeric"
              pattern="[0-9]*"
              onKeyDown={(e) => {
                if (!/[0-9]/.test(e.key) && e.key !== "Backspace") {
                  e.preventDefault();
                }
              }}
            /> */}
            <InputNumber
              style={{
                width: "100%",
                fontFamily: "'JetBrains Mono', monospace",
                fontSize: 16,
              }}
              min={1}
              step={0.01}
              precision={2}
              size="large"
              controls={false}
              formatter={(v) =>
                v !== undefined && v !== null && v !== ""
                  ? `₹ ${v}`.replace(/\B(?=(\d{3})+(?!\d))/g, ",")
                  : ""
              }
              parser={(v) => (v ? v.replace(/[^\d.]/g, "") : "")}
              inputMode="decimal"
              onKeyDown={(e) => {
                // Numbers, Backspace, Delete, Arrow keys, Tab
                if (
                  !/[0-9]/.test(e.key) &&
                  ![".", "Backspace", "Delete", "ArrowLeft", "ArrowRight", "Tab"].includes(e.key)
                ) {
                  e.preventDefault();
                }

                // Only one decimal point
                if (e.key === "." && e.currentTarget.value.includes(".")) {
                  e.preventDefault();
                }
              }}
            />

          </Form.Item>

          <Form.Item
            name="qty"
            label={<Text style={{ color: T.textSec, fontSize: 12, fontWeight: 600 }}>Quantity</Text>}
          >
            <InputNumber size="large" style={{ width: "100%" }} disabled />
          </Form.Item>
        </Form>

        <div style={{ marginTop: 24, display: "flex", gap: 12 }}>
          <Button
            block
            onClick={onClose}
            style={{ height: 48, borderRadius: 10 }}
          >
            Cancel
          </Button>
          <Button
            block
            type="primary"
            loading={loading}
            onClick={handleSubmit}
            style={{
              height: 48,
              borderRadius: 10,
              background: THEME_COLOR,
              border: "none",
              fontWeight: 700
            }}
          >
            Update Limit Price
          </Button>
        </div>
      </div>
    </ResponsiveModal>
  );
}

export default UpdateOrderModal