import { useEffect, useState } from "react";
import { DatePicker, Skeleton } from "antd";
import dayjs from "dayjs";
import { CommonButton, EmptyRecord, PageTitle } from "../../../../components/ReUseComponent";
import { API_ENDPOINT, PROJECT_NAME } from "../../../../Config";
import { get } from "../../../../services/api";

const { RangePicker } = DatePicker;

const Update = () => {
  const [loadSeleton, setLoadSeleton] = useState(false);
  const [loading, setLoading] = useState(false);
  const [dates, setDates] = useState([dayjs(), dayjs()]);
  const [data, setData] = useState([]);

  const getDateFormte = (d) => {
    return dayjs(d).format("DD-MM-YYYY").split("-").join("/")
  }

  const getData = async (buttonSearch) => {
    if (buttonSearch) {
      setLoading(true)
    } else {
      setLoadSeleton(true)
    }
    try {
      const fromDate = getDateFormte(dates?.[0]) ?? ""
      const toDate = getDateFormte(dates?.[1]) ?? ""

      const endPoint = `${API_ENDPOINT.GET_UPDATE}?user=${PROJECT_NAME}&fromDate=${fromDate}&toDate=${toDate}`
      const res = await get(endPoint);
      setData(res.data ?? [])

    } catch (error) {
      console.log('error an', API_ENDPOINT.GET_UPDATE, error);
    } finally {
      if (buttonSearch) {
        setLoading(false)
      } else {
        setLoadSeleton(false)
      }
    }
  };

  useEffect(() => {
    getData()
  }, []);

  const renderData = () => {
    if (loadSeleton) return <Skeleton active title={{ width: "40%", }} paragraph={{ rows: 2 }} />
    if (!data.length) return <EmptyRecord title="No data found" />
    return data?.map((item) => {
      const formattedDate = dayjs(item.modifiedDate).format("DD MMMM YYYY");
      const formattedTime = dayjs(item.modifiedDate).format("HH:mm:ss");
      return (
        <div className="col-md-12 mt-4" key={item.id}>
          <div className="update-main-wrapper">
            <div id="update-box">
              <div className="update-date-header">
                <h2>
                  {formattedDate}
                  <p className="update-time">Time: {formattedTime}</p>
                </h2>
                <div className="update-title">
                  <h4>{item.title}</h4>
                  <p>{item?.description ?? 'NA'}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )
    })
  }

  return (
    <div className="main-cover">
      <div className="container">
        <PageTitle title="UPDATES" />

        <div className="d-flex justify-content-end gap-3 date-picker range-picker-wrapper">

          <RangePicker
            value={dates}
            onChange={(values) => setDates(values)}
            format="DD-MM-YYYY"
            className="custom-rangepicker"
            allowClear={false}
            disabledDate={(current) => current && current > dayjs().endOf('day')}
            getPopupContainer={(trigger) => trigger.parentNode}
            classNames={{
    popup: {
      root: "mobile-responsive-picker",
    },
  }}
          />

          <CommonButton size="medium" loadIconColor="#000" value="Search" loading={loading} onClick={() => getData(true)} />

        </div>
        {renderData()}


      </div>
    </div>
  );
};

export default Update;
