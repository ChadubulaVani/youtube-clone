import React, { useEffect, useState } from "react";
import "./App.css";
import Navbar from "./Component/Navbar/Navbar";
import { useDispatch } from "react-redux";
import Allroutes from "./Allroutes";
import { BrowserRouter as Router } from "react-router-dom";

import Drawersliderbar from "./Component/Leftsidebar/Drawersliderbar";
import Createeditchannel from "./Pages/Channel/Createeditchannel";
import Videoupload from "./Pages/Videoupload/Videoupload";

import { fetchallchannel } from "./action/channeluser";
import { getallvideo } from "./action/video";
import { fetchComments } from "./action/comment";
import { getallhistory } from "./action/history";
import { getalllikedvideo } from "./action/likedvideo";
import { getallwatchlater } from "./action/watchlater";

function App() {
  const dispatch = useDispatch();
  useEffect(() => {
    const SOUTH_STATES = [
      "Tamil Nadu",
      "Kerala",
      "Karnataka",
      "Andhra Pradesh",
      "Telangana",
    ];

    async function applyTheme() {
      try {
        const res = await fetch("https://ipapi.co/json");
        const data = await res.json();

        const userState = data.region;
        const currentHour = new Date().getHours();

        const isSouthState = SOUTH_STATES.includes(userState);
        const isBetween10to12 = currentHour >= 10 && currentHour < 12;

        const shouldBeWhite = isSouthState && isBetween10to12;

        if (shouldBeWhite) {
          document.body.classList.add("light-theme");
        } else {
          document.body.classList.remove("light-theme");
        }
      } catch (error) {
        console.log("Location API failed:", error);
      }
    }

    applyTheme();
  }, []);

  useEffect(() => {
    dispatch(fetchallchannel());
    dispatch(getallvideo());
    dispatch(fetchComments());
    dispatch(getallhistory());
    dispatch(getalllikedvideo());
    dispatch(getallwatchlater());
  }, [dispatch]);

  const [toggledrawersidebar, settogledrawersidebar] = useState({
    display: "none",
  });
  const [editcreatechanelbtn, seteditcreatechanelbtn] = useState(false);
  const [videouploadpage, setvideouploadpage] = useState(false);

  const toggledrawer = () => {
    settogledrawersidebar((prev) => ({
      display: prev.display === "none" ? "flex" : "none",
    }));
  };

  return (
    <Router>
      {videouploadpage && (
        <Videoupload setvideouploadpage={setvideouploadpage} />
      )}
      {editcreatechanelbtn && (
        <Createeditchannel seteditcreatechanelbtn={seteditcreatechanelbtn} />
      )}

      <Navbar
        seteditcreatechanelbtn={seteditcreatechanelbtn}
        toggledrawer={toggledrawer}
      />
      <Drawersliderbar
        toggledraw={toggledrawer}
        toggledrawersidebar={toggledrawersidebar}
      />

      <Allroutes
        seteditcreatechanelbtn={seteditcreatechanelbtn}
        setvideouploadpage={setvideouploadpage}
      />
    </Router>
  );
}

export default App;
