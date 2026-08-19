import axios from "axios";

const API = axios.create({
  baseURL: "https://productai-studio.onrender.com/api",
  headers: {
    "Content-Type": "application/json",
  },
});

export const generateProduct = async (productData) => {
  const response = await API.post("/products/generate", productData);
  return response.data;
};

export const getProducts = async () => {
  const response = await API.get("/products");
  return response.data;
};

export const getProductById = async (id) => {
  const response = await API.get(`/products/${id}`);
  return response.data;
};

export const updateProduct = async (id, productData) => {
  const response = await API.put(`/products/${id}`, productData);
  return response.data;
};

export const deleteProduct = async (id) => {
  const response = await API.delete(`/products/${id}`);
  return response.data;
};
