import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:5000/api"
});

export const predictEmotion = (image) =>
  API.post("/predict", { image });

export const saveSession = (data, token) =>
  API.post("/session/save", data, {
    headers: { Authorization: token }
  });

export const getSessions = (token) =>
  API.get("/session", {
    headers: { Authorization: token }
  });
export const register = (data) =>
  API.post("/auth/register", data);

export const login = (data) =>
  API.post("/auth/login", data);
export default API;