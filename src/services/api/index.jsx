import { BASE_API_URL, logOut } from "../../utils/helper";


export const post = async (endpoint, data, isFormData = false) => {
    const myHeaders = new Headers();
    const token = localStorage.getItem("token");

    if (token) {
        myHeaders.append("Authorization", `Bearer ${token}`);
    }

    if (!isFormData) {
        myHeaders.append("Content-Type", "application/json");
    }

    const requestOptions = {
        method: "POST",
        headers: myHeaders,
        body: isFormData ? data : JSON.stringify(data),
        redirect: "follow",
    };

    const url = BASE_API_URL() + endpoint;

    try {
        const response = await fetch(url, requestOptions);
        const result = await response.json();

        if (response.status === 401) {
            logOut("Session expired login again", error);
            return { code: 401, message: "Session expired, login again" };
        }

        return result;
    } catch (error) {
        console.log(`error in ${endpoint} api: `, error);
    }
};
export const get = async (endpoint, queryParams = {}, ) => {
     

    const myHeaders = new Headers();
    const token = localStorage.getItem('token');
    if (token) {
        myHeaders.append("Authorization", `Bearer ${token}`);
    }
    
    const params = new URLSearchParams(queryParams);
    const API_URL = BASE_API_URL()
     const queryString = params.toString();
    const url = queryString ? `${API_URL}${endpoint}?${queryString}` : `${API_URL}${endpoint}`;

    
    const requestOptions = {
        method: "GET",
        headers: myHeaders,
        redirect: "follow",
    };

    try {

        const response = await fetch(url, requestOptions);
        if (response.status === 401) {
            logOut("Session expired", 'error');
            return { code: 401, message: "Session expired" };
        }
        const result = await response.json();
        return result;

    } catch (error) {
        console.error(`GET API Error ${endpoint} :`, error);
    }
};
export const put = async (data, endpoint) => {
    let requestOptions;
    const myHeaders = new Headers();
    const token = localStorage.getItem('token');
    if (token) {
        myHeaders.append("Authorization", `Bearer ${token}`)
    };

    myHeaders.append("Content-Type", "application/json");
    requestOptions = {
        method: "PUT",
        headers: myHeaders,
        body: JSON.stringify(data),
        redirect: "follow",
    };
    try {
        const url = BASE_API_URL() + endpoint
        const response = await fetch(url, requestOptions);
        if (response?.status === 401) {
            logOut("Session expired", "error");
        } else {
            const result = await response.json();
            return result;
        }
    } catch (error) {
        console.log(`error in ${endpoint} api: `, error);
    }
};
export const deleteApi = async (data, endpoint) => {
    let requestOptions;
    const myHeaders = new Headers();
    const token = localStorage.getItem('token');
    if (token) {
        myHeaders.append("Authorization", `Bearer ${token}`)
    };

    myHeaders.append("Content-Type", "application/json");
    requestOptions = {
        method: "DELETE",
        headers: myHeaders,
        redirect: "follow",
    };
    try {
         const params = new URLSearchParams(data);
         const API_URL = BASE_API_URL()
         const url = `${API_URL}${endpoint}?${params.toString()}`;
        const response = await fetch(url, requestOptions);
        if (response?.status === 401) {
            logOut("Session expired", "error");
        } else {
            const result = await response.json();
            return result;
        }
    } catch (error) {
        console.log(`error in ${endpoint} api: `, error);
    }
};

