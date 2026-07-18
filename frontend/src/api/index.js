import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000",
  timeout: 20000
});

export const generateHeadline = (topic, language = "en") => api.post("/api/headlines/generate", { topic, language });
export const saveScore = (data) => api.post("/api/scores", data);
export const getLeaderboard = () => api.get("/api/scores/leaderboard");

export default api;
