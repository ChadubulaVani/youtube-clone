const commentreducer = (state = { data: [] }, action) => {
  switch (action.type) {
    case "FETCH_COMMENTS":
      return { ...state, data: action.payload.data };

    case "ADD_COMMENT":
      return { ...state, data: [...state.data, action.payload] };

    case "UPDATE_COMMENT":
      return {
        ...state,
        data: state.data.map((c) =>
          c._id === action.payload._id ? action.payload : c
        ),
      };

    case "DELETE_COMMENT":
      return {
        ...state,
        data: state.data.filter((c) => c._id !== action.payload),
      };

    default:
      return state;
  }
};

export default commentreducer;
