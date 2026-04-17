import React, { useEffect, useRef, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { io } from 'socket.io-client';
import '../styles/Videocall.css';

function VideoCall() {
  const { roomId } = useParams();
  const navigate = useNavigate();

  const localVideo = useRef(null);
  const peersRef = useRef({});
  const streamRef = useRef(null);
  const socketRef = useRef(null); // ✅ FIX

  const [peers, setPeers] = useState([]);
  const [messages, setMessages] = useState([]);
  const [msg, setMsg] = useState('');

  const [isMuted, setIsMuted] = useState(false);
  const [cameraOff, setCameraOff] = useState(false);

  useEffect(() => {
    let stream;
    const peers = peersRef.current;

    // ✅ socket inside useEffect (important)
    socketRef.current = io('http://localhost:5000');

    const start = async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: true
        });

        streamRef.current = stream;

        if (localVideo.current) {
          localVideo.current.srcObject = stream;
        }

        socketRef.current.emit('join-room', roomId);

        socketRef.current.on('all-users', (users) => {
          const peersArr = [];

          users.forEach(userId => {
            const peer = createPeer(userId, stream);
            peers[userId] = peer;
            peersArr.push({ peer, id: userId });
          });

          setPeers(peersArr);
        });

        socketRef.current.on('user-joined', (userId) => {
          const peer = addPeer(userId, stream);
          peers[userId] = peer;

          setPeers(prev => [...prev, { peer, id: userId }]);
        });

        socketRef.current.on('offer', async (data) => {
          const peer = addPeer(data.from, stream);

          await peer.setRemoteDescription(data.offer);

          const answer = await peer.createAnswer();
          await peer.setLocalDescription(answer);

          socketRef.current.emit('answer', {
            to: data.from,
            answer
          });

          peers[data.from] = peer;
        });

        socketRef.current.on('answer', async (data) => {
          if (peers[data.from]) {
            await peers[data.from]
              .setRemoteDescription(data.answer);
          }
        });

        socketRef.current.on('ice-candidate', (data) => {
          if (peers[data.from]) {
            peers[data.from]
              .addIceCandidate(data.candidate);
          }
        });

        socketRef.current.on('receive-message', (data) => {
          setMessages(prev => [...prev, data]);
        });

      } catch (err) {
        console.error(err);
      }
    };

    start();

    return () => {
      // ✅ CLEANUP FIX
      if (socketRef.current) {
        socketRef.current.disconnect();
      }

      Object.values(peers).forEach(peer => {
        if (peer) peer.close();
      });

      if (streamRef.current) {
        streamRef.current.getTracks().forEach(t => t.stop());
      }
    };

  }, [roomId]);

  // 🔥 CREATE PEER
  const createPeer = (userId, stream) => {
    const peer = new RTCPeerConnection();

    stream.getTracks().forEach(track =>
      peer.addTrack(track, stream)
    );

    peer.onicecandidate = (event) => {
      if (event.candidate) {
        socketRef.current.emit('ice-candidate', {
          to: userId,
          candidate: event.candidate
        });
      }
    };

    peer.ontrack = (event) => {
      const video = document.getElementById(userId);
      if (video) video.srcObject = event.streams[0];
    };

    peer.createOffer().then(offer => {
      peer.setLocalDescription(offer);

      socketRef.current.emit('offer', {
        to: userId,
        offer
      });
    });

    return peer;
  };

  // 🔥 ADD PEER
  const addPeer = (userId, stream) => {
    const peer = new RTCPeerConnection();

    stream.getTracks().forEach(track =>
      peer.addTrack(track, stream)
    );

    peer.onicecandidate = (event) => {
      if (event.candidate) {
        socketRef.current.emit('ice-candidate', {
          to: userId,
          candidate: event.candidate
        });
      }
    };

    peer.ontrack = (event) => {
      const video = document.getElementById(userId);
      if (video) video.srcObject = event.streams[0];
    };

    return peer;
  };

  // 🔇 MUTE
  const toggleMute = () => {
    streamRef.current?.getAudioTracks().forEach(track => {
      track.enabled = !track.enabled;
    });
    setIsMuted(!isMuted);
  };

  // 📷 CAMERA
  const toggleCamera = () => {
    streamRef.current?.getVideoTracks().forEach(track => {
      track.enabled = !track.enabled;
    });
    setCameraOff(!cameraOff);
  };

  // 📺 SCREEN SHARE
  const shareScreen = async () => {
    try {
      const screenStream = await navigator.mediaDevices.getDisplayMedia({
        video: true
      });

      const screenTrack = screenStream.getTracks()[0];

      Object.values(peersRef.current).forEach(peer => {
        const sender = peer.getSenders().find(s => s.track.kind === 'video');
        if (sender) sender.replaceTrack(screenTrack);
      });

      localVideo.current.srcObject = screenStream;

      screenTrack.onended = () => {
        const videoTrack = streamRef.current.getVideoTracks()[0];

        Object.values(peersRef.current).forEach(peer => {
          const sender = peer.getSenders().find(s => s.track.kind === 'video');
          if (sender) sender.replaceTrack(videoTrack);
        });

        localVideo.current.srcObject = streamRef.current;
      };

    } catch (err) {
      console.error(err);
    }
  };

  // 💬 SEND MESSAGE
  const sendMessage = () => {
    if (!msg.trim()) return;

    const data = {
      roomId,
      message: msg,
      sender: 'You'
    };

    socketRef.current.emit('send-message', data);
    setMessages(prev => [...prev, data]);
    setMsg('');
  };

  // 🔴 END CALL
  const endCall = () => {
    Object.values(peersRef.current).forEach(p => p.close());

    streamRef.current?.getTracks().forEach(t => t.stop());

    socketRef.current.disconnect();
    navigate('/dashboard');
  };

  return (
    <div className="video-container">

      <h2>Room: {roomId} 🎥</h2>

      <div className="video-grid">
        <video ref={localVideo} autoPlay muted className="video" />

        {peers.map(p => (
          <video key={p.id} id={p.id} autoPlay className="video" />
        ))}
      </div>

      <div className="controls">
        <button onClick={toggleMute}>
          {isMuted ? 'Unmute' : 'Mute'}
        </button>

        <button onClick={toggleCamera}>
          {cameraOff ? 'Camera On' : 'Camera Off'}
        </button>

        <button onClick={shareScreen}>
          Share Screen 📺
        </button>

        <button className="end-call" onClick={endCall}>
          End 🔴
        </button>
      </div>

      <div className="chat-box">
        <div className="messages">
          {messages.map((m, i) => (
            <p key={i}><b>{m.sender}:</b> {m.message}</p>
          ))}
        </div>

        <div className="chat-input">
          <input
            value={msg}
            onChange={(e) => setMsg(e.target.value)}
            placeholder="Type message..."
          />
          <button onClick={sendMessage}>Send</button>
        </div>
      </div>

    </div>
  );
}

export default VideoCall;