import { Button, Spin } from "antd";
import { LoadingOutlined } from '@ant-design/icons';

export const CommonButton = ({ disabled = false, value, loading, loadIconColor = "#fff", style, onClick, icon = "", ...rest }) => {
  return (
    <Button
      {...rest}
      disabled={disabled || loading}
      style={{
        opacity: loading || disabled ? "0.7" : "1",
        cursor: loading || disabled ? "no-drop" : "pointer",
        color: disabled && "#fff",
        ...style,
      }}
      onClick={onClick}
    >
      {!loading && icon} {disabled ? value : loading ? <Spin indicator={<LoadingOutlined style={{ fontSize: 20, color: loadIconColor }} spin />} /> : value}
    </Button>
  );
};