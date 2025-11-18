import axios from 'axios';

const API_URL = 'http://localhost:5000/api/items';
const SAVE_LIKE_URL = 'http://localhost:5000/api/saveLike';

export const getItems = async () => {
    try {
        // Pass the addressId as a query parameter
        const response = await fetch(`http://localhost:5000/api/items?address`, {
            method: "GET",
            headers: {
                "Content-Type": "application/json",
            },
        });

        const data = await response.json();
        return data;

    } catch (error) {
        console.error("Error adding item:", error);
    }
};

export const getNfts = async () => {
    try {
        debugger;
        // Pass the addressId as a query parameter
        const response = await fetch(`http://localhost:5000/api/getnftData`, {
            method: "GET",
            headers: {
                "Content-Type": "application/json",
            },
        });

        const data = await response.json();
        return data;

    } catch (error) {
        console.error("Error adding item:", error);
    }
};



export const addItem = async (item) => {
    debugger;
    try {
        const response = await fetch("http://localhost:5000/api/saveLike", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(item),
        });

        const data = await response.json(); // Parse the JSON response
        console.log(data); // Log the response data
        return data;

    } catch (error) {
        console.error("Error adding item:", error);
    }
};

export const addNftData = async (item) => {
    debugger;
    try {
        const response = await fetch("http://localhost:5000/api/saveNftData", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(item),
        });

        const data = await response.json(); // Parse the JSON response
        console.log(data); // Log the response data
        return data;

    } catch (error) {
        console.error("Error adding item:", error);
    }
};
