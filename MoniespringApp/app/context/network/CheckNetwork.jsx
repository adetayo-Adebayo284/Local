import axios from "axios";

export const CheckNetworkAccess = async () => {
  try {
    const response = await axios.get("https://fra.cloud.appwrite.io/v1", {
      timeout: 3000,
    });
    return response.status === 200;
  } catch (error) {
    return false;
  }
};
