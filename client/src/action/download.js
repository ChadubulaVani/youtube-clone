import * as api from "../Api";

export const downloadVideoAction = (id) => async (dispatch) => {
  try {
    const response = await api.downloadVideo(id, {
      responseType: "blob",
    });

    const blob = new Blob([response.data]);
    const url = window.URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = `video-${id}.mp4`;
    a.click();

    window.URL.revokeObjectURL(url);

    dispatch({ type: "DOWNLOAD_SUCCESS" });
  } catch (error) {
    alert(error.response?.data?.message || "Download failed");
  }
};
