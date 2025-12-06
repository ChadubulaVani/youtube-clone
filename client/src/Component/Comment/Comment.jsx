import React, { useState } from "react";
import "./Comment.css";
import Displaycomment from "./Displaycomment";
import { useSelector, useDispatch } from "react-redux";
import { postcomment } from "../../action/comment";

const Comment = ({ videoid }) => {
  const dispatch = useDispatch();
  const [commenttext, setcommentext] = useState("");

  const currentuser = useSelector((state) => state.currentuserreducer);
  const commentlist = useSelector((state) => state.commentreducer);

  const invalidCharRegex = /[~`!@#$%^&*()+=\[\]{}|\\:;"'<>,/?]/;

  const handleonsubmit = (e) => {
    e.preventDefault();

    if (!currentuser) return alert("Please login to comment");
    if (!commenttext.trim()) return alert("Type your comment!");
    if (invalidCharRegex.test(commenttext))
      return alert("Special characters are not allowed.");

    dispatch(
      postcomment({
        videoid: videoid,
        userid: currentuser?.result?._id,
        commentbody: commenttext,
        usercommented: currentuser?.result?.name,
      })
    );

    setcommentext("");
  };

  const safeComments = Array.isArray(commentlist?.data) ? commentlist.data : [];

  return (
    <>
      {/* ADD COMMENT INPUT */}
      <form className="comments_sub_form_comments" onSubmit={handleonsubmit}>
        <input
          type="text"
          onChange={(e) => setcommentext(e.target.value)}
          placeholder="add comment..."
          value={commenttext}
          className="comment_ibox"
        />
        <input type="submit" value="add" className="comment_add_btn_comments" />
      </form>

      {/* DISPLAY COMMENTS */}
      <div className="display_comment_container">
        {safeComments
          .filter((q) => q?.videoid === videoid)
          .map((m) => (
            <Displaycomment
              key={m._id}
              cid={m._id}
              userid={m.userid}
              commentbody={m.commentbody}
              commenton={m.commenton}
              usercommented={m.usercommented}
              city={m.city}
              detectedLanguage={m.detectedLanguage}
              likes={m.likes}
              dislikes={m.dislikes}
            />
          ))}
      </div>
    </>
  );
};

export default Comment;
