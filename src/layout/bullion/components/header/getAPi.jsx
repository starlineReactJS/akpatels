import { useEffect } from 'react'
import { get } from '../../../../services/api';
import { API_ENDPOINT, FEATURES, PROJECT_NAME } from '../../../../Config';
import { useDispatch } from 'react-redux';
import { setCategoryData } from '../../../../store/slices/userSlice';

const GetApi = ({ children }) => {
    const dispatch = useDispatch()
    const { GET_CATEGORY, GET_SUB_CATEGORY } = API_ENDPOINT;
    const { HAS_JEWELLERY, HAS_JEWELLERY_WITH_CAT_SUB } = FEATURES;

    const getCategory = async () => {
        try {
            let res = await get(GET_CATEGORY, { "user": PROJECT_NAME });
            if (!!res) {
                if (res?.isSuccess) {
                    getSubGetCategory(res?.data);
                } else {
                    setCategoryData([]);
                }
            } else {
                setCategoryData([]);
            }
        } catch (error) {
            console.log('error', error)
        }
    }

    const getSubGetCategory = async (categoryArr) => {
        try {
            let res = await get(GET_SUB_CATEGORY, { "user": PROJECT_NAME });
            if (!!res) {
                if (res?.isSuccess) {
                    let data = categoryArr?.reduce((acc, item) => {
                        if (!acc?.some(val => val?.Id === item?.Id)) {
                            acc.push({ ...item, subcategories: res?.data?.filter(val => val?.CategoryId === item?.Id) });
                        }
                        return acc;
                    }, []);
                    dispatch(setCategoryData(data));
                } else {
                    dispatch(setCategoryData([]));
                }
            } else {
                dispatch(setCategoryData([]))
            }
        } catch (error) {
            console.log('error', error)
        }
    }

    useEffect(() => {
        if (HAS_JEWELLERY && HAS_JEWELLERY_WITH_CAT_SUB) {
            getCategory()
        }
    }, []);
    return children;
}

export default GetApi