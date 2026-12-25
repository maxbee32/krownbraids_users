
"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import Image from "next/image";
import {
  Camera,
  Upload,
  X,
  Sparkles,
  Loader2,
  Check,
  RotateCcw,
  Image as ImageIcon,
  AlertCircle,
  Download,
  Lock,
  ChevronLeft,
  ChevronRight,
  WandSparkles,
  Clock3,
  ShieldCheck,
  ArrowRight,
  Crown,
  CircleCheck,
} from "lucide-react";
import { loadStripe } from "@stripe/stripe-js";
import {
  EmbeddedCheckoutProvider,
  EmbeddedCheckout,
} from "@stripe/react-stripe-js";

import type { Style } from "../types";

const stripePromise = loadStripe(
  process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY ?? ""
);

interface AITryOnProps {
  selectedStyle?: Style;
  styles?: Style[];
  onClose?: () => void;
  onStyleSelect?: (style: Style) => void;
}

type FlowState =
  | { phase: "idle" }
  | { phase: "generating" }
  | {
      phase: "preview";
      purchaseId: number | null;
      resultUrl: string;
      paid: boolean;
    }
  | {
      phase: "checkout";
      clientSecret: string;
      purchaseId: number;
      resultUrl: string;
    };

type Look = Pick<Style, "id" | "name" | "image" | "category">;

function useActiveLooks() {
  const [availableStyles, setLooks] = useState<Look[]>([]);
  const [catalogueStatus, setStatus] = useState<"loading" | "ready" | "failed">("loading");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      try {
        const token = localStorage.getItem("authToken");
        const res = await fetch("/api/try-on-styles", {
          cache: "no-store",
          headers: token ? { Authorization: `Bearer ${token}` } : {},
          signal: controller.signal,
        });
        if (!res.ok) throw new Error("Catalogue unavailable");
        const list = await res.json();
        if (!Array.isArray(list)) throw new Error("Invalid catalogue");
        if (!controller.signal.aborted) {
          setLooks(list);
          setStatus("ready");
        }
      } catch {
        if (!controller.signal.aborted) setStatus("failed");
      }
    }
    void load();
    return () => controller.abort();
  }, [attempt]);

  function refreshLooks() {
    setStatus("loading");
    setAttempt(n => n + 1);
  }
  return { availableStyles, catalogueStatus, refreshLooks };
}

export default function AITryOn({
  selectedStyle,
  styles,
  onClose,
  onStyleSelect,
}: AITryOnProps) {
  const { availableStyles, catalogueStatus, refreshLooks } = useActiveLooks();

  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  const [choice, setChoice] = useState<Look | undefined>(selectedStyle);
  const selectedStyleForTryOn = availableStyles.find(
    item => item.id === choice?.id && item.name === choice?.name
  );

  const [activeTab, setActiveTab] = useState<"upload" | "camera">("upload");
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [isCameraLoading, setIsCameraLoading] = useState(false);
  const [videoReady, setVideoReady] = useState(false);

  const [flow, setFlow] = useState<FlowState>({ phase: "idle" });
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isStartingCheckout, setIsStartingCheckout] = useState(false);

  const [creditsRemaining, setCreditsRemaining] = useState<number | null>(null);
  const [isCheckingCredits, setIsCheckingCredits] = useState(true);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const stripRef = useRef<HTMLDivElement>(null);

  // Keep the selected style in sync when the parent page changes it.
  const [previousStyle, setPreviousStyle] = useState(selectedStyle);
  if (previousStyle !== selectedStyle) {
    setPreviousStyle(selectedStyle);
    if (selectedStyle) {
      setChoice(selectedStyle);
      setErrorMessage(null);
      setFlow({ phase: "idle" });
    }
  }

  const stopPolling = useCallback(() => {
    if (pollRef.current) {
      clearInterval(pollRef.current);
      pollRef.current = null;
    }
  }, []);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }

    if (videoRef.current) {
      videoRef.current.pause();
      videoRef.current.srcObject = null;
    }

    setIsCameraActive(false);
    setIsCameraLoading(false);
    setVideoReady(false);
  }, []);

  // Fetch available AI Try-On credits.
  useEffect(() => {
    let cancelled = false;

    const fetchCredits = async () => {
      try {
        const token = localStorage.getItem("authToken");

        const res = await fetch("/api/try-on/credits", {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
          cache: "no-store",
        });

        if (!res.ok) {
          if (!cancelled) {
            setCreditsRemaining(3);
          }
          return;
        }

        const data: unknown = await res.json();

        if (
          !cancelled &&
          typeof data === "object" &&
          data !== null &&
          "remaining" in data &&
          typeof data.remaining === "number"
        ) {
          setCreditsRemaining(data.remaining);
        }
      } catch {
        if (!cancelled) {
          setCreditsRemaining(3);
        }
      } finally {
        if (!cancelled) {
          setIsCheckingCredits(false);
        }
      }
    };

    fetchCredits();

    return () => {
      cancelled = true;
    };
  }, []);

  // Prevent background scrolling while Stripe checkout is open.
  useEffect(() => {
    document.body.style.overflow =
      flow.phase === "checkout" ? "hidden" : "";

    return () => {
      document.body.style.overflow = "";
    };
  }, [flow.phase]);

  // Clean up camera and polling when the component unmounts.
  useEffect(() => {
    return () => {
      stopCamera();
      stopPolling();
    };
  }, [stopCamera, stopPolling]);

  const handleImageUpload = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setErrorMessage("Please select a valid image file.");
      event.target.value = "";
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setErrorMessage("Please choose an image smaller than 10MB.");
      event.target.value = "";
      return;
    }

    const reader = new FileReader();

    reader.onloadend = () => {
      if (typeof reader.result === "string") {
        setSelectedImage(reader.result);
        setErrorMessage(null);
        setFlow({ phase: "idle" });
        stopCamera();
      }
    };

    reader.onerror = () => {
      setErrorMessage("We couldn't read that image. Please try another.");
    };

    reader.readAsDataURL(file);
  };

  const startCamera = async () => {
    try {
      setCameraError(null);
      setIsCameraLoading(true);
      setVideoReady(false);

      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error("Your browser does not support camera access.");
      }

      let stream: MediaStream;

      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: {
            width: { ideal: 1280 },
            height: { ideal: 1280 },
            facingMode: "user",
          },
          audio: false,
        });
      } catch {
        stream = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: false,
        });
      }

      streamRef.current = stream;

      if (!videoRef.current) {
        stream.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
        setIsCameraLoading(false);
        return;
      }

      const video = videoRef.current;
      video.srcObject = stream;

      await video.play();

      setIsCameraActive(true);
      setIsCameraLoading(false);
      setVideoReady(true);
    } catch (error) {
      const cameraError = error as Error & { name?: string };

      if (cameraError.name === "NotAllowedError") {
        setCameraError(
          "Camera access was denied. Please allow camera access in your browser settings."
        );
      } else if (cameraError.name === "NotFoundError") {
        setCameraError("No camera was found. Please use photo upload instead.");
      } else {
        setCameraError(
          cameraError.message || "Unable to start your camera."
        );
      }

      setIsCameraLoading(false);
    }
  };

  const capturePhoto = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;

    if (!video || !canvas || !video.videoWidth || !video.videoHeight) {
      return;
    }

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const context = canvas.getContext("2d");

    if (!context) return;

    context.drawImage(video, 0, 0, canvas.width, canvas.height);

    setSelectedImage(canvas.toDataURL("image/jpeg", 0.9));
    setErrorMessage(null);
    setFlow({ phase: "idle" });

    stopCamera();
  };

  const handleTabChange = (tab: "upload" | "camera") => {
    setActiveTab(tab);
    setCameraError(null);

    if (tab === "camera") {
      setSelectedImage(null);
      setErrorMessage(null);
      setFlow({ phase: "idle" });
      startCamera();
    } else {
      stopCamera();
    }
  };

  const handleReset = () => {
    stopPolling();
    stopCamera();

    setSelectedImage(null);
    setErrorMessage(null);
    setFlow({ phase: "idle" });
    setCameraError(null);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleStyleSelect = (style: Look) => {
    setChoice(style);
    setErrorMessage(null);
    setFlow({ phase: "idle" });

    const matching = styles?.find(item => item.id === style.id && item.name === style.name);
    if (matching) onStyleSelect?.({ ...matching, ...style });
  };

  const scrollStrip = (direction: -1 | 1) => {
    stripRef.current?.scrollBy({
      left: direction * 240,
      behavior: "smooth",
    });
  };

  // Start AI hairstyle generation.
  const handleGenerate = async () => {
    if (!selectedImage || !selectedStyleForTryOn) return;

    setFlow({ phase: "generating" });
    setErrorMessage(null);
    stopPolling();

    try {
      const token = localStorage.getItem("authToken");

      if (!token) {
        throw new Error("Please sign in to use AI Try-On.");
      }

      const imageResponse = await fetch(selectedImage);

      if (!imageResponse.ok) {
        throw new Error("Unable to prepare your selected photo.");
      }

      const blob = await imageResponse.blob();

      const formData = new FormData();
      formData.append("userPhoto", blob, "selfie.jpg");
      formData.append("styleId", String(selectedStyleForTryOn.id));
      formData.append("stylePath", new URL(selectedStyleForTryOn.image).pathname);

      const startRes = await fetch("/api/try-on", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      if (!startRes.ok) {
        if (startRes.status === 429) {
          setCreditsRemaining(0);
          throw new Error(
            "Daily limit reached. Please try again tomorrow."
          );
        }

        // Do not expose raw backend response content to the browser.
        if (startRes.status === 401 || startRes.status === 403) {
          throw new Error("Your session has expired. Please sign in again.");
        }

        if (startRes.status === 413) {
          throw new Error("Your photo is too large. Please choose another.");
        }

        throw new Error(
          "We couldn't start your hairstyle preview. Please try again."
        );
      }

      const startData: unknown = await startRes.json();

      if (
        typeof startData !== "object" ||
        startData === null ||
        !("taskId" in startData) ||
        typeof startData.taskId !== "string" ||
        !("taskProof" in startData) || typeof startData.taskProof !== "string"
      ) {
        throw new Error("We couldn't start your hairstyle preview.");
      }

      const taskId = startData.taskId;
      const proof = startData.taskProof;

      if (
        "remainingCredits" in startData &&
        typeof startData.remainingCredits === "number"
      ) {
        setCreditsRemaining(startData.remainingCredits);
      } else {
        setCreditsRemaining((previous) =>
          previous !== null ? Math.max(0, previous - 1) : 0
        );
      }

      let attempts = 0;
      const maxAttempts = 30;
      let polling = false;

      pollRef.current = setInterval(async () => {
        if (polling) return;

        polling = true;
        attempts += 1;

        if (attempts > maxAttempts) {
          stopPolling();
          setErrorMessage("Generation timed out. Please try again.");
          setFlow({ phase: "idle" });
          polling = false;
          return;
        }

        try {
          const statusRes = await fetch(
            `/api/try-on/status?taskId=${encodeURIComponent(taskId)}`,
            {
              headers: { Authorization: `Bearer ${token}`, "X-Try-On-Task-Proof": proof },
              cache: "no-store",
            }
          );

          if (!statusRes.ok) {
            stopPolling();
            setErrorMessage("Unable to check the generation status.");
            setFlow({ phase: "idle" });
            return;
          }

          const statusData: unknown = await statusRes.json();

          if (
            typeof statusData !== "object" ||
            statusData === null ||
            !("status" in statusData)
          ) {
            stopPolling();
            setErrorMessage("We couldn't read the generation status.");
            setFlow({ phase: "idle" });
            return;
          }

          if (statusData.status === "success") {
            stopPolling();

            if (
              !("resultUrl" in statusData) ||
              typeof statusData.resultUrl !== "string"
            ) {
              setErrorMessage("The generated preview could not be retrieved.");
              setFlow({ phase: "idle" });
              return;
            }

            let purchaseId: number | null = null;

            try {
              const recordRes = await fetch("/api/try-on/record", {
                method: "POST",
                headers: {
                  "Content-Type": "application/json",
                  Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                  youcamTaskId: taskId,
                  resultUrl: statusData.resultUrl,
                  recordProof: "recordProof" in statusData ? statusData.recordProof : null,
                }),
              });

              if (recordRes.ok) {
                const recordData: unknown = await recordRes.json();

                if (
                  typeof recordData === "object" &&
                  recordData !== null &&
                  "purchaseId" in recordData &&
                  typeof recordData.purchaseId === "number"
                ) {
                  purchaseId = recordData.purchaseId;
                }
              }
            } catch {
              // Preview can still be displayed if recording fails.
              purchaseId = null;
            }

            setFlow({
              phase: "preview",
              purchaseId,
              resultUrl: statusData.resultUrl,
              paid: false,
            });
          } else if (statusData.status === "error") {
            stopPolling();

            const safeMessage =
              "The hairstyle preview could not be generated. Please try again.";

            setErrorMessage(safeMessage);
            setFlow({ phase: "idle" });
          }
        } catch {
          stopPolling();
          setErrorMessage(
            "A connection problem occurred while generating your preview."
          );
          setFlow({ phase: "idle" });
        } finally {
          polling = false;
        }
      }, 2000);
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Generation failed. Please try again."
      );

      setFlow({ phase: "idle" });
    }
  };

  // Start Stripe checkout for the generated preview.
  const handleUnlockDownload = async () => {
    if (flow.phase !== "preview" || !flow.purchaseId) {
      setErrorMessage("Your preview is not ready for purchase.");
      return;
    }

    setIsStartingCheckout(true);
    setErrorMessage(null);

    try {
      const token = localStorage.getItem("authToken");

      if (!token) {
        throw new Error("Please sign in again to continue.");
      }

      const res = await fetch(
        `/api/try-on/checkout/${flow.purchaseId}`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data: unknown = await res.json().catch(() => ({}));

      if (res.status === 409) {
        setFlow({ ...flow, paid: true });
        return;
      }

      if (!res.ok) {
        if (res.status === 401 || res.status === 403) {
          throw new Error("Please sign in again to continue.");
        }

        throw new Error("Could not start checkout. Please try again.");
      }

      if (
        typeof data !== "object" ||
        data === null ||
        !("clientSecret" in data) ||
        typeof data.clientSecret !== "string"
      ) {
        throw new Error("We couldn't prepare secure checkout.");
      }

      setFlow({
        phase: "checkout",
        clientSecret: data.clientSecret,
        purchaseId: flow.purchaseId,
        resultUrl: flow.resultUrl,
      });
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Could not start checkout."
      );
    } finally {
      setIsStartingCheckout(false);
    }
  };

  // Verify payment after Stripe reports checkout completion.
  const handleCheckoutComplete = () => {
    if (flow.phase !== "checkout") return;

    const purchaseId = flow.purchaseId;
    const resultUrl = flow.resultUrl;

    setIsStartingCheckout(true);

    let attempts = 0;
    const maxAttempts = 10;

    const checkPayment = async () => {
      attempts += 1;

      if (attempts > maxAttempts) {
        setIsStartingCheckout(false);
        setErrorMessage(
          "Payment verification timed out. Please refresh and check your purchase."
        );
        return;
      }

      try {
        const token = localStorage.getItem("authToken");

        const res = await fetch(
          `/api/try-on/purchase/${purchaseId}`,
          {
            headers: token
              ? { Authorization: `Bearer ${token}` }
              : {},
            cache: "no-store",
          }
        );

        if (res.status === 401 || res.status === 403) {
          setIsStartingCheckout(false);
          setErrorMessage("Please sign in again to verify your purchase.");

          setFlow({
            phase: "preview",
            purchaseId,
            resultUrl,
            paid: false,
          });

          return;
        }

        if (!res.ok) {
          window.setTimeout(checkPayment, 1500);
          return;
        }

        const data: unknown = await res.json();

        if (
          typeof data === "object" &&
          data !== null &&
          "paid" in data &&
          data.paid === true &&
          "resultUrl" in data &&
          typeof data.resultUrl === "string"
        ) {
          setFlow({
            phase: "preview",
            purchaseId,
            resultUrl: data.resultUrl,
            paid: true,
          });

          setIsStartingCheckout(false);
        } else {
          window.setTimeout(checkPayment, 1500);
        }
      } catch {
        window.setTimeout(checkPayment, 1500);
      }
    };

    window.setTimeout(checkPayment, 1500);
  };

  // Download the unlocked result.
  const handleDownload = async () => {
    if (
      flow.phase !== "preview" ||
      !flow.paid ||
      !flow.resultUrl
    ) {
      return;
    }

    try {
      const response = await fetch(flow.resultUrl);

      if (!response.ok) {
        throw new Error("Unable to retrieve the image.");
      }

      const blob = await response.blob();
      const blobUrl = window.URL.createObjectURL(blob);

      const link = document.createElement("a");
      link.href = blobUrl;
      link.download = `krown-tryon-${selectedStyleForTryOn?.id || "result"}.jpg`;

      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      window.URL.revokeObjectURL(blobUrl);
    } catch {
      setErrorMessage("Could not download your image. Please try again.");
    }
  };

  const selectedStyleThumb = selectedStyleForTryOn?.image ?? "";

  const isPreview = flow.phase === "preview";
  const isGenerating = flow.phase === "generating";
  const isPaid = isPreview && flow.paid;

  const displayImage =
    flow.phase === "preview" ? flow.resultUrl : selectedImage;

  return (
    <>
      <div className="relative flex max-h-[94vh] w-full flex-col overflow-hidden rounded-[2rem] border border-[#E9DFD3] bg-[#FCFAF7] shadow-[0_35px_100px_rgba(25,18,12,0.35)]">
        {/* Header */}
        <header className="relative flex shrink-0 items-center justify-between gap-4 overflow-hidden border-b border-[#EAE1D7] bg-[#F5EFE7] px-5 py-5 sm:px-7">
          <div className="pointer-events-none absolute -right-10 -top-24 h-48 w-48 rounded-full bg-[#D9B991]/25 blur-3xl" />

          <div className="relative flex min-w-0 items-center gap-3">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#211812] shadow-lg shadow-[#211812]/15">
              <Crown className="h-6 w-6 text-[#D9B991]" />
            </div>

            <div className="min-w-0">
              <p className="mb-1 text-[9px] font-bold uppercase tracking-[0.25em] text-[#A17A54]">
                KrownBraids Beauty Studio
              </p>
              <h2 className="font-display text-xl font-semibold tracking-tight text-[#211812] sm:text-2xl">
                AI Style Studio
              </h2>
              <p className="mt-0.5 text-xs text-[#88796B]">
                Imagine your next look before you book
              </p>
            </div>
          </div>

          {onClose && (
            <button
              type="button"
              onClick={() => {
                stopCamera();
                stopPolling();
                onClose();
              }}
              aria-label="Close AI Style Studio"
              className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#E6DCCE] bg-white/80 text-[#5C4A3C] transition-all hover:rotate-90 hover:bg-white"
            >
              <X className="h-5 w-5" />
            </button>
          )}
        </header>

        {/* Main content */}
        <div className="min-h-0 flex-1 overflow-y-auto">
          <div className="grid grid-cols-1 gap-6 p-4 sm:p-6 lg:grid-cols-12 lg:gap-7 lg:p-7">
            {/* LEFT: Photo studio */}
            <section className="lg:col-span-7">
              <div className="mb-4 flex items-center justify-between gap-3">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#A17A54]">
                    Step 01
                  </p>
                  <h3 className="mt-1 font-display text-xl font-semibold text-[#211812]">
                    Your photo
                  </h3>
                </div>

                {selectedImage && (
                  <button
                    type="button"
                    onClick={handleReset}
                    className="flex items-center gap-1.5 rounded-full border border-[#E8DED2] bg-white px-3 py-2 text-xs font-semibold text-[#75665A] transition hover:bg-[#F3EDE5]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Start again
                  </button>
                )}
              </div>

              {!displayImage && (
                <div className="mb-4 flex w-fit rounded-full border border-[#E8DED2] bg-white p-1">
                  <button
                    type="button"
                    onClick={() => handleTabChange("upload")}
                    className={`flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold transition-all ${
                      activeTab === "upload"
                        ? "bg-[#211812] text-white shadow-md"
                        : "text-[#76685C] hover:bg-[#F5EFE7]"
                    }`}
                  >
                    <Upload className="h-4 w-4" />
                    Upload photo
                  </button>

                  <button
                    type="button"
                    onClick={() => handleTabChange("camera")}
                    className={`flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold transition-all ${
                      activeTab === "camera"
                        ? "bg-[#211812] text-white shadow-md"
                        : "text-[#76685C] hover:bg-[#F5EFE7]"
                    }`}
                  >
                    <Camera className="h-4 w-4" />
                    Take photo
                  </button>
                </div>
              )}

              {!displayImage ? (
                <div className="relative">
                  {activeTab === "upload" && (
                    <>
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="group relative flex aspect-[4/4.2] max-h-[540px] w-full flex-col items-center justify-center overflow-hidden rounded-[1.75rem] border-2 border-dashed border-[#DCCBB8] bg-gradient-to-br from-[#F5EFE7] via-[#FCFAF7] to-[#EFE5D9] p-7 text-center transition-all duration-300 hover:border-[#B18B65] hover:shadow-[inset_0_0_40px_rgba(217,185,145,0.12)]"
                      >
                        <div className="absolute -right-20 -top-20 h-60 w-60 rounded-full bg-[#D9B991]/15 blur-3xl transition-all group-hover:bg-[#D9B991]/25" />

                        <div className="relative mb-6 flex h-20 w-20 items-center justify-center rounded-[25px] border border-[#E7D9C8] bg-white shadow-[0_15px_35px_rgba(48,34,23,0.08)] transition-transform duration-300 group-hover:-translate-y-2">
                          <Upload className="h-8 w-8 text-[#A17A54]" strokeWidth={1.7} />
                        </div>

                        <p className="relative font-display text-2xl font-semibold text-[#211812]">
                          Bring your look to life
                        </p>

                        <p className="relative mt-2 max-w-xs text-sm leading-6 text-[#897B6D]">
                          Upload a clear photo to see how a hairstyle could look
                          on you.
                        </p>

                        <span className="relative mt-6 inline-flex items-center gap-2 rounded-full bg-[#211812] px-6 py-3 text-xs font-bold uppercase tracking-[0.12em] text-white shadow-lg transition-all group-hover:-translate-y-0.5 group-hover:bg-[#3B2A20]">
                          <ImageIcon className="h-4 w-4 text-[#D9B991]" />
                          Choose a photo
                          <ArrowRight className="h-3.5 w-3.5" />
                        </span>

                        <p className="relative mt-4 text-[10px] font-medium text-[#A29486]">
                          JPG or PNG · Maximum 10MB
                        </p>
                      </button>

                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={handleImageUpload}
                        className="hidden"
                      />
                    </>
                  )}

                  {activeTab === "camera" && (
                    <div className="relative aspect-[4/4.2] max-h-[540px] overflow-hidden rounded-[1.75rem] border border-[#E6DCCE] bg-[#211812]">
                      <video
                        ref={videoRef}
                        className={`h-full w-full object-cover ${
                          isCameraActive ? "block" : "hidden"
                        }`}
                        playsInline
                        autoPlay
                        muted
                      />

                      <canvas ref={canvasRef} className="hidden" />

                      {!isCameraActive && (
                        <div className="flex h-full flex-col items-center justify-center px-7 text-center">
                          {isCameraLoading ? (
                            <>
                              <Loader2 className="h-10 w-10 animate-spin text-[#D9B991]" />
                              <p className="mt-4 text-sm font-semibold text-white">
                                Preparing your camera...
                              </p>
                            </>
                          ) : cameraError ? (
                            <>
                              <AlertCircle className="h-10 w-10 text-[#D9B991]" />
                              <p className="mt-4 text-sm leading-6 text-white">
                                {cameraError}
                              </p>
                              <button
                                type="button"
                                onClick={startCamera}
                                className="mt-5 rounded-full bg-white px-5 py-2.5 text-xs font-bold text-[#211812]"
                              >
                                Try again
                              </button>
                            </>
                          ) : (
                            <>
                              <div className="flex h-20 w-20 items-center justify-center rounded-full border border-white/15 bg-white/10">
                                <Camera className="h-9 w-9 text-[#D9B991]" />
                              </div>
                              <p className="mt-5 font-display text-xl font-semibold text-white">
                                Ready for your photo?
                              </p>
                              <p className="mt-2 text-xs text-white/55">
                                Allow camera access to take a photo.
                              </p>
                              <button
                                type="button"
                                onClick={startCamera}
                                className="mt-6 rounded-full bg-[#D9B991] px-6 py-3 text-xs font-bold uppercase tracking-wider text-[#211812] transition hover:bg-[#E8CDAE]"
                              >
                                Start camera
                              </button>
                            </>
                          )}
                        </div>
                      )}

                      {isCameraActive && (
                        <>
                          <div className="pointer-events-none absolute inset-5 rounded-[1.4rem] border border-white/30" />

                          <div className="absolute bottom-5 left-1/2 flex -translate-x-1/2 items-center gap-4">
                            <button
                              type="button"
                              onClick={capturePhoto}
                              disabled={!videoReady}
                              aria-label="Capture photo"
                              className="flex h-16 w-16 items-center justify-center rounded-full border-[5px] border-white bg-[#D9B991] text-[#211812] shadow-xl transition hover:scale-105 disabled:opacity-50"
                            >
                              <Camera className="h-7 w-7" />
                            </button>

                            <button
                              type="button"
                              onClick={stopCamera}
                              aria-label="Stop camera"
                              className="flex h-11 w-11 items-center justify-center rounded-full border border-white/30 bg-black/50 text-white backdrop-blur-md"
                            >
                              <X className="h-5 w-5" />
                            </button>
                          </div>
                        </>
                      )}
                    </div>
                  )}
                </div>
              ) : (
                <div className="relative mx-auto aspect-[4/4.2] max-h-[540px] overflow-hidden rounded-[1.75rem] border border-[#E5D9CA] bg-[#F0E9E1] shadow-[0_20px_50px_-25px_rgba(33,24,18,0.3)]">
                  <Image
                    src={displayImage}
                    alt={
                      isPreview
                        ? "AI hairstyle preview"
                        : "Your selected photo"
                    }
                    fill
                    className="object-cover"
                    unoptimized
                  />

                  {isGenerating && (
                    <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-[#211812]/85 px-6 text-center backdrop-blur-sm">
                      <div className="relative flex h-20 w-20 items-center justify-center rounded-full border border-[#D9B991]/30 bg-white/10">
                        <Sparkles className="h-8 w-8 animate-pulse text-[#D9B991]" />
                        <Loader2 className="absolute inset-0 h-20 w-20 animate-spin text-[#D9B991]/70" />
                      </div>

                      <p className="mt-6 font-display text-2xl font-semibold text-white">
                        Creating your look
                      </p>

                      <p className="mt-2 max-w-xs text-sm leading-6 text-white/60">
                        Our AI is preparing your hairstyle preview. This may
                        take a little while.
                      </p>
                    </div>
                  )}

                  {isPreview && !isPaid && (
                    <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center overflow-hidden">
                      <span className="rotate-[-30deg] whitespace-nowrap text-4xl font-bold uppercase tracking-[0.2em] text-white/35 drop-shadow-lg">
                        Preview
                      </span>
                    </div>
                  )}

                  {isPreview && (
                    <div
                      className={`absolute right-4 top-4 z-20 flex items-center gap-2 rounded-full px-4 py-2 text-[10px] font-bold uppercase tracking-wider text-white shadow-lg ${
                        isPaid ? "bg-emerald-600" : "bg-[#211812]/85"
                      }`}
                    >
                      <Check className="h-3.5 w-3.5" />
                      {isPaid ? "Unlocked" : "Preview ready"}
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={handleReset}
                    aria-label="Choose another photo"
                    className="absolute bottom-4 right-4 z-20 flex h-11 w-11 items-center justify-center rounded-full border border-white/50 bg-white/90 text-[#211812] shadow-lg backdrop-blur-md transition hover:rotate-[-45deg]"
                  >
                    <RotateCcw className="h-4 w-4" />
                  </button>
                </div>
              )}

              {errorMessage && (
                <div className="mt-4 flex items-start gap-3 rounded-2xl border border-[#E9C9C3] bg-[#FFF5F2] p-4">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#B65D4D]" />
                  <p className="text-xs leading-5 text-[#9A5144]">
                    {errorMessage}
                  </p>
                </div>
              )}

              <div className="mt-4 flex items-start gap-3 rounded-2xl border border-[#EAE1D7] bg-white p-4">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#A17A54]" />
                <p className="text-[11px] leading-5 text-[#887B6F]">
                  Use a photo you have permission to upload. Your photo is
                  submitted to the try-on service to generate your preview.
                  Check the service&apos;s privacy information before uploading.
                </p>
              </div>
            </section>

            {/* RIGHT: Style selection and actions */}
            <section className="flex flex-col lg:col-span-5">
              <div className="mb-4">
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#A17A54]">
                  Step 02
                </p>
                <h3 className="mt-1 font-display text-xl font-semibold text-[#211812]">
                  Choose your style
                </h3>
                <p className="mt-1 text-xs leading-5 text-[#8B7E71]">
                  Explore a look you&apos;d love to try.
                </p>
              </div>

              {/* Selected style */}
              <div className="mb-5 overflow-hidden rounded-[1.4rem] border border-[#E8DED2] bg-white">
                <div className="flex items-center gap-3 p-3">
                  <div className="relative h-[76px] w-[68px] shrink-0 overflow-hidden rounded-xl bg-[#F0E9E1]">
                    {selectedStyleThumb ? (
                      <Image
                        src={selectedStyleThumb}
                        alt={
                          selectedStyleForTryOn?.name || "Selected hairstyle"
                        }
                        fill
                        className="object-cover"
                        unoptimized
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-[#A18C77]">
                        <ImageIcon className="h-6 w-6" />
                      </div>
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="mb-1 text-[9px] font-bold uppercase tracking-[0.18em] text-[#A17A54]">
                      Your selection
                    </p>
                    <p className="truncate font-display text-base font-semibold text-[#211812]">
                      {selectedStyleForTryOn?.name || "No style selected"}
                    </p>
                    <p className="mt-1 truncate text-xs text-[#948577]">
                      {selectedStyleForTryOn?.category ||
                        "Choose a style below"}
                    </p>
                  </div>

                  {selectedStyleForTryOn && flow.phase === "idle" && (
                    <button
                      type="button"
                      onClick={() => {
                        setChoice(undefined);
                        setErrorMessage(null);
                        onStyleSelect?.(undefined as unknown as Style);
                      }}
                      aria-label="Clear selected style"
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[#938476] transition hover:bg-[#F5EFE7] hover:text-[#211812]"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>

              {/* Style collection */}
              {flow.phase === "idle" && (
                <div className="mb-5">
                  <div className="mb-3 flex items-center justify-between">
                    <p className="text-xs font-bold text-[#514234]">
                      Available hairstyles
                    </p>

                    <div className="flex gap-1">
                      <button
                        type="button"
                        onClick={() => scrollStrip(-1)}
                        aria-label="Scroll styles left"
                        className="flex h-8 w-8 items-center justify-center rounded-full border border-[#E8DED2] bg-white text-[#75665A] transition hover:bg-[#F5EFE7]"
                      >
                        <ChevronLeft className="h-4 w-4" />
                      </button>

                      <button
                        type="button"
                        onClick={() => scrollStrip(1)}
                        aria-label="Scroll styles right"
                        className="flex h-8 w-8 items-center justify-center rounded-full border border-[#E8DED2] bg-white text-[#75665A] transition hover:bg-[#F5EFE7]"
                      >
                        <ChevronRight className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  <div className="mb-2 flex items-center justify-between text-xs text-[#514234]">
                    <span role="status">
                      {catalogueStatus === "loading" ? "Loading hairstyles…"
                        : catalogueStatus === "failed" ? "Couldn’t load hairstyles."
                        : availableStyles.length === 0 ? "No hairstyles available yet."
                        : availableStyles.length === 1 ? "1 style" : availableStyles.length + " styles"}
                    </span>
                    <button
                      type="button"
                      disabled={catalogueStatus === "loading"}
                      className="font-semibold underline underline-offset-2 disabled:opacity-50"
                      onClick={refreshLooks}
                    >
                      {catalogueStatus === "failed" ? "Retry" : "Refresh styles"}
                    </button>
                  </div>
                  <div
                    ref={stripRef}
                    className="flex snap-x snap-mandatory gap-3 overflow-x-auto pb-3"
                  >
                    {availableStyles.map((style) => {
                      const thumbnail = style.image;
                      const isSelected =
                        selectedStyleForTryOn?.id === style.id;

                      return (
                        <button
                          type="button"
                          key={style.id}
                          onClick={() => handleStyleSelect(style)}
                          aria-pressed={isSelected}
                          className={`group/style w-[126px] shrink-0 snap-start overflow-hidden rounded-2xl text-left transition-all duration-300 ${
                            isSelected
                              ? "border-2 border-[#A17A54] bg-[#F7F0E7] shadow-[0_8px_25px_rgba(161,122,84,0.15)]"
                              : "border border-[#E8DED2] bg-white hover:-translate-y-1 hover:border-[#D3B99C] hover:shadow-lg"
                          }`}
                        >
                          <div className="relative aspect-[4/5] overflow-hidden bg-[#F0E9E1]">
                            {thumbnail ? (
                              <Image
                                src={thumbnail}
                                alt={style.name}
                                fill
                                className="object-cover transition-transform duration-500 group-hover/style:scale-105"
                                unoptimized
                              />
                            ) : (
                              <div className="flex h-full w-full items-center justify-center text-[#A18C77]">
                                <ImageIcon className="h-7 w-7" />
                              </div>
                            )}

                            {isSelected && (
                              <div className="absolute inset-0 flex items-center justify-center bg-[#211812]/20">
                                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#D9B991] text-[#211812] shadow-lg">
                                  <Check className="h-4 w-4" />
                                </span>
                              </div>
                            )}
                          </div>

                          <div className="p-3">
                            <p className="truncate text-[11px] font-bold text-[#302219]">
                              {style.name}
                            </p>
                            <p className="mt-1 truncate text-[9px] text-[#958577]">
                              {style.category}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* How it works */}
              {flow.phase === "idle" && (
                <div className="mb-5 rounded-2xl border border-[#EAE1D7] bg-[#F5EFE7]/65 p-4">
                  <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.18em] text-[#A17A54]">
                    Your virtual makeover
                  </p>

                  <div className="space-y-3">
                    {[
                      "Upload or take your photo",
                      "Choose your favourite hairstyle",
                      "Generate your AI preview",
                    ].map((item, index) => (
                      <div key={item} className="flex items-center gap-3">
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#211812] text-[10px] font-bold text-[#D9B991]">
                          {index + 1}
                        </span>
                        <p className="text-xs text-[#75665A]">{item}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Action area */}
              <div className="mt-auto border-t border-[#EAE1D7] pt-5">
                {flow.phase === "idle" && (
                  <>
                    <button
                      type="button"
                      onClick={handleGenerate}
                      disabled={
                        !selectedImage ||
                        catalogueStatus !== "ready" ||
                        !selectedStyleForTryOn ||
                        isCheckingCredits ||
                        creditsRemaining === 0
                      }
                      className="group flex w-full items-center justify-center gap-2 rounded-2xl bg-[#211812] px-5 py-4 text-sm font-bold text-white shadow-lg shadow-[#211812]/10 transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#3A291F] hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:translate-y-0"
                    >
                      {isCheckingCredits ? (
                        <>
                          <Loader2 className="h-5 w-5 animate-spin" />
                          Checking availability...
                        </>
                      ) : creditsRemaining === 0 ? (
                        <>
                          <Clock3 className="h-5 w-5 text-[#D9B991]" />
                          Daily limit reached
                        </>
                      ) : (
                        <>
                          <WandSparkles className="h-5 w-5 text-[#D9B991]" />
                          Generate my preview
                          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                        </>
                      )}
                    </button>

                    <div className="mt-3 flex items-center justify-center gap-2">
                      <Sparkles className="h-3.5 w-3.5 text-[#A17A54]" />
                      <p className="text-[10px] font-medium text-[#948577]">
                        {isCheckingCredits
                          ? "Checking your daily previews..."
                          : creditsRemaining !== null
                            ? creditsRemaining > 0
                              ? `${creditsRemaining} free previews remaining today`
                              : "Your daily preview limit has been reached"
                            : "Preview availability"}
                      </p>
                    </div>

                    {!selectedImage && (
                      <p className="mt-3 text-center text-[11px] text-[#A29486]">
                        Add a photo to get started.
                      </p>
                    )}

                    {selectedImage && !selectedStyleForTryOn && (
                      <p className="mt-3 text-center text-[11px] text-[#A17A54]">
                        Choose a hairstyle to continue.
                      </p>
                    )}
                  </>
                )}

                {flow.phase === "generating" && (
                  <div className="rounded-2xl border border-[#E8DED2] bg-white p-5 text-center">
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#F4EADF]">
                      <Loader2 className="h-6 w-6 animate-spin text-[#A17A54]" />
                    </div>
                    <p className="mt-3 font-display text-lg font-semibold text-[#211812]">
                      Creating your look
                    </p>
                    <p className="mt-1 text-xs text-[#948577]">
                      Please wait while your preview is being prepared.
                    </p>
                  </div>
                )}

                {flow.phase === "preview" && (
                  <div className="space-y-3">
                    {!flow.paid ? (
                      <>
                        <div className="mb-3 flex items-center gap-3 rounded-xl border border-[#E8DED2] bg-white p-3">
                          <Lock className="h-5 w-5 shrink-0 text-[#A17A54]" />
                          <div>
                            <p className="text-xs font-bold text-[#302219]">
                              Your preview is ready
                            </p>
                            <p className="mt-0.5 text-[10px] text-[#948577]">
                              Unlock the download to save your result.
                            </p>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={handleUnlockDownload}
                          disabled={isStartingCheckout || !flow.purchaseId}
                          className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#211812] px-5 py-4 text-sm font-bold text-white transition-all hover:bg-[#3A291F] disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {isStartingCheckout ? (
                            <>
                              <Loader2 className="h-5 w-5 animate-spin" />
                              Preparing checkout...
                            </>
                          ) : (
                            <>
                              <Lock className="h-4 w-4 text-[#D9B991]" />
                              Unlock my download
                              <ArrowRight className="h-4 w-4" />
                            </>
                          )}
                        </button>

                        {!flow.purchaseId && (
                          <p className="text-center text-[11px] text-[#A17A54]">
                            Your preview is ready, but its purchase record
                            could not be created. Please contact support before
                            attempting payment.
                          </p>
                        )}
                      </>
                    ) : (
                      <>
                        <div className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-3">
                          <CircleCheck className="h-5 w-5 shrink-0 text-emerald-600" />
                          <div>
                            <p className="text-xs font-bold text-emerald-800">
                              Your image is unlocked
                            </p>
                            <p className="mt-0.5 text-[10px] text-emerald-700">
                              Your download is ready.
                            </p>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={handleDownload}
                          className="flex w-full items-center justify-center gap-2 rounded-2xl bg-emerald-700 px-5 py-4 text-sm font-bold text-white transition-all hover:bg-emerald-800"
                        >
                          <Download className="h-5 w-5" />
                          Download my image
                        </button>
                      </>
                    )}

                    <button
                      type="button"
                      onClick={() => {
                        setFlow({ phase: "idle" });
                        setErrorMessage(null);
                      }}
                      className="w-full rounded-xl border border-[#E8DED2] bg-white px-4 py-3 text-xs font-semibold text-[#75665A] transition hover:bg-[#F5EFE7]"
                    >
                      Try another hairstyle
                    </button>
                  </div>
                )}
              </div>
            </section>
          </div>
        </div>

        {/* Footer */}
        <footer className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-t border-[#EAE1D7] bg-[#F5EFE7]/70 px-5 py-3 sm:px-7">
          <div className="flex items-center gap-2">
            <Crown className="h-3.5 w-3.5 text-[#A17A54]" />
            <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#8E7D6D]">
              Beauty, imagined differently
            </span>
          </div>
          <span className="text-[9px] text-[#A29486]">
            KrownBraids AI Style Studio
          </span>
        </footer>
      </div>

      {/* Stripe checkout */}
      {flow.phase === "checkout" && (
        <div className="fixed inset-0 z-[120] flex items-end justify-center bg-[#211812]/75 p-0 backdrop-blur-md sm:items-center sm:p-5">
          <div className="flex max-h-[92vh] w-full max-w-xl flex-col overflow-hidden rounded-t-[2rem] border border-[#E9DFD3] bg-[#FCFAF7] shadow-2xl sm:rounded-[2rem]">
            <div className="flex shrink-0 items-center justify-between border-b border-[#EAE1D7] bg-[#F5EFE7] px-5 py-4 sm:px-7">
              <div>
                <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#A17A54]">
                  Secure payment
                </p>
                <h3 className="mt-1 font-display text-xl font-semibold text-[#211812]">
                  Unlock your look
                </h3>
                <p className="mt-1 text-xs text-[#88796B]">
                  Complete your payment to unlock your image.
                </p>
              </div>

              <button
                type="button"
                onClick={() =>
                  setFlow({
                    phase: "preview",
                    purchaseId: flow.purchaseId,
                    resultUrl: flow.resultUrl,
                    paid: false,
                  })
                }
                aria-label="Close checkout"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-[#E6DCCE] bg-white text-[#5C4A3C] transition hover:bg-[#F5EFE7]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="min-h-[300px] overflow-y-auto p-4 sm:p-7">
              {isStartingCheckout ? (
                <div className="flex min-h-[300px] flex-col items-center justify-center text-center">
                  <Loader2 className="h-10 w-10 animate-spin text-[#A17A54]" />
                  <p className="mt-4 font-semibold text-[#211812]">
                    Verifying your payment...
                  </p>
                  <p className="mt-1 text-xs text-[#948577]">
                    Please wait a moment.
                  </p>
                </div>
              ) : (
                <EmbeddedCheckoutProvider
                  stripe={stripePromise}
                  options={{
                    clientSecret: flow.clientSecret,
                    onComplete: handleCheckoutComplete,
                  }}
                >
                  <EmbeddedCheckout />
                </EmbeddedCheckoutProvider>
              )}
            </div>

            <div className="flex shrink-0 items-center justify-center gap-2 border-t border-[#EAE1D7] px-5 py-3">
              <ShieldCheck className="h-3.5 w-3.5 text-[#A17A54]" />
              <span className="text-[10px] text-[#948577]">
                Payment securely processed by Stripe
              </span>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
