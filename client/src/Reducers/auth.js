const authreducer = (state = { data: null }, action) => {
  switch (action.type) {
    case "AUTH":
      localStorage.setItem("Profile", JSON.stringify({ ...action?.data }));
      return { ...state, data: action?.data };

    case "UPGRADE_PLAN":
      const updatedUser = { ...state.data, plan: action?.plan };
      localStorage.setItem("Profile", JSON.stringify(updatedUser));
      return { ...state, data: updatedUser };

    default:
      return state;
  }
};

export default authreducer;
