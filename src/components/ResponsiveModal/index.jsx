import { Modal, Drawer } from "antd";
import { useMediaQuery } from "react-responsive";
import './style.css'
const ResponsiveModal = ({
  open,
  onCancel,
  children,
  drawerStyle = {},
  drawerHeight = "50%",
  title = "",
  drawerUtilize = {},
  modalUtilize = {},
  footer = null,
  className = "",
  mask = false,
  drawerSize = "medium",
  loading = false,
  ...rest
}) => {
  const isDesktop = useMediaQuery({ minWidth: 992 });

  return (
    <>
      {/* ✅ Modal for Desktop */}
      <Modal
        title={title}
        open={isDesktop && open}
        onCancel={onCancel}
        onOk={onCancel}
        mask={true}
        footer={footer}
        {...modalUtilize}
        className={`responsive-modal ${className}`}
        {...rest}
      >
        {children}
      </Modal>

      {/* ✅ Drawer for Mobile */}

      <Drawer
        title={title}
        placement="bottom"
        closable={false}
        size={drawerHeight}
        mask={true}
        maskClosable={!loading}
        styles={{
          body: {
            padding: "16px",
            overflowY: "auto",
            ...drawerStyle,
          },
        }}
        open={!isDesktop && open}
        onClose={!loading ? onCancel : undefined}
        {...drawerUtilize}
        className={`responsive-drawer ${className}`}
      >
        <div className="drawer-handle" onClick={!loading ? onCancel : null} />

        {children}
      </Drawer>
    </>
  );
};

export default ResponsiveModal;
