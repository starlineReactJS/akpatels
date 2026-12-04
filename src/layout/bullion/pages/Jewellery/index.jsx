import { useEffect, useState } from 'react';
import { EmptyRecord, PageTitle, truncateText } from '../../../../components/ReUseComponent';
import { API_ENDPOINT, FEATURES, PROJECT_NAME } from '../../../../Config';
import { get } from '../../../../services/api';
import { useLocation } from 'react-router-dom';
import { Skeleton, Row, Col, Modal } from "antd";


const Jewellery = () => {

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedJewellery, setSelectedJewellery] = useState(null);

  const [jewelleryData, setJewelleryData] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const location = useLocation();
  const locationState = location?.state;
  const catId = locationState?.categoryId ?? null;
  const subId = locationState?.subCategoryId ?? null;



  const getJewellery = async () => {
    setIsLoading(true)
    try {
      const PAYLOAD = {
        "user": PROJECT_NAME,
        ...(FEATURES.HAS_JEWELLERY_WITH_CAT_SUB && {
          "categoryId": catId,
          "subCategoryId": subId
        })
      }
      let res = await get(API_ENDPOINT.GET_JEWELLERY, PAYLOAD);
      if (res && res?.isSuccess) {
        setJewelleryData(res.data ?? [])
      } else {
        setJewelleryData([])
      }
    } catch (error) {
      console.log('error', error)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    getJewellery()
  }, [catId, subId]);

  const handleOpenModal = (item) => {
    setSelectedJewellery(item);
    setIsModalOpen(true);
  }

  const renderJewellery = () => {
    if (isLoading) return <JewelleryLoader />

    if (!jewelleryData?.length) return <EmptyRecord />

    return jewelleryData?.map((item) => (
      <div key={item.Id} className="col-12 col-sm-6 col-md-4 col-lg-3 mb-4 d-flex justify-content-center">
        <div className="card-custom text-center">
          <div className="image-box" style={{ cursor: "pointer" }} onClick={() => handleOpenModal(item)}>
            <img src={item.Image} alt={item.Name} loading='lazy' />
          </div>

          <div className="label">{truncateText(item.Name, 30)}</div>
        </div>
      </div>
    ))
  }

  return (
    <>
    <div className="main-cover">
      <div className="container">
        <div className="jewellery-container">
          <PageTitle title="Jewellery" />
          <div className="row">
            {renderJewellery()}
          </div>
        </div>
      </div>
      </div>


      <Modal
        open={isModalOpen}
        footer={null}
        onCancel={() => setIsModalOpen(false)}
        width={900}
        centered
      >
        {selectedJewellery && (
          <Row gutter={[24, 24]} align="middle">

            {/* LEFT IMAGE */}
            <Col xs={24} md={12}>
              <div className="modal-image-wrapper">
                <img
                  src={selectedJewellery.Image}
                  alt={selectedJewellery.Name}
                  className="modal-image"
                />
              </div>
            </Col>

            {/* RIGHT CONTENT */}
            <Col xs={24} md={12}>
              <div className="modal-content-wrapper">

                <h3 className="modal-title">
                  {selectedJewellery.Name}
                </h3>

                <p className="modal-description">
                  {selectedJewellery.Description}
                </p>

              </div>
            </Col>

          </Row>
        )}
      </Modal>
    </>
  )
}

export default Jewellery


const JewelleryLoader = () => {
  return (
    <Row gutter={[16, 16]} justify="center">
      {[1, 2, 3, 4].map((_, index) => (
        <Col key={index} xs={24} sm={12} md={8} lg={6}>
          <div className="loader-card">
            {/* Image Skeleton */}
            <Skeleton.Image
              active
              style={{ width: "100%", height: 220 }}
            />

            {/* Title Skeleton */}
            <Skeleton
              active
              paragraph={false}
              title={{ width: "100%" }}
              className="mt-2"
            />
          </div>
        </Col>
      ))}
    </Row>
  )
}
