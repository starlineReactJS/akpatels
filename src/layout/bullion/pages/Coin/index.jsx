import { useSelector } from 'react-redux'
import { CommonButton, EmptyRecord, LoadingCard, PageTitle } from '../../../../components/ReUseComponent'
import { getBgClass, usePreviousRate } from '../../../../utils/helper'
import { FEATURES, HAS_TERMINAL } from '../../../../config'
import { memo, useState } from 'react'
import { Modal, Tooltip } from 'antd'
const Coin = () => {
  const { rate: coinRate = [] } = useSelector(state => state.coinRate)
  const [coinImg, setCoinImg] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const prevCoin = usePreviousRate(coinRate, "id")
  const { HAS_COIN_VIEW, HAS_COIN_TRADE } = FEATURES;
  const goldCoin = coinRate?.filter(item => item.src === "gold")?.length > 0
  const silverCoin = coinRate?.filter(item => item.src === "silver")?.length > 0
  const { contactDetails: cDetails } = useSelector(state => state?.user);
  const loading = !coinRate?.length;
  const isCoin = cDetails?.isCoin && (cDetails?.isGoldCoinHeader && cDetails?.isSilverCoinHeader);

  const renderCoin = (metalSrc, showCoin) => {
    if (loading) return <LoadingCard height="28vh" />
    if (!showCoin) return null


    return coinRate?.filter(item => item.src === metalSrc)?.map((item) => {
      const { name, ask, bid, src, img, id } = item
      const askClass = getBgClass(ask, prevCoin?.[id]?.ask)
      const bidClass = getBgClass(bid, prevCoin?.[id]?.bid)

      return (
        <div className="coin-cover" key={id}>
          <table className="coin-table" >
            <tbody>
              <tr>
                <td className="w-1 product-name">
                  <span className="productname">{name}</span>
                </td>
                <td className="w-2">
                  <div className="productrate">
                    <h3 className={`${askClass}`}>{ask}</h3>
                  </div>
                </td>
                {HAS_COIN_VIEW &&
                  <td className="w-2">
                    <div className="productrate">
                      <Tooltip title={!img && "Image Not Found"}>
                        <h3 className=""><CommonButton value="View" className='view-coin-btn' onClick={() => hadnleCoinImg(img)} /></h3>
                      </Tooltip>
                    </div>
                  </td>}
                {HAS_COIN_TRADE &&
                  <td className="w-2">
                    <div className="productrate">
                      <h3><CommonButton value="Buy" /></h3>
                    </div>
                  </td>}
              </tr>
            </tbody>
          </table>
        </div>
      )
    })
  }

  const renderHead = (type, status) => {
    if (loading || !status || !isCoin) return null
    return (
      <div className="coin-cover-head">
        <table className="table table-hover mb-0">
          <thead>
            <tr>
              <th className="w-1">{type}</th>
              <th className={`w-2`}>PRICE</th>
              {HAS_COIN_VIEW && <th className={`w-2`}></th>}
              {HAS_COIN_TRADE && <th className={`w-2`}></th>}
            </tr>
          </thead>
        </table>
      </div>
    )
  }


  const hadnleCoinImg = (img) => {
    setCoinImg(img)
    setIsModalOpen(true);
  }

  const metalDetails = (src) => {
    const capitalized = src.charAt(0).toUpperCase() + src.slice(1);

    return {
      title: cDetails?.[`${src}CoinHeader`] ?? "",
      isVisible: cDetails?.[`is${capitalized}CoinHeader`] ?? false,
    };
  };
  const goldHeader = metalDetails("gold")
  const silverHeader = metalDetails("silver")

  return (
    <>
      <section>
        <div className="main-cover">
          <div className="container" >
            <div className="header-cove">
              <PageTitle title="Coin" />
            </div>
            {isCoin || loading ?
              <div className="row">
                {goldHeader.isVisible &&
                  <div className="col-md-6">
                    <div className="coin-section coin-products-table mb-4">
                      {renderHead(goldHeader.title, goldHeader.isVisible)}
                      {renderCoin("gold", goldHeader.isVisible)}

                    </div>
                  </div>}
                <div className="col-md-6">
                  <div className="coin-section coin-products-table mb-4">
                    {renderHead(silverHeader.title, silverHeader.isVisible)}
                    {renderCoin("silver", silverHeader.isVisible)}
                  </div>
                </div>
              </div> : <h2 className="text-center">Coin not available</h2>}

          </div>
        </div>
      </section>


      <Modal
        open={isModalOpen}
        footer={null}
        onCancel={() => setIsModalOpen(false)}
        width={500}
        centered
      >
        <div className="img-view-cover">
          {coinImg ?
            <img src={coinImg} alt="view-coin" />
            : <EmptyRecord title='Image Not Found' />}
        </div>
      </Modal>
    </>
  )
}

export default memo(Coin)