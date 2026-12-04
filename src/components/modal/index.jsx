import { Modal } from "antd";
import { useEffect, useState } from "react";

const CommonModal = ({
  open,
  title,
  onOk,
  onCancel,
  children,
  width = 600,
  footer,
  centered = true,
  loading = false,
}) => {

  const [modalWidth, setModalWidth] = useState(width);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 576) {
        setModalWidth("95%");   // mobile full width
      } else if (window.innerWidth < 768) {
        setModalWidth("80%");   // tablet
      } else {
        setModalWidth(width);   // desktop
      }
    };

    handleResize(); // first run
    window.addEventListener("resize", handleResize);

    return () => window.removeEventListener("resize", handleResize);
  }, [width]);

  return (
    <Modal
      open={open}
      title={title}
      onOk={onOk}
      onCancel={onCancel}
      width={modalWidth}
      footer={footer}
      centered={centered}
      confirmLoading={loading}
      destroyOnHidden
    >
      {children}
    </Modal>
  );
};

export default CommonModal;
