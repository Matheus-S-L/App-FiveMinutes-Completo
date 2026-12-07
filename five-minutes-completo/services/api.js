import axios from "axios";

const api = axios.create({
  baseURL: "https://wdemtkkwojkfnihcwskl.supabase.co/rest/v1",
  headers: {
    "apikey": "sb_publishable_8msDJqAev6Qdil7yA9i1bg_rqVUNO72",
    "Authorization": "Bearer sb_publishable_8msDJqAev6Qdil7yA9i1bg_rqVUNO72",
    "Content-Type": "application/json",
    "Prefer": "return=representation"
  }
});

export default api;