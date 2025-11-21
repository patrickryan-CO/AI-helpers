import React, { useEffect, useRef, useState } from 'react';
import { connectToLiveApi, createPcmBlob, decodeAudioData, decode } from '../services/geminiService';
import { LiveServerMessage } from '@google/genai';
import { Mic, MicOff, Radio, Activity, Volume2 } from 'lucide-react';

const LiveDojo: React.FC = () => {
  const [connected, setConnected] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState('Ready to connect');
  const [volumeLevel, setVolumeLevel] = useState(0); // Visualizer mock

  // Refs for Audio Contexts and cleanup
  const audioContextRef = useRef<AudioContext | null>(null);
  const inputAudioContextRef = useRef<AudioContext | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const sessionRef = useRef<Promise<any> | null>(null);
  const sourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const nextStartTimeRef = useRef<number>(0);
  
  // Animation frame for visualizer
  const animationFrameRef = useRef<number>();

  const stopAudio = () => {
    if (processorRef.current) {
        processorRef.current.disconnect();
        processorRef.current = null;
    }
    if (sourceRef.current) {
        sourceRef.current.disconnect();
        sourceRef.current = null;
    }
    if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
        streamRef.current = null;
    }
    if (inputAudioContextRef.current) {
        inputAudioContextRef.current.close();
        inputAudioContextRef.current = null;
    }
    if (audioContextRef.current) {
        audioContextRef.current.close();
        audioContextRef.current = null;
    }
    setConnected(false);
    setStatus('Disconnected');
    setVolumeLevel(0);
  };

  const startSession = async () => {
    setError(null);
    setStatus('Initializing audio...');

    try {
      // 1. Setup Audio Output
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      const outputCtx = new AudioContextClass({ sampleRate: 24000 });
      audioContextRef.current = outputCtx;
      nextStartTimeRef.current = outputCtx.currentTime; // Sync time
      
      // 2. Setup Audio Input
      const inputCtx = new AudioContextClass({ sampleRate: 16000 });
      inputAudioContextRef.current = inputCtx;

      // 3. Get Mic Permission & Stream
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      setStatus('Connecting to Gemini...');
      
      // 4. Connect to Live API
      const sessionPromise = connectToLiveApi(
        () => { // On Open
          setStatus('Connected! Listening...');
          setConnected(true);

          // Setup input processing
          const source = inputCtx.createMediaStreamSource(stream);
          sourceRef.current = source;
          
          const processor = inputCtx.createScriptProcessor(4096, 1, 1);
          processorRef.current = processor;
          
          processor.onaudioprocess = (e) => {
            if (isMuted) return;

            const inputData = e.inputBuffer.getChannelData(0);
            // Simple visualizer calculation
            let sum = 0;
            for(let i=0; i<inputData.length; i++) sum += inputData[i] * inputData[i];
            const rms = Math.sqrt(sum / inputData.length);
            setVolumeLevel(prev => prev * 0.8 + rms * 10); // Smooth it out

            const pcmBlob = createPcmBlob(inputData);
            sessionPromise.then(session => {
              session.sendRealtimeInput({ media: pcmBlob });
            });
          };

          source.connect(processor);
          processor.connect(inputCtx.destination);
        },
        async (message: LiveServerMessage) => { // On Message
          const base64Audio = message.serverContent?.modelTurn?.parts?.[0]?.inlineData?.data;
          
          if (base64Audio && audioContextRef.current) {
            const ctx = audioContextRef.current;
            // Ensure nextStartTime is at least current time to avoid playing in the past
            nextStartTimeRef.current = Math.max(nextStartTimeRef.current, ctx.currentTime);

            const audioBuffer = await decodeAudioData(
                decode(base64Audio),
                ctx,
                24000,
                1
            );
            
            const source = ctx.createBufferSource();
            source.buffer = audioBuffer;
            source.connect(ctx.destination);
            source.start(nextStartTimeRef.current);
            nextStartTimeRef.current += audioBuffer.duration;
          }

          if (message.serverContent?.interrupted) {
             // Handle interruption logic (clearing queue) if we had a queue manager
             // For this simple example, we just reset the time pointer slightly
             if(audioContextRef.current) {
                 nextStartTimeRef.current = audioContextRef.current.currentTime;
             }
          }
        },
        (err) => { // On Error
            console.error(err);
            setError("Connection lost. Please reconnect.");
            stopAudio();
        },
        (close) => { // On Close
            console.log("Closed", close);
            stopAudio();
        }
      );
      
      sessionRef.current = sessionPromise;

    } catch (e) {
      console.error(e);
      setError("Failed to access microphone or connect.");
      setStatus('Error');
    }
  };

  useEffect(() => {
    return () => {
      stopAudio(); // Cleanup on unmount
    };
  }, []);

  return (
    <div className="max-w-2xl mx-auto p-6 pb-24 flex flex-col items-center text-center h-[calc(100vh-100px)] justify-center">
      <div className="mb-8">
        <div className={`w-32 h-32 rounded-full flex items-center justify-center transition-all duration-300 ${
            connected ? 'bg-red-100 text-red-600 shadow-[0_0_40px_rgba(239,68,68,0.3)]' : 'bg-slate-100 text-slate-400'
        }`}>
            {connected ? (
                <div className="relative w-full h-full flex items-center justify-center">
                     {/* Visualizer Rings */}
                    <div className="absolute inset-0 rounded-full border-4 border-red-500 opacity-20" style={{ transform: `scale(${1 + volumeLevel})` }}></div>
                    <div className="absolute inset-0 rounded-full border-4 border-red-500 opacity-10" style={{ transform: `scale(${1 + volumeLevel * 1.5})` }}></div>
                    <Activity size={48} className="relative z-10" />
                </div>
            ) : (
                <MicOff size={48} />
            )}
        </div>
        <h2 className="text-3xl font-bold mt-6 text-slate-800">Live Dojo</h2>
        <p className="text-slate-500 mt-2 max-w-md">
          Practice speaking with Gemini 2.5. Have a real-time conversation about anything.
        </p>
      </div>

      {error && (
        <div className="bg-red-50 text-red-600 px-4 py-2 rounded-lg mb-6 border border-red-100">
          {error}
        </div>
      )}

      <div className="text-sm font-medium text-slate-400 mb-8 flex items-center gap-2">
        <div className={`w-2 h-2 rounded-full ${connected ? 'bg-green-500 animate-pulse' : 'bg-slate-300'}`}></div>
        {status}
      </div>

      {!connected ? (
        <button
          onClick={startSession}
          className="bg-red-600 text-white px-8 py-4 rounded-full text-xl font-bold shadow-lg hover:bg-red-700 hover:shadow-red-500/20 transition transform hover:-translate-y-1 flex items-center gap-3"
        >
          <Radio size={24} /> Start Conversation
        </button>
      ) : (
        <div className="flex gap-4">
           <button
            onClick={() => setIsMuted(!isMuted)}
            className={`px-6 py-3 rounded-full font-semibold flex items-center gap-2 transition border-2 ${
                isMuted ? 'bg-slate-200 text-slate-600 border-transparent' : 'bg-white text-slate-800 border-slate-200'
            }`}
          >
            {isMuted ? <MicOff size={20} /> : <Mic size={20} />}
            {isMuted ? 'Unmute' : 'Mute Mic'}
          </button>
          
          <button
            onClick={stopAudio}
            className="bg-slate-800 text-white px-6 py-3 rounded-full font-semibold hover:bg-slate-900 transition shadow-md"
          >
            End Session
          </button>
        </div>
      )}
      
      <div className="mt-12 bg-slate-50 p-4 rounded-xl text-sm text-slate-500 max-w-sm">
        <div className="flex items-center justify-center gap-2 mb-1 font-semibold text-slate-700">
            <Volume2 size={16} /> Tip
        </div>
        Try saying: "Let's roleplay a job interview for a barista position." or "Tell me a story about a robot who loves gardening."
      </div>
    </div>
  );
};

export default LiveDojo;