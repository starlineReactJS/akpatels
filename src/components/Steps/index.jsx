import { ConfigProvider, Steps } from 'antd'
import './style.css'
const CommonSteps = ({ current = 0, size = "small", style = {}, items = [] }) => {
    return (
        <>
            <ConfigProvider>
                <Steps
                    current={current}
                    style={style}
                    size={size}
                    items={items.map((i) => ({ title: i }))}
                />
            </ConfigProvider>
        </>
    )
}

export default CommonSteps