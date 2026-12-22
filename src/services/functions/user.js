import { axiosInstance } from "../api";

function rejectApiError(err, fallback) {
  const data = err.response?.data;
  const apiMessage =
    (typeof data === "string" && data.trim()) ||
    data?.message ||
    data?.error ||
    data?.msg ||
    null;

  if (!err.response) {
    throw new Error("Network error. Please check your connection.");
  }

  const error = new Error(apiMessage || fallback);
  error.response = err.response;
  throw error;
}


export const signIn = async ({ email, password, latitude, longitude, location }) => {
  try {
    const res = await axiosInstance.post("/employee/login", {
      email,
      password,
      latitude,
      longitude,
      location,
    });

    return res.data;
  } catch (err) {
    console.log("error from signIn----->>>", err);
    const data = err.response?.data;
    const apiMessage =
      (typeof data === "string" && data.trim()) ||
      data?.message ||
      data?.error ||
      data?.msg ||
      null;

    if (!err.response) {
      throw new Error("Network error. Please check your connection.");
    }

    const error = new Error(apiMessage || "Login failed. Please try again.");
    error.response = err.response;
    throw error;
  }
};


export const setupAuthenticator = async ({ email, password, latitude, longitude }) => {
  try {
    const res = await axiosInstance.post("/employee/authenticator/setup", {
      email,
      password,
      latitude,
      longitude,
    });
    return res.data;
  } catch (err) {
    console.log("error from setupAuthenticator----->>>", err);
    rejectApiError(err, "Could not start authenticator setup.");
  }
};

export const confirmAuthenticator = async ({ setupToken, code, latitude, longitude }) => {
  try {
    const res = await axiosInstance.post("/employee/authenticator/confirm", {
      setupToken,
      code,
      latitude,
      longitude,
    });
    return res.data;
  } catch (err) {
    console.log("error from confirmAuthenticator----->>>", err);
    rejectApiError(err, "Could not confirm the authenticator code.");
  }
};

export const verifyAuthenticator = async ({ mfaToken, code }) => {
  try {
    const res = await axiosInstance.post("/employee/login/authenticator", {
      mfaToken,
      code,
    });
    return res.data;
  } catch (err) {
    console.log("error from verifyAuthenticator----->>>", err);
    rejectApiError(err, "Could not verify the authenticator code.");
  }
};

export const getProfile = async () => {
  try {
    const res = await axiosInstance.get("/employee/profile");
    if (res.status === 200) {
      return res.data;
    }
  } catch (err) {
    console.log("error from getProfile----->>>", err);
    if (err.response && err.response.stats === 401) {
      throw new Error("Not authorized");
    }
    throw new Error(err.response?.data?.message || "An error occurred");
  }
};

export const logout = async () => {
  try {
    const res = await axiosInstance.post("/employee/logout");
    return res.data;
  } catch (err) {
    console.log("error from logout----->>>", err);
    throw new Error(err.message);
  }
};

export const changePassword = async ({ email, newPassword }) => {
  try {
    const res = await axiosInstance.put("/employee/change-password", {
      email,
      newpassword: newPassword,
    });
    return res.data;
  } catch (err) {
    console.log("error from changePassword----->>>", err);
    throw new Error(err.response?.data?.message || "Failed to change password");
  }
};

export const applyLeave = async (leaveData) => {
  try {
    const res = await axiosInstance.post("/employee/apply-leave", leaveData);
    return res.data;
  } catch (err) {
    console.log("error from applyLeave----->>>", err);
    throw new Error(err.response?.data?.message || "Failed to apply leave");
  }
};

export const getEmployeeTeamWis = async () => {
  try {
    const res = await axiosInstance.get("/employee/get-employee-team-wise");
    return res.data;
  } catch (err) {
    console.log("error from getEmployeeTeamWise----->>>", err);
    throw new Error(
      err.response?.data?.message || "Failed to fetch employee team data"
    );
  }
};
