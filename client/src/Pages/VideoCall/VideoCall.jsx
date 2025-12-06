// src/Pages/VideoCall/VideoCall.jsx
import React, { useEffect, useRef, useState } from "react";
import { io } from "socket.io-client";
import "./VideoCall.css";

const SIGNALING_SERVER_URL =
  process.env.REACT_APP_SIGNALING_URL || window.location.origin; // adjust if backend separate

const configuration = {
  iceServers: [
    { urls: "stun:stun.l.google.com:19302" },
    // add TURN servers for production
  ],
};

const VideoCall = () => {
  const localVideoRef = useRef(null);
  const remoteVideoRef = useRef(null);
  const pcRef = useRef(null);
  const socketRef = useRef(null);
  const localStreamRef = useRef(null);
  const remoteStreamRef = useRef(null);

  const [connectedUserId, setConnectedUserId] = useState(null);
  const [roomId, setRoomId] = useState("");
  const [inCall, setInCall] = useState(false);
  const [sharingScreen, setSharingScreen] = useState(false);
  const [recording, setRecording] = useState(false);
  const mediaRecorderRef = useRef(null);
  const recordedChunksRef = useRef([]);

  useEffect(() => {
    socketRef.current = io(SIGNALING_SERVER_URL);
    const socket = socketRef.current;

    socket.on("connect", () => {
      console.log("Connected to signaling server", socket.id);
    });

    socket.on("user-joined", (socketId) => {
      console.log("User joined room:", socketId);
      // initiate call if someone joined and we're already in room
      if (pcRef.current && socketId) {
        // create offer
        createOffer(socketId);
      }
    });

    socket.on("offer", async ({ from, offer }) => {
      console.log("Received offer from", from);
      await ensurePeerConnection(from);
      await pcRef.current.setRemoteDescription(
        new RTCSessionDescription(offer)
      );
      const answer = await pcRef.current.createAnswer();
      await pcRef.current.setLocalDescription(answer);
      socket.emit("answer", { to: from, answer });
    });

    socket.on("answer", async ({ from, answer }) => {
      console.log("Received answer from", from);
      await pcRef.current.setRemoteDescription(
        new RTCSessionDescription(answer)
      );
    });

    socket.on("ice-candidate", async ({ from, candidate }) => {
      try {
        await pcRef.current.addIceCandidate(candidate);
      } catch (err) {
        console.warn("Error adding received ice candidate", err);
      }
    });

    socket.on("user-left", (id) => {
      console.log("User left:", id);
      hangup();
    });

    return () => {
      socket.disconnect();
    };
    // eslint-disable-next-line
  }, []);

  async function getLocalStream() {
    if (!localStreamRef.current) {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true,
      });
      localStreamRef.current = stream;
      if (localVideoRef.current) localVideoRef.current.srcObject = stream;
    }
    return localStreamRef.current;
  }

  async function ensurePeerConnection(remoteSocketId) {
    if (pcRef.current) return;
    pcRef.current = new RTCPeerConnection(configuration);
    remoteStreamRef.current = new MediaStream();

    // when remote track arrives
    pcRef.current.ontrack = (event) => {
      // add tracks to remote stream
      event.streams[0]
        .getTracks()
        .forEach((track) => remoteStreamRef.current.addTrack(track));
      if (remoteVideoRef.current)
        remoteVideoRef.current.srcObject = remoteStreamRef.current;
    };

    pcRef.current.onicecandidate = (event) => {
      if (event.candidate) {
        socketRef.current.emit("ice-candidate", {
          to: remoteSocketId,
          candidate: event.candidate,
        });
      }
    };

    // add local tracks
    const localStream = await getLocalStream();
    localStream
      .getTracks()
      .forEach((track) => pcRef.current.addTrack(track, localStream));
  }

  async function createOffer(remoteSocketId) {
    await ensurePeerConnection(remoteSocketId);
    const offer = await pcRef.current.createOffer();
    await pcRef.current.setLocalDescription(offer);
    socketRef.current.emit("offer", { to: remoteSocketId, offer });
    setConnectedUserId(remoteSocketId);
  }

  // Join a room (create or join)
  function joinRoom() {
    if (!roomId) {
      alert("Please enter a room ID (any string). Share with the other user.");
      return;
    }
    socketRef.current.emit("join-room", roomId);
    setInCall(true);
    // get local stream and show
    getLocalStream().catch(console.error);
  }

  // Start screen sharing
  async function startScreenShare() {
    try {
      const screenStream = await navigator.mediaDevices.getDisplayMedia({
        video: true,
      });
      const screenTrack = screenStream.getVideoTracks()[0];
      // replace sender track
      const senders = pcRef.current.getSenders();
      const videoSender = senders.find(
        (s) => s.track && s.track.kind === "video"
      );
      if (videoSender) {
        await videoSender.replaceTrack(screenTrack);
      } else {
        pcRef.current.addTrack(screenTrack);
      }
      screenTrack.onended = async () => {
        // when screen share ends, revert to camera
        const localStream = await getLocalStream();
        const camTrack = localStream.getVideoTracks()[0];
        if (videoSender && camTrack) {
          await videoSender.replaceTrack(camTrack);
        }
        setSharingScreen(false);
      };
      setSharingScreen(true);
    } catch (err) {
      console.error("Screen share failed", err);
    }
  }

  // stop screen-share by reloading camera track
  async function stopScreenShare() {
    const localStream = await getLocalStream();
    const camTrack = localStream.getVideoTracks()[0];
    const senders = pcRef.current.getSenders();
    const videoSender = senders.find(
      (s) => s.track && s.track.kind === "video"
    );
    if (videoSender && camTrack) {
      await videoSender.replaceTrack(camTrack);
    }
    setSharingScreen(false);
  }

  // Recording: combine local + remote tracks into one MediaStream
  function startRecording() {
    if (!remoteStreamRef.current || !localStreamRef.current) {
      alert("Need both local and remote streams for recording.");
      return;
    }
    const combined = new MediaStream([
      ...localStreamRef.current.getAudioTracks(),
      ...localStreamRef.current.getVideoTracks(),
      ...remoteStreamRef.current.getAudioTracks(),
      ...remoteStreamRef.current.getVideoTracks(),
    ]);

    recordedChunksRef.current = [];
    const options = { mimeType: "video/webm; codecs=vp9,opus" };
    const recorder = new MediaRecorder(combined, options);
    mediaRecorderRef.current = recorder;

    recorder.ondataavailable = (e) => {
      if (e.data && e.data.size > 0) recordedChunksRef.current.push(e.data);
    };

    recorder.onstop = () => {
      const blob = new Blob(recordedChunksRef.current, { type: "video/webm" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.style.display = "none";
      a.href = url;
      a.download = `session_${Date.now()}.webm`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      setRecording(false);
    };

    recorder.start(1000); // timeslice
    setRecording(true);
  }

  function stopRecording() {
    if (
      mediaRecorderRef.current &&
      mediaRecorderRef.current.state !== "inactive"
    ) {
      mediaRecorderRef.current.stop();
    }
  }

  function hangup() {
    // close peer connection
    if (pcRef.current) {
      pcRef.current.getSenders().forEach((s) => {
        try {
          s.track?.stop?.();
        } catch (e) {}
      });
      pcRef.current.close();
      pcRef.current = null;
    }
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach((t) => t.stop());
      localStreamRef.current = null;
    }
    if (remoteStreamRef.current) {
      remoteStreamRef.current.getTracks().forEach((t) => t.stop());
      remoteStreamRef.current = null;
    }

    socketRef.current.emit("leave-room", roomId);
    setInCall(false);
    setSharingScreen(false);
    setConnectedUserId(null);
  }

  return (
    <div className="video-call-container">
      <div className="controls">
        <input
          placeholder="Room ID (share this with friend)"
          value={roomId}
          onChange={(e) => setRoomId(e.target.value)}
        />
        <button onClick={joinRoom} disabled={inCall}>
          Join / Start Room
        </button>
        <button onClick={startScreenShare} disabled={!inCall || sharingScreen}>
          Share Screen
        </button>
        <button onClick={stopScreenShare} disabled={!sharingScreen}>
          Stop Share
        </button>
        {!recording ? (
          <button onClick={startRecording} disabled={!inCall}>
            Start Recording
          </button>
        ) : (
          <button onClick={stopRecording}>Stop Recording</button>
        )}
        <button onClick={hangup} disabled={!inCall}>
          Hang Up
        </button>
      </div>

      <div className="videos">
        <div className="video-box">
          <p>Local</p>
          <video ref={localVideoRef} autoPlay muted playsInline />
        </div>
        <div className="video-box">
          <p>Remote</p>
          <video ref={remoteVideoRef} autoPlay playsInline />
        </div>
      </div>
    </div>
  );
};

export default VideoCall;
