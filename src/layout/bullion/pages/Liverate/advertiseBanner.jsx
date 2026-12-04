import { memo, useEffect, useState } from "react";
import { useSelector } from "react-redux";
import CommonModal from "../../../../components/modal";
import { CommonButton } from "../../../../components/ReUseComponent";

const AdvertiseBanner = () => {
  const { contactDetails: cDetails } = useSelector(state => state?.user)
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (cDetails?.bannerWeb) {
      setOpen(true);
    }
  }, [cDetails?.bannerWeb]);

  return (
    <>
      <CommonModal
        open={open}
        footer={null}
        centered
        width={700}
        onCancel={() => setOpen(false)}
        destroyOnClose
        style={{
          body: {padding: "10px",
          maxHeight: "80vh",
          overflowY: "auto"}
        }}
      >
        <div style={{paddingTop:"30px"}}>
          <img src={cDetails?.bannerWeb} loading="lazy" alt="Advertisement" style={{ width: "100%", objectFit: "contain"}}/>
        </div>
        {/* <div style={{ textAlign: "center" }}>
          <CommonButton type="primary" onClick={() => setOpen(false)} style={{ marginTop: "10px" }} value="Close" />
        </div> */}
      </CommonModal>
    </>
  );
};

export default memo(AdvertiseBanner);
