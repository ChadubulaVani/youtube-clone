import React, { useState, useEffect } from "react";
import logo from "./logo.ico";
import "./Navbar.css";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { RiVideoAddLine } from "react-icons/ri";
import { IoMdNotificationsOutline } from "react-icons/io";
import { BiUserCircle } from "react-icons/bi";
import { MdVideoCall } from "react-icons/md";
import Searchbar from "./Searchbar/Searchbar";
import Auth from "../../Pages/Auth/Auth";
import axios from "axios";
import { login } from "../../action/auth";
import { useGoogleLogin, googleLogout } from "@react-oauth/google";
import { setcurrentuser } from "../../action/currentuser";
import { jwtDecode } from "jwt-decode";

const Navbar = ({ toggledrawer, seteditcreatechanelbtn }) => {
  const [authbtn, setauthbtn] = useState(false);
  const [user, setuser] = useState(null);
  const [profile, setprofile] = useState({});
  const dispatch = useDispatch();

  const currentuser = useSelector((state) => state.currentuserreducer);

  const successlogin = async () => {
    if (profile?.email) {
      await dispatch(login({ email: profile.email }));

      const otpMethod = localStorage.getItem("OtpMethod");

      if (otpMethod === "email") {
        window.location.href = "/email-otp";
      } else {
        window.location.href = "/mobile-otp";
      }
    }
  };

  const google_login = useGoogleLogin({
    onSuccess: (tokenResponse) => setuser(tokenResponse),
    onError: (error) => console.log("Login Failed", error),
  });

  // Fetch profile after google login
  useEffect(() => {
    if (user) {
      axios
        .get(
          `https://www.googleapis.com/oauth2/v1/userinfo?access_token=${user.access_token}`,
          {
            headers: {
              Authorization: `Bearer ${user.access_token}`,
              Accept: "application/json",
            },
          }
        )
        .then((res) => {
          setprofile(res.data);
        });
    }
  }, [user]);

  useEffect(() => {
    if (profile?.email) {
      successlogin();
    }
  }, [profile]);

  const logout = () => {
    dispatch(setcurrentuser(null));
    googleLogout();
    localStorage.clear();
  };

  useEffect(() => {
    const token = currentuser?.token;
    if (token) {
      const decodetoken = jwtDecode(token);
      if (decodetoken.exp * 1000 < new Date().getTime()) {
        logout();
      }
    }
    dispatch(setcurrentuser(JSON.parse(localStorage.getItem("Profile"))));
  }, [currentuser?.token, dispatch]);

  return (
    <>
      <div className="Container_Navbar">
        <div className="Burger_Logo_Navbar">
          <div className="burger" onClick={() => toggledrawer()}>
            <p></p>
            <p></p>
            <p></p>
          </div>
          <Link to={"/"} className="logo_div_Navbar">
            <img src={logo} alt="" />
            <p className="logo_title_navbar">Your-Tube</p>
          </Link>
        </div>

        <Searchbar />

        {/* Video Call Button */}
        <MdVideoCall
          size={26}
          className="vid_bell_Navbar"
          onClick={() => (window.location.href = "/call")}
          title="Start Video Call"
        />

        <div className="apps_Box">
          {Array(9)
            .fill(0)
            .map((_, i) => (
              <p className="appBox" key={i}></p>
            ))}
        </div>

        <IoMdNotificationsOutline size={22} className={"vid_bell_Navbar"} />

        <div className="Auth_cont_Navbar">
          {currentuser ? (
            <div
              className="Chanel_logo_App"
              onClick={() => setauthbtn((prev) => !prev)}
            >
              <p className="fstChar_logo_App">
                {currentuser?.result?.name
                  ? currentuser.result.name[0].toUpperCase()
                  : currentuser?.result?.email[0].toUpperCase()}
              </p>
            </div>
          ) : (
            <p className="Auth_Btn" onClick={() => google_login()}>
              <BiUserCircle size={22} />
              <b>Sign in</b>
            </p>
          )}
        </div>
      </div>

      {authbtn && (
        <Auth
          seteditcreatechanelbtn={seteditcreatechanelbtn}
          setauthbtn={setauthbtn}
          user={currentuser}
        />
      )}
    </>
  );
};

export default Navbar;
