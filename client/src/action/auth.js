import * as api from "../Api";
import { setcurrentuser } from "./currentuser";
export const login = (authdata) => async (dispatch) => {
  try {
    const { data } = await api.login(authdata);

    localStorage.setItem("Theme", data.theme);
    localStorage.setItem("OtpMethod", data.otpMethod);
    localStorage.setItem("Profile", JSON.stringify(data));

    dispatch({ type: "AUTH", data });
    useEffect(() => {
      const token = currentuser?.token;

      if (token) {
        const decodetoken = jwtDecode(token);
        if (decodetoken.exp * 1000 < new Date().getTime()) {
          logout();
        }
      }

      dispatch(setcurrentuser(JSON.parse(localStorage.getItem("Profile"))));

      const theme = localStorage.getItem("Theme");
      if (theme === "white") {
        document.body.classList.add("light-theme");
        document.body.classList.remove("dark-theme");
      } else {
        document.body.classList.add("dark-theme");
        document.body.classList.remove("light-theme");
      }
    }, [currentuser?.token, dispatch]);
  } catch (error) {
    alert(error?.response?.data?.message || "Login failed");
  }
};
