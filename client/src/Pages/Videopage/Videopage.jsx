import React, { useEffect, useRef } from "react";
import "./Videopage.css";
import moment from "moment";
import Likewatchlatersavebtn from "./Likewatchlatersavebtn";
import { useParams, Link } from "react-router-dom";
import Comment from "../../Component/Comment/Comment";
import { viewvideo } from "../../action/video";
import { addtohistory } from "../../action/history";
import { useSelector, useDispatch } from "react-redux";
import { downloadVideoAction } from "../../action/download";

const Videopage = () => {
  const { vid } = useParams();
  const dispatch = useDispatch();

  const vids = useSelector((state) => state.videoreducer);
  const currentuser = useSelector((state) => state.currentuserreducer);

  const vv = vids?.data?.find?.((q) => q._id === vid) || null;
  const videoRef = useRef(null);
  const containerRef = useRef(null);
  const commentsRef = useRef(null);

  const limits = { free: 5, bronze: 7, silver: 10, gold: -1 };

  const handleDownload = () => {
    if (!currentuser) return alert("Please login first");
    dispatch(downloadVideoAction(vid));
  };

  const handleviews = () => {
    dispatch(viewvideo({ id: vid }));
  };

  const handlehistory = () => {
    if (!currentuser) return;
    dispatch(addtohistory({ videoid: vid, viewer: currentuser?.result?._id }));
  };

  useEffect(() => {
    if (!vv || !videoRef.current) return;

    if (currentuser) handlehistory();
    handleviews();

    const userPlan = currentuser?.result?.plan || "free";
    const maxTime = limits[userPlan] === -1 ? null : limits[userPlan] * 60;
    const video = videoRef.current;

    if (maxTime) {
      const interval = setInterval(() => {
        if (video.currentTime >= maxTime) {
          video.pause();
          alert(
            `⛔ Your ${userPlan.toUpperCase()} plan allows only ${
              limits[userPlan]
            } mins of watch time.`
          );
        }
      }, 1000);

      return () => clearInterval(interval);
    }
  }, [currentuser, vv]);

  useEffect(() => {
    const container = containerRef.current;
    const video = videoRef.current;
    const comments = commentsRef.current;
    if (!container || !video) return;

    let tapCount = 0;
    let tapTimer = null;

    const showTapIndicator = (x, y, text) => {
      const indicator = document.createElement("div");
      indicator.className = "tap-indicator";
      indicator.style.left = `${x}px`;
      indicator.style.top = `${y}px`;
      indicator.innerText = text;
      container.appendChild(indicator);
      setTimeout(() => indicator.remove(), 700);
    };

    const handleTap = (e) => {
      const rect = container.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const width = rect.width;

      const area =
        x < width / 3 ? "left" : x > (2 * width) / 3 ? "right" : "middle";
      tapCount++;

      if (tapTimer) clearTimeout(tapTimer);

      tapTimer = setTimeout(() => {
        handleGesture(tapCount, area, x, y);
        tapCount = 0;
      }, 300);
    };

    const handleGesture = (count, area, x, y) => {
      if (count === 1 && area === "middle") {
        if (video.paused) video.play().catch(() => {});
        else video.pause();
        showTapIndicator(x, y, video.paused ? "Paused" : "Playing");
      } else if (count === 2) {
        if (area === "right") {
          video.currentTime += 10;
          showTapIndicator(x, y, "+10s");
        } else if (area === "left") {
          video.currentTime -= 10;
          showTapIndicator(x, y, "-10s");
        }
      } else if (count === 3) {
        if (area === "middle") {
          playNextVideo();
          showTapIndicator(x, y, "Next Video");
        } else if (area === "right") {
          showTapIndicator(x, y, "Redirecting...");
          setTimeout(() => (window.location.href = "/"), 300);
        } else if (area === "left") {
          toggleComments();
          showTapIndicator(x, y, "Comments");
        }
      }
    };

    const playNextVideo = () => {
      if (!vids?.data || vids.data.length === 0) return;

      const currentIndex = vids.data.findIndex((v) => v._id === vid);
      if (currentIndex === -1) return;

      const nextIndex = (currentIndex + 1) % vids.data.length;
      const nextVideo = vids.data[nextIndex];

      video.pause();
      video.src = `http://localhost:5000/${nextVideo.filepath}`;
      video.load();
      video.play().catch(() => {});

      window.history.pushState({}, "", `/video/${nextVideo._id}`);
    };

    const toggleComments = () => {
      if (!comments) return;
      comments.style.display =
        comments.style.display === "none" ? "block" : "none";
    };

    container.addEventListener("click", handleTap);
    container.addEventListener("touchend", handleTap);

    return () => {
      if (container) {
        container.removeEventListener("click", handleTap);
        container.removeEventListener("touchend", handleTap);
      }
    };
  }, [vid, vids]);

  if (!vv)
    return (
      <h2 style={{ textAlign: "center", marginTop: "50px" }}>
        Loading video...
      </h2>
    );

  return (
    <div className="container_videoPage">
      <div className="container2_videoPage">
        <div className="video_display_screen_videoPage" ref={containerRef}>
          <video
            ref={videoRef}
            src={`http://localhost:5000/${vv?.filepath}`}
            className="video_ShowVideo_videoPage"
            controls
          ></video>

          <div className="video_details_videoPage">
            <div className="video_btns_title_VideoPage_cont">
              <p className="video_title_VideoPage">{vv?.videotitle}</p>
              {currentuser?.plan === "free" && (
                <button
                  style={{
                    margin: "10px",
                    padding: "5px 10px",
                    background: "#f0ad4e",
                    color: "white",
                    border: "none",
                    borderRadius: "4px",
                  }}
                  onClick={() => (window.location.href = "/upgrade-plan")}
                >
                  Upgrade Plan
                </button>
              )}

              <div className="views_date_btns_VideoPage">
                <div className="views_videoPage">
                  {vv?.views} views <div className="dot"></div>{" "}
                  {moment(vv?.createdAt).fromNow()}
                </div>

                <Likewatchlatersavebtn vv={vv} vid={vid} />
                <button className="download_btn" onClick={handleDownload}>
                  ⬇ Download
                </button>
              </div>
            </div>

            <Link to={"/"} className="chanel_details_videoPage">
              <b className="chanel_logo_videoPage">
                <p className="chanel_name_videoPage">{vv?.uploader}</p>
              </b>
              <p className="chanel_name_videoPage">{vv?.uploader}</p>
            </Link>

            <div className="comments_VideoPage" ref={commentsRef}>
              <h2>
                <u>Comments</u>
              </h2>
              <Comment videoid={vv._id} />
            </div>
          </div>
        </div>
        <div className="moreVideoBar">More videos</div>
      </div>
    </div>
  );
};

export default Videopage;
