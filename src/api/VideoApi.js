import axios from "axios"

const API = axios.create({
  baseURL: "https://server.virtuspay.in/api"
})

export default API