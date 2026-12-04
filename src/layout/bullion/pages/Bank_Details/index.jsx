import { useEffect, useState } from "react";
import { API_ENDPOINT, PROJECT_NAME } from "../../../../Config";
import { Skeleton } from "antd";
import { EmptyRecord, PageTitle } from "../../../../components/ReUseComponent";
import { get } from "../../../../services/api";
const Bank_Details = () => {
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState([]);

  const getData = async () => {
    setLoading(true)

    try {
      const endPoint = `${API_ENDPOINT.GET_BANK}?user=${PROJECT_NAME}`
      const res = await get(endPoint);
      setData(res.data ?? [])

    } catch (error) {
      console.log('error an', API_ENDPOINT.GET_BANK, error);
    } finally {
      setLoading(false)
    }
  };

  useEffect(() => {
    getData()
  }, []);

  const tableTr = (title, name) => {
    return <tr>
      <td className="left-col">{title} ::</td>
      <td className="right-col">{name}</td>
    </tr>
  }

  const renderData = () => {
    if (loading) return <Skeleton active title={{ width: "40%", }} paragraph={{ rows: 5 }} />
    if (!data?.length) return <EmptyRecord title="No data found" />

    return data?.map((item, index) => {
      return (
        <div key={item?.bankName + "_" + index} className={`col-md-6 col-sm-6 mar-btm ${data.length < 2 ? "offset-md-3 offset-sm-3" : ""}`}>
          <div className="bank-img">
            <img src={item?.bankLogoUrl ?? ""} alt="Bank Logo" className="img-thumbnail" />

            <div className="Bank-inner-wrapper">
              <table width="100%">
                <tbody>
                  {tableTr("BANK NAME", item?.bankName)}
                  {tableTr("ACCOUNT NAME", item?.accountName)}
                  {tableTr("ACCOUNT NUMBER", item?.accountNumber)}
                  {tableTr("IFSC CODE", item?.ifscCode)}
                  {tableTr("BRANCH NAME", item?.branchName)}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )
    })
  }
  return (
    <>
      <div className="page-wrapper">
        <div className="main-cover">
          <div className="container">
            <PageTitle title="Bank Details" />
            <div className="row">
              {renderData()}
            </div>
          </div>
        </div>
      </div>

    </>
  )
}

export default Bank_Details