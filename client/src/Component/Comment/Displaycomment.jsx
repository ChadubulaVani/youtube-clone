import React, { useState } from "react";
import "./Comment.css";
import moment from "moment";
import { useSelector, useDispatch } from "react-redux";
import {
  editcomment,
  deletecomment,
  likeComment,
  dislikeComment,
  translateComment,
} from "../../action/comment";

const Displaycomment = ({
  cid,
  commentbody,
  userid,
  commenton,
  usercommented,
  city = "Unknown",
  detectedLanguage = "unknown",
  likes = [],
  dislikes = [],
}) => {
  const [edit, setEdit] = useState(false);
  const [cmtnody, setCommentBody] = useState("");
  const [cmtid, setCommentId] = useState("");
  const [translated, setTranslated] = useState(null);

  const dispatch = useDispatch();
  const currentuser = useSelector((state) => state.currentuserreducer);

  const handleEdit = (ctid, ctbdy) => {
    setEdit(true);
    setCommentId(ctid);
    setCommentBody(ctbdy);
  };

  const handleOnSubmit = (e) => {
    e.preventDefault();
    if (!cmtnody.trim()) {
      alert("Type your comment");
      return;
    }

    dispatch(editcomment({ id: cmtid, commentbody: cmtnody }));
    setCommentBody("");
    setEdit(false);
  };

  const handleDel = (id) => {
    if (window.confirm("Are you sure you want to delete this comment?")) {
      dispatch(deletecomment(id));
    }
  };

  const handleLike = () => {
    if (!currentuser) return alert("Please login to like");
    dispatch(likeComment(cid, currentuser.result._id));
  };

  const handleDislike = () => {
    if (!currentuser) return alert("Please login to dislike");
    dispatch(dislikeComment(cid, currentuser.result._id));
  };
  const handleTranslate = async (toLang) => {
    const res = await dispatch(translateComment(commentbody, toLang));
    if (res?.translatedText) setTranslated(res.translatedText);
  };

  return (
    <div className="comment_card">
      {edit ? (
        <form className="comments_sub_form_comments" onSubmit={handleOnSubmit}>
          <input
            type="text"
            value={cmtnody}
            onChange={(e) => setCommentBody(e.target.value)}
            placeholder="Edit comment..."
            className="comment_ibox"
          />
          <input
            type="submit"
            value="Update"
            className="comment_add_btn_comments"
          />
        </form>
      ) : (
        <p className="comment_body">{translated || commentbody}</p>
      )}

      <p className="usercommented">
        - {usercommented} • {city} • {moment(commenton).fromNow()}
      </p>

      <div className="comment_actions">
        <button onClick={handleLike}>👍 {likes.length}</button>
        <button onClick={handleDislike}>👎 {dislikes.length}</button>
        <button onClick={() => handleTranslate("en")}>Translate EN</button>
        <button onClick={() => handleTranslate("hi")}>Translate HI</button>
      </div>

      {currentuser?.result?._id === userid && (
        <p className="EditDel_DisplayComment">
          <i onClick={() => handleEdit(cid, commentbody)}>Edit</i>
          <i onClick={() => handleDel(cid)}>Delete</i>
        </p>
      )}
    </div>
  );
};

export default Displaycomment;
