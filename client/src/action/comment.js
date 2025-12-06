import axios from "axios";

const API = axios.create({
  baseURL: process.env.REACT_APP_API || "http://localhost:5000",
});
// FETCH COMMENTS
export const fetchComments = () => async (dispatch) => {
  try {
    const { data } = await API.get("/comment/get");
    dispatch({ type: "FETCH_COMMENTS", payload: data });
    return data;
  } catch (error) {
    console.error(error);
  }
};
// POST COMMENT
export const postcomment = (commentData) => async (dispatch) => {
  try {
    const profile = JSON.parse(localStorage.getItem("Profile"));
    const token = profile?.token;

    const config = token
      ? { headers: { Authorization: `Bearer ${token}` } }
      : {};

    const { data } = await API.post("/comment/post", commentData, config);

    dispatch({ type: "ADD_COMMENT", payload: data.comment });
    dispatch(fetchComments());

    return data;
  } catch (error) {
    console.error(error);
    alert(error?.response?.data?.error || "Could not post comment");
  }
};
// EDIT COMMENT
export const editcomment =
  ({ id, commentbody }) =>
  async (dispatch) => {
    try {
      const profile = JSON.parse(localStorage.getItem("Profile"));
      const token = profile?.token;

      const config = token
        ? { headers: { Authorization: `Bearer ${token}` } }
        : {};

      const { data } = await API.patch(
        `/comment/edit/${id}`,
        { commentbody },
        config
      );
      dispatch({ type: "UPDATE_COMMENT", payload: data });
      dispatch(fetchComments());
      return data;
    } catch (error) {
      console.error(error);
      alert(error?.response?.data?.error || "Could not edit comment");
    }
  };
// DELETE COMMENT
export const deletecomment = (id) => async (dispatch) => {
  try {
    const profile = JSON.parse(localStorage.getItem("Profile"));
    const token = profile?.token;

    const config = token
      ? { headers: { Authorization: `Bearer ${token}` } }
      : {};

    await API.delete(`/comment/delete/${id}`, config);
    dispatch({ type: "DELETE_COMMENT", payload: id });
    dispatch(fetchComments());
  } catch (error) {
    console.error(error);
    alert(error?.response?.data?.error || "Could not delete comment");
  }
};
// LIKE COMMENT
export const likeComment = (id, userId) => async (dispatch) => {
  try {
    const profile = JSON.parse(localStorage.getItem("Profile"));
    const token = profile?.token;

    const config = token
      ? { headers: { Authorization: `Bearer ${token}` } }
      : {};

    await API.post(`/comment/like/${id}`, { userId }, config);
    dispatch(fetchComments());
  } catch (error) {
    console.error(error);
  }
};
// DISLIKE COMMENT
export const dislikeComment = (id, userId) => async (dispatch) => {
  try {
    const profile = JSON.parse(localStorage.getItem("Profile"));
    const token = profile?.token;

    const config = token
      ? { headers: { Authorization: `Bearer ${token}` } }
      : {};

    const res = await API.post(`/comment/dislike/${id}`, { userId }, config);
    dispatch(fetchComments());
    return res.data;
  } catch (error) {
    console.error(error);
  }
};
// TRANSLATE COMMENT
export const translateComment = (text, to) => async () => {
  try {
    const { data } = await API.post("/comment/translate", { text, to });
    return data;
  } catch (error) {
    console.error(error);
    alert("Translation failed");
  }
};
