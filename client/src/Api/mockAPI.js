// // Simulated user/token
// import { getvideos } from "../Api";

// const mockUser = {
//   name: "John Doe",
//   email: "john@example.com",
//   token: "mocked_token_123",
// };

// // Simulated data
// const mockChannels = [
//   { id: 1, name: "Tech Channel", subscribers: 1500 },
//   { id: 2, name: "Cooking Channel", subscribers: 980 },
// ];

// const mockVideos = [
//   { id: 101, title: "Intro to React", views: 1000, likes: 50 },
//   { id: 102, title: "Node.js Crash Course", views: 1200, likes: 70 },
// ];

// const mockComments = [
//   { id: 1, videoId: 101, content: "Great video!", author: "Alice" },
//   { id: 2, videoId: 101, content: "Very helpful", author: "Bob" },
// ];

// const mockHistory = [...mockVideos];
// const mockLikedVideos = [...mockVideos];
// const mockWatchLater = [...mockVideos];

// // Auth
// export const login = (authdata) =>
//   Promise.resolve({ data: { ...mockUser, authdata } });

// export const updatechaneldata = (id, updatedata) =>
//   Promise.resolve({ data: { id, ...updatedata } });

// export const fetchallchannel = () =>
//   Promise.resolve({ data: mockChannels });

// // Video
// export const uploadvideo = (filedata, fileoption) =>
//   Promise.resolve({ data: { id: Date.now(), ...filedata } });

// export const getvideos = () =>
//   Promise.resolve({ data: mockVideos });

// export const likevideo = (id, Like) =>
//   Promise.resolve({ data: { id, Like } });

// export const viewsvideo = (id) =>
//   Promise.resolve({ data: { id, views: Math.floor(Math.random() * 1000) } });

// // Comments
// export const postcomment = (commentdata) =>
//   Promise.resolve({ data: { id: Date.now(), ...commentdata } });

// export const deletecomment = (id) =>
//   Promise.resolve({ data: { success: true, id } });

// export const editcomment = (id, commentbody) =>
//   Promise.resolve({ data: { id, commentbody } });

// export const getallcomment = () =>
//   Promise.resolve({ data: mockComments });

// // History
// export const addtohistory = (historydata) =>
//   Promise.resolve({ data: { added: true, ...historydata } });

// export const getallhistory = () =>
//   Promise.resolve({ data: mockHistory });

// export const deletehistory = (userid) =>
//   Promise.resolve({ data: { success: true, userid } });

// // Liked Videos
// export const addtolikevideo = (likedvideodata) =>
//   Promise.resolve({ data: { liked: true, ...likedvideodata } });

// export const getalllikedvideo = () =>
//   Promise.resolve({ data: mockLikedVideos });

// export const deletelikedvideo = (videoid, viewer) =>
//   Promise.resolve({ data: { deleted: true, videoid, viewer } });

// // Watch Later
// export const addtowatchlater = (watchlaterdata) =>
//   Promise.resolve({ data: { added: true, ...watchlaterdata } });

// export const getallwatchlater = () =>
//   Promise.resolve({ data: mockWatchLater });

// export const deletewatchlater = (videoid, viewer) =>
//   Promise.resolve({ data: { deleted: true, videoid, viewer } });
