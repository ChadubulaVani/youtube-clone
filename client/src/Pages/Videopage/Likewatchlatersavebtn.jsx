import React, { useEffect, useState } from "react";
import { BsThreeDots } from "react-icons/bs";
import {
  AiFillDislike,
  AiFillLike,
  AiOutlineDislike,
  AiOutlineLike,
} from "react-icons/ai";
import { MdPlaylistAddCheck } from "react-icons/md";
import {
  RiHeartAddFill,
  RiPlayListAddFill,
  RiShareForwardLine,
} from "react-icons/ri";
import "./Likewatchlatersavebtn.css";
import { useSelector, useDispatch } from "react-redux";
import { likevideo } from "../../action/video";
import { addtolikedvideo, deletelikedvideo } from "../../action/likedvideo";
import { addtowatchlater, deletewatchlater } from "../../action/watchlater";

const Likewatchlatersavebtn = ({ vv, vid }) => {
  const dispatch = useDispatch();

  const [savevideo, setsavevideo] = useState(false);
  const [dislikebtn, setdislikebtn] = useState(false);
  const [likebtn, setlikebtn] = useState(false);

  const currentuser = useSelector((state) => state.currentuserreducer);
  const likedvideolist = useSelector((state) => state.likedvideoreducer);
  const watchlaterlist = useSelector((state) => state.watchlaterreducer);

  const userId = currentuser?.result?._id;

  useEffect(() => {
    if (!userId) return; // user not logged in

    // Check LIKE button
    const isLiked = likedvideolist?.data?.some(
      (q) => q.videoid === vid && q.viewer === userId
    );
    setlikebtn(!!isLiked);

    // Check SAVE button
    const isSaved = watchlaterlist?.data?.some(
      (q) => q.videoid === vid && q.viewer === userId
    );
    setsavevideo(!!isSaved);
  }, [likedvideolist, watchlaterlist, userId, vid]);

  const togglesavedvideo = () => {
    if (!userId) return alert("Please login to save video");

    if (savevideo) {
      setsavevideo(false);
      dispatch(deletewatchlater({ videoid: vid, viewer: userId }));
    } else {
      setsavevideo(true);
      dispatch(addtowatchlater({ videoid: vid, viewer: userId }));
    }
  };

  const togglelikevideo = (e, lk) => {
    if (!userId) return alert("Please login to like video");

    if (likebtn) {
      setlikebtn(false);
      dispatch(likevideo({ id: vid, Like: lk - 1 }));
      dispatch(deletelikedvideo({ videoid: vid, viewer: userId }));
    } else {
      setlikebtn(true);
      dispatch(likevideo({ id: vid, Like: lk + 1 }));
      dispatch(addtolikedvideo({ videoid: vid, viewer: userId }));
      setdislikebtn(false);
    }
  };

  const toggledislikevideo = (e, lk) => {
    if (!userId) return alert("Please login to dislike video");

    if (dislikebtn) {
      setdislikebtn(false);
    } else {
      setdislikebtn(true);

      if (likebtn) {
        dispatch(likevideo({ id: vid, Like: lk - 1 }));
        dispatch(deletelikedvideo({ videoid: vid, viewer: userId }));
      }

      setlikebtn(false);
    }
  };

  return (
    <div className="btns_cont_videoPage">
      <div className="btn_VideoPage">
        <BsThreeDots />
      </div>

      <div className="btn_VideoPage">
        {/* LIKE */}
        <div
          className="like_videoPage"
          onClick={(e) => togglelikevideo(e, vv?.Like)}
        >
          {likebtn ? (
            <AiFillLike size={22} className="btns_videoPage" />
          ) : (
            <AiOutlineLike size={22} className="btns_videoPage" />
          )}
          <b>{vv?.Like}</b>
        </div>

        {/* DISLIKE */}
        <div
          className="like_videoPage"
          onClick={(e) => toggledislikevideo(e, vv?.Like)}
        >
          {dislikebtn ? (
            <AiFillDislike size={22} className="btns_videoPage" />
          ) : (
            <AiOutlineDislike size={22} className="btns_videoPage" />
          )}
          <b>DISLIKE</b>
        </div>

        {/* SAVE */}
        <div className="like_videoPage" onClick={togglesavedvideo}>
          {savevideo ? (
            <>
              <MdPlaylistAddCheck size={22} className="btns_videoPage" />
              <b>Saved</b>
            </>
          ) : (
            <>
              <RiPlayListAddFill size={22} className="btns_videoPage" />
              <b>Save</b>
            </>
          )}
        </div>

        {/* THANKS */}
        <div className="like_videoPage">
          <RiHeartAddFill size={22} className="btns_videoPage" />
          <b>Thanks</b>
        </div>

        {/* SHARE */}
        <div className="like_videoPage">
          <RiShareForwardLine size={22} className="btns_videoPage" />
          <b>Share</b>
        </div>
      </div>
    </div>
  );
};

export default Likewatchlatersavebtn;
